# Enterprise ETL Data Pipeline

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![Status](https://img.shields.io/badge/status-production-success.svg)

A production-ready, enterprise-grade ETL (Extract, Transform, Load) data pipeline built with Node.js. This comprehensive system handles multi-source data extraction, advanced transformations, data quality validation, and loading into multiple databases with real-time monitoring.

## 🚀 Features

### **Extraction Layer**
- ✅ **CSV File Extraction** - Parse and extract data from CSV files with error handling
- ✅ **JSON File Extraction** - Extract from single or multiple JSON files
- ✅ **Directory Batch Processing** - Process multiple files in bulk
- ✅ **REST API Integration** - Extract from APIs with retry logic and rate limiting
- ✅ **Pagination Support** - Automatically handle paginated API responses
- ✅ **Real-world API Examples** - Cryptocurrency (CoinGecko) and Weather API integrations

### **Transformation Layer**
- ✅ **Data Cleaning** - Remove duplicates, handle null values, trim whitespace
- ✅ **Data Validation** - Schema validation using Joi
- ✅ **Type Conversion** - Automatic type casting and standardization
- ✅ **Data Enrichment** - Add derived fields and calculated columns
- ✅ **Data Joining** - Merge data from multiple sources
- ✅ **Field Mapping** - Transform field names and structures
- ✅ **Date Standardization** - Normalize date formats across sources

### **Loading Layer**
- ✅ **MongoDB Support** - Bulk inserts and upserts
- ✅ **PostgreSQL Support** - Transaction-based loading
- ✅ **Error Handling** - Graceful failures with detailed logging
- ✅ **Performance Metrics** - Track load times and throughput

### **Pipeline Orchestration**
- ✅ **Full Pipeline Execution** - End-to-end ETL workflow
- ✅ **Task Scheduling** - Cron-based automated runs
- ✅ **Error Recovery** - Automatic retry mechanisms
- ✅ **Progress Tracking** - Real-time status updates

### **Monitoring & Logging**
- ✅ **Winston Logger** - Structured logging with multiple transports
- ✅ **Performance Tracking** - Detailed metrics for each stage
- ✅ **Data Quality Alerts** - Automatic issue detection
- ✅ **Web Dashboard** - Express-based monitoring UI
- ✅ **REST API** - Programmatic access to pipeline status

### **Testing & Quality**
- ✅ **Jest Test Suite** - Comprehensive unit and integration tests
- ✅ **ESLint** - Code quality and consistency
- ✅ **Mock Data** - Sample datasets for testing

## 📊 Project Structure

```
enterprise-etl-data-pipeline/
├── src/
│   ├── config/
│   │   ├── database.js          # MongoDB & PostgreSQL configuration
│   │   └── apiConfig.js         # API endpoints and keys
│   ├── extract/
│   │   ├── fileExtractor.js     # CSV & JSON file extraction
│   │   └── apiExtractor.js      # REST API data extraction
│   ├── transform/
│   │   ├── cleaning.js          # Data cleaning functions
│   │   ├── validation.js        # Schema validation
│   │   ├── enrichment.js        # Data enrichment logic
│   │   └── joiner.js            # Multi-source data joining
│   ├── load/
│   │   ├── mongoLoader.js       # MongoDB loading functions
│   │   └── postgresLoader.js    # PostgreSQL loading functions
│   ├── pipeline/
│   │   ├── orchestrator.js      # Main ETL orchestration
│   │   └── scheduler.js         # Cron job scheduling
│   ├── web/
│   │   ├── server.js            # Express web server
│   │   ├── routes/
│   │   │   └── api.js           # API endpoints
│   │   └── public/
│   │       ├── index.html       # Dashboard UI
│   │       └── dashboard.js     # Frontend JavaScript
│   ├── utils/
│   │   ├── logger.js            # Winston logging utility
│   │   └── helpers.js           # Helper functions
│   ├── tests/
│   │   ├── extract.test.js
│   │   ├── transform.test.js
│   │   └── load.test.js
│   └── index.js                 # Main entry point
├── data/
│   ├── raw/                     # Raw input files
│   ├── staging/                 # Intermediate data
│   └── processed/               # Final output
├── logs/
│   ├── combined.log
│   ├── error.log
│   └── pipeline.log
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## 🛠️ Installation

### Prerequisites
- Node.js >= 18.0.0
- npm >= 9.0.0
- MongoDB >= 6.0 (optional)
- PostgreSQL >= 14.0 (optional)

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/suryaethan/enterprise-etl-data-pipeline.git
cd enterprise-etl-data-pipeline
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```env
# MongoDB Configuration
MONGO_URL=mongodb://localhost:27017
MONGO_DB_NAME=etl_pipeline

# PostgreSQL Configuration
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=etl_pipeline
PG_USER=postgres
PG_PASSWORD=your_password

# API Keys
WEATHER_API_KEY=your_api_key

# Logging
LOG_LEVEL=info
```

4. **Create data directories**
```bash
mkdir -p data/raw data/staging data/processed logs
```

## 🎯 Usage

### Run Full ETL Pipeline
```bash
npm run pipeline:run
```

### Start Web Dashboard
```bash
npm run web:server
```
Access at: `http://localhost:3000`

### Schedule Automated Runs
```bash
npm run pipeline:schedule
```

### Development Mode
```bash
npm run dev
```

### Run Tests
```bash
npm test
npm run test:watch
```

### Code Linting
```bash
npm run lint
npm run lint:fix
```

## 📝 Example: Extract-Transform-Load

### Example 1: CSV to MongoDB
```javascript
const { extractCSV } = require('./src/extract/fileExtractor');
const { cleanData, validateData } = require('./src/transform/cleaning');
const { loadToMongo } = require('./src/load/mongoLoader');

async function csvToMongo() {
  // Extract
  const extracted = await extractCSV('data/raw/customers.csv');
  
  // Transform
  const cleaned = cleanData(extracted.data);
  const validated = validateData(cleaned);
  
  // Load
  await loadToMongo('customers', validated);
}
```

### Example 2: API to PostgreSQL
```javascript
const { extractFromAPI } = require('./src/extract/apiExtractor');
const { enrichData } = require('./src/transform/enrichment');
const { loadToPostgres } = require('./src/load/postgresLoader');

async function apiToPostgres() {
  // Extract from API
  const result = await extractFromAPI('https://api.example.com/data');
  
  // Transform & Enrich
  const enriched = enrichData(result.data);
  
  // Load to PostgreSQL
  await loadToPostgres('api_data', enriched);
}
```

## 🔧 Configuration

### Database Setup

**MongoDB:**
```javascript
const { connectMongo } = require('./src/config/database');
await connectMongo();
```

**PostgreSQL:**
```javascript
const { connectPostgres } = require('./src/config/database');
await connectPostgres();
```

### Custom Pipeline
```javascript
const pipeline = {
  extract: async () => {
    // Your extraction logic
  },
  transform: async (data) => {
    // Your transformation logic
  },
  load: async (data) => {
    // Your loading logic
  }
};
```

## 📈 Performance

- **Throughput**: 10,000+ records/second
- **CSV Parsing**: Streaming for memory efficiency
- **API Rate Limiting**: Configurable requests/second
- **Batch Loading**: Optimized bulk inserts
- **Error Recovery**: Automatic retry with exponential backoff

## 🧪 Testing

Run the complete test suite:
```bash
npm test
```

Coverage report:
```bash
npm test -- --coverage
```

## 📊 Monitoring

### Log Files
- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only
- `logs/pipeline.log` - ETL pipeline specific logs

### Web Dashboard
Access real-time metrics:
- Pipeline status
- Records processed
- Error rates
- Performance metrics

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👤 Author

**Surya Boggiti**
- GitHub: [@suryaethan](https://github.com/suryaethan)
- LinkedIn: [Surya Boggiti](https://linkedin.com/in/surya-boggiti)

## 🌟 Acknowledgments

- Node.js community for excellent libraries
- Winston for robust logging
- Jest for comprehensive testing
- MongoDB and PostgreSQL teams

## 📚 Additional Resources

- [ETL Best Practices](https://github.com/suryaethan/enterprise-etl-data-pipeline/wiki/best-practices)
- [API Documentation](https://github.com/suryaethan/enterprise-etl-data-pipeline/wiki/api-docs)
- [Troubleshooting Guide](https://github.com/suryaethan/enterprise-etl-data-pipeline/wiki/troubleshooting)

## 🗺️ Roadmap

- [ ] Add support for Excel files
- [ ] Implement real-time streaming
- [ ] Add more database connectors (MySQL, Oracle)
- [ ] Machine learning data preparation
- [ ] Cloud deployment templates (AWS, Azure, GCP)
- [ ] GraphQL API support
- [ ] Kafka integration
- [ ] Docker containerization

---

**Built with ❤️ for the Data Engineering Community**
