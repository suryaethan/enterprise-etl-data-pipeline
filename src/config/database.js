/**
 * Database Configuration Module
 * Manages connections to MongoDB and PostgreSQL databases
 * @module config/database
 */

const { MongoClient } = require('mongodb');
const { Pool } = require('pg');
const logger = require('../utils/logger');
require('dotenv').config();

/**
 * MongoDB Configuration
 */
const mongoConfig = {
  url: process.env.MONGO_URL || 'mongodb://localhost:27017',
  dbName: process.env.MONGO_DB_NAME || 'etl_pipeline',
  options: {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    maxPoolSize: 10,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  }
};

/**
 * PostgreSQL Configuration
 */
const pgConfig = {
  host: process.env.PG_HOST || 'localhost',
  port: process.env.PG_PORT || 5432,
  database: process.env.PG_DATABASE || 'etl_pipeline',
  user: process.env.PG_USER || 'postgres',
  password: process.env.PG_PASSWORD || 'password',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

let mongoClient = null;
let mongoDb = null;
let pgPool = null;

/**
 * Connect to MongoDB
 * @returns {Promise<Object>} MongoDB database instance
 */
async function connectMongo() {
  try {
    if (mongoDb) {
      logger.info('MongoDB already connected');
      return mongoDb;
    }

    logger.info('Connecting to MongoDB...');
    mongoClient = new MongoClient(mongoConfig.url, mongoConfig.options);
    await mongoClient.connect();
    mongoDb = mongoClient.db(mongoConfig.dbName);
    
    logger.info(`MongoDB connected successfully to ${mongoConfig.dbName}`);
    return mongoDb;
  } catch (error) {
    logger.error('MongoDB connection error:', error);
    throw error;
  }
}

/**
 * Connect to PostgreSQL
 * @returns {Promise<Object>} PostgreSQL pool instance
 */
async function connectPostgres() {
  try {
    if (pgPool) {
      logger.info('PostgreSQL already connected');
      return pgPool;
    }

    logger.info('Connecting to PostgreSQL...');
    pgPool = new Pool(pgConfig);
    
    // Test connection
    const client = await pgPool.connect();
    await client.query('SELECT NOW()');
    client.release();
    
    logger.info(`PostgreSQL connected successfully to ${pgConfig.database}`);
    return pgPool;
  } catch (error) {
    logger.error('PostgreSQL connection error:', error);
    throw error;
  }
}

/**
 * Get MongoDB instance
 * @returns {Object} MongoDB database instance
 */
function getMongo() {
  if (!mongoDb) {
    throw new Error('MongoDB not connected. Call connectMongo() first.');
  }
  return mongoDb;
}

/**
 * Get PostgreSQL pool
 * @returns {Object} PostgreSQL pool instance
 */
function getPostgres() {
  if (!pgPool) {
    throw new Error('PostgreSQL not connected. Call connectPostgres() first.');
  }
  return pgPool;
}

/**
 * Close all database connections
 */
async function closeAll() {
  try {
    if (mongoClient) {
      await mongoClient.close();
      mongoClient = null;
      mongoDb = null;
      logger.info('MongoDB connection closed');
    }
    
    if (pgPool) {
      await pgPool.end();
      pgPool = null;
      logger.info('PostgreSQL connection closed');
    }
  } catch (error) {
    logger.error('Error closing database connections:', error);
    throw error;
  }
}

/**
 * Initialize all database connections
 */
async function initializeAll() {
  try {
    await connectMongo();
    await connectPostgres();
    logger.info('All database connections initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize database connections:', error);
    throw error;
  }
}

module.exports = {
  connectMongo,
  connectPostgres,
  getMongo,
  getPostgres,
  closeAll,
  initializeAll,
  mongoConfig,
  pgConfig
};
