/**
 * File Extractor Module
 * Extracts data from CSV and JSON files
 * @module extract/fileExtractor
 */

const fs = require('fs').promises;
const path = require('path');
const csvParser = require('csv-parser');
const { createReadStream } = require('fs');
const logger = require('../utils/logger');
const { performance } = require('perf_hooks');

/**
 * Extract data from CSV file
 * @param {string} filePath - Path to CSV file
 * @param {Object} options - Extraction options
 * @returns {Promise<Array>} Array of records
 */
async function extractCSV(filePath, options = {}) {
  const startTime = performance.now();
  logger.pipeline('extract', `Starting CSV extraction from ${filePath}`);
  
  const results = [];
  const errors = [];
  
  return new Promise((resolve, reject) => {
    createReadStream(filePath)
      .pipe(csvParser(options))
      .on('data', (data) => {
        try {
          results.push(data);
        } catch (error) {
          errors.push({ row: results.length + 1, error: error.message });
        }
      })
      .on('end', () => {
        const duration = performance.now() - startTime;
        logger.performance('CSV Extraction', duration, {
          filePath,
          recordCount: results.length,
          errorCount: errors.length
        });
        
        if (errors.length > 0) {
          logger.dataQuality(`CSV extraction completed with ${errors.length} errors`, { errors });
        }
        
        resolve({
          data: results,
          metadata: {
            source: filePath,
            recordCount: results.length,
            extractedAt: new Date().toISOString(),
            errors: errors,
            duration: Math.round(duration)
          }
        });
      })
      .on('error', (error) => {
        logger.error(`CSV extraction failed for ${filePath}:`, error);
        reject(error);
      });
  });
}

/**
 * Extract data from JSON file
 * @param {string} filePath - Path to JSON file
 * @returns {Promise<Object>} Extracted data with metadata
 */
async function extractJSON(filePath) {
  const startTime = performance.now();
  logger.pipeline('extract', `Starting JSON extraction from ${filePath}`);
  
  try {
    const fileContent = await fs.readFile(filePath, 'utf8');
    const data = JSON.parse(fileContent);
    
    // Ensure data is an array
    const recordsArray = Array.isArray(data) ? data : [data];
    
    const duration = performance.now() - startTime;
    logger.performance('JSON Extraction', duration, {
      filePath,
      recordCount: recordsArray.length
    });
    
    return {
      data: recordsArray,
      metadata: {
        source: filePath,
        recordCount: recordsArray.length,
        extractedAt: new Date().toISOString(),
        duration: Math.round(duration)
      }
    };
  } catch (error) {
    logger.error(`JSON extraction failed for ${filePath}:`, error);
    throw error;
  }
}

/**
 * Extract from multiple files in a directory
 * @param {string} dirPath - Directory path
 * @param {string} filePattern - File pattern (e.g., '*.csv')
 * @returns {Promise<Array>} Array of extraction results
 */
async function extractFromDirectory(dirPath, filePattern = '*.csv') {
  logger.pipeline('extract', `Extracting from directory: ${dirPath}`);
  
  try {
    const files = await fs.readdir(dirPath);
    const extension = filePattern.replace('*.', '');
    
    const matchingFiles = files.filter(file => file.endsWith(extension));
    logger.info(`Found ${matchingFiles.length} ${extension} files in ${dirPath}`);
    
    const extractionPromises = matchingFiles.map(async (file) => {
      const fullPath = path.join(dirPath, file);
      
      if (extension === 'csv') {
        return await extractCSV(fullPath);
      } else if (extension === 'json') {
        return await extractJSON(fullPath);
      }
    });
    
    const results = await Promise.all(extractionPromises);
    
    return {
      extractions: results,
      metadata: {
        directory: dirPath,
        fileCount: matchingFiles.length,
        totalRecords: results.reduce((sum, r) => sum + r.metadata.recordCount, 0),
        extractedAt: new Date().toISOString()
      }
    };
  } catch (error) {
    logger.error(`Directory extraction failed for ${dirPath}:`, error);
    throw error;
  }
}

/**
 * Validate file exists and is accessible
 * @param {string} filePath - Path to file
 * @returns {Promise<boolean>}
 */
async function validateFile(filePath) {
  try {
    await fs.access(filePath);
    const stats = await fs.stat(filePath);
    
    if (stats.size === 0) {
      logger.warn(`File ${filePath} is empty`);
      return false;
    }
    
    logger.info(`File ${filePath} validated successfully (${stats.size} bytes)`);
    return true;
  } catch (error) {
    logger.error(`File validation failed for ${filePath}:`, error.message);
    return false;
  }
}

/**
 * Extract with automatic file type detection
 * @param {string} filePath - Path to file
 * @param {Object} options - Extraction options
 * @returns {Promise<Object>} Extracted data with metadata
 */
async function extractAuto(filePath, options = {}) {
  const isValid = await validateFile(filePath);
  if (!isValid) {
    throw new Error(`Invalid file: ${filePath}`);
  }
  
  const extension = path.extname(filePath).toLowerCase();
  
  switch (extension) {
    case '.csv':
      return await extractCSV(filePath, options);
    case '.json':
      return await extractJSON(filePath);
    default:
      throw new Error(`Unsupported file type: ${extension}`);
  }
}

module.exports = {
  extractCSV,
  extractJSON,
  extractFromDirectory,
  extractAuto,
  validateFile
};
