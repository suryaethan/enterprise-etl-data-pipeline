/**
 * API Extractor Module
 * Extracts data from REST APIs with retry logic and rate limiting
 * @module extract/apiExtractor
 */

const axios = require('axios');
const logger = require('../utils/logger');
const { performance } = require('perf_hooks');

/**
 * Default configuration
 */
const DEFAULT_CONFIG = {
  timeout: 30000,
  maxRetries: 3,
  retryDelay: 1000,
  rateLimit: 10, // requests per second
  headers: {
    'User-Agent': 'ETL-Pipeline/1.0',
    'Accept': 'application/json'
  }
};

/**
 * Sleep utility for rate limiting
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Extract data from a single API endpoint
 * @param {string} url - API endpoint URL
 * @param {Object} options - Request options
 * @returns {Promise<Object>} Extracted data with metadata
 */
async function extractFromAPI(url, options = {}) {
  const startTime = performance.now();
  const config = { ...DEFAULT_CONFIG, ...options };
  
  logger.pipeline('extract', `Starting API extraction from ${url}`);
  
  let lastError = null;
  
  for (let attempt = 1; attempt <= config.maxRetries; attempt++) {
    try {
      const response = await axios({
        url,
        method: options.method || 'GET',
        headers: config.headers,
        params: options.params,
        data: options.data,
        timeout: config.timeout
      });
      
      const duration = performance.now() - startTime;
      
      logger.performance('API Extraction', duration, {
        url,
        statusCode: response.status,
        dataSize: JSON.stringify(response.data).length
      });
      
      return {
        data: Array.isArray(response.data) ? response.data : [response.data],
        metadata: {
          source: url,
          statusCode: response.status,
          recordCount: Array.isArray(response.data) ? response.data.length : 1,
          extractedAt: new Date().toISOString(),
          duration: Math.round(duration),
          attempt
        }
      };
    } catch (error) {
      lastError = error;
      logger.warn(`API extraction attempt ${attempt} failed for ${url}: ${error.message}`);
      
      if (attempt < config.maxRetries) {
        const delay = config.retryDelay * Math.pow(2, attempt - 1); // Exponential backoff
        logger.info(`Retrying in ${delay}ms...`);
        await sleep(delay);
      }
    }
  }
  
  logger.error(`API extraction failed after ${config.maxRetries} attempts for ${url}`);
  throw lastError;
}

/**
 * Extract data from multiple API endpoints
 * @param {Array} urls - Array of URLs
 * @param {Object} options - Request options
 * @returns {Promise<Array>} Array of extraction results
 */
async function extractFromMultipleAPIs(urls, options = {}) {
  logger.pipeline('extract', `Extracting from ${urls.length} API endpoints`);
  
  const config = { ...DEFAULT_CONFIG, ...options };
  const delayBetweenRequests = 1000 / config.rateLimit;
  const results = [];
  
  for (let i = 0; i < urls.length; i++) {
    try {
      const result = await extractFromAPI(urls[i], options);
      results.push(result);
      
      // Rate limiting
      if (i < urls.length - 1) {
        await sleep(delayBetweenRequests);
      }
    } catch (error) {
      logger.error(`Failed to extract from ${urls[i]}:`, error.message);
      results.push({
        data: [],
        metadata: {
          source: urls[i],
          error: error.message,
          extractedAt: new Date().toISOString()
        }
      });
    }
  }
  
  return {
    extractions: results,
    metadata: {
      totalEndpoints: urls.length,
      successfulExtractions: results.filter(r => !r.metadata.error).length,
      failedExtractions: results.filter(r => r.metadata.error).length,
      extractedAt: new Date().toISOString()
    }
  };
}

/**
 * Extract paginated API data
 * @param {string} baseUrl - Base API URL
 * @param {Object} options - Request options
 * @returns {Promise<Object>} All paginated data
 */
async function extractPaginated(baseUrl, options = {}) {
  logger.pipeline('extract', `Starting paginated extraction from ${baseUrl}`);
  
  const allData = [];
  let page = options.startPage || 1;
  let hasMorePages = true;
  const maxPages = options.maxPages || 100;
  
  while (hasMorePages && page <= maxPages) {
    try {
      const url = `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}page=${page}`;
      const result = await extractFromAPI(url, options);
      
      if (result.data.length === 0) {
        hasMorePages = false;
      } else {
        allData.push(...result.data);
        logger.info(`Extracted page ${page}: ${result.data.length} records`);
        page++;
      }
      
      // Rate limiting between pages
      if (hasMorePages) {
        await sleep(options.pageDelay || 500);
      }
    } catch (error) {
      logger.error(`Pagination extraction failed at page ${page}:`, error.message);
      hasMorePages = false;
    }
  }
  
  return {
    data: allData,
    metadata: {
      source: baseUrl,
      totalPages: page - 1,
      recordCount: allData.length,
      extractedAt: new Date().toISOString()
    }
  };
}

/**
 * Extract from cryptocurrency API (example integration)
 * @param {string} cryptoId - Cryptocurrency ID
 * @returns {Promise<Object>} Crypto data
 */
async function extractCryptoData(cryptoId = 'bitcoin') {
  const url = `https://api.coingecko.com/api/v3/coins/${cryptoId}`;
  return await extractFromAPI(url, {
    headers: {
      'Accept': 'application/json'
    }
  });
}

/**
 * Extract from weather API (example integration)
 * @param {string} city - City name
 * @returns {Promise<Object>} Weather data
 */
async function extractWeatherData(city) {
  const apiKey = process.env.WEATHER_API_KEY || 'demo';
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}`;
  return await extractFromAPI(url);
}

module.exports = {
  extractFromAPI,
  extractFromMultipleAPIs,
  extractPaginated,
  extractCryptoData,
  extractWeatherData
};
