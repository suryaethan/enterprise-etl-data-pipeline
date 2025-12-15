/**
 * Logging Utility Module
 * Provides centralized logging with Winston
 * @module utils/logger
 */

const winston = require('winston');
const path = require('path');
const fs = require('fs');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Custom log format
 */
const customFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    if (stack) {
      return `${timestamp} [${level.toUpperCase()}]: ${message}\n${stack}`;
    }
    return `${timestamp} [${level.toUpperCase()}]: ${message}`;
  })
);

/**
 * Winston logger configuration
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: customFormat,
  transports: [
    // Console transport
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        customFormat
      )
    }),
    
    // File transport for all logs
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 10485760, // 10MB
      maxFiles: 5,
    }),
    
    // File transport for error logs
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 10485760, // 10MB
      maxFiles: 5,
    }),
    
    // File transport for ETL pipeline logs
    new winston.transports.File({
      filename: path.join(logsDir, 'pipeline.log'),
      maxsize: 10485760, // 10MB
      maxFiles: 10,
    })
  ],
  exceptionHandlers: [
    new winston.transports.File({
      filename: path.join(logsDir, 'exceptions.log')
    })
  ],
  rejectionHandlers: [
    new winston.transports.File({
      filename: path.join(logsDir, 'rejections.log')
    })
  ]
});

/**
 * Log ETL pipeline specific events
 * @param {string} stage - ETL stage (extract, transform, load)
 * @param {string} message - Log message
 * @param {Object} metadata - Additional metadata
 */
logger.pipeline = function(stage, message, metadata = {}) {
  const logMessage = `[${stage.toUpperCase()}] ${message}`;
  this.info(logMessage, metadata);
};

/**
 * Log performance metrics
 * @param {string} operation - Operation name
 * @param {number} duration - Duration in milliseconds
 * @param {Object} metadata - Additional metadata
 */
logger.performance = function(operation, duration, metadata = {}) {
  const logMessage = `[PERFORMANCE] ${operation} completed in ${duration}ms`;
  this.info(logMessage, metadata);
};

/**
 * Log data quality issues
 * @param {string} issue - Issue description
 * @param {Object} metadata - Additional metadata
 */
logger.dataQuality = function(issue, metadata = {}) {
  const logMessage = `[DATA QUALITY] ${issue}`;
  this.warn(logMessage, metadata);
};

module.exports = logger;
