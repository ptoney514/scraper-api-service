# Scraper API Service

A reusable web scraping API service inspired by ScraperAPI, built with Node.js, Playwright, and Redis. Provides intelligent crawling, job queuing, and result delivery for automated data extraction.

## 🎯 Features

- **Modern Web Interface** - Intuitive web UI for managing scraping jobs
- **RESTful API** - Simple HTTP API for scraping requests
- **Job Queue** - Redis-backed queue for reliable job processing
- **Intelligent Crawling** - Auto-discover and follow links
- **Configurable Extraction** - CSS selectors for precise data extraction
- **Real-time Updates** - Live job status and progress tracking
- **Screenshot Capture** - Optional full-page screenshots
- **Retry Logic** - Automatic retries for failed jobs
- **Rate Limiting** - Built-in throttling for responsible scraping

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- Redis server (for job queue)

### Installation

1. **Clone and install dependencies:**
```bash
cd /Users/pernelltoney/Projects/01-production/scraper-api-service
npm install
```

2. **Install Playwright browsers:**
```bash
npx playwright install chromium
```

3. **Set up environment:**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start Redis** (if not running):
```bash
# macOS (with Homebrew)
brew install redis
brew services start redis

# Or Docker
docker run -d -p 6379:6379 redis:alpine
```

### Running the Service

**Terminal 1 - Start API Server:**
```bash
npm start
```

**Terminal 2 - Start Worker:**
```bash
npm run worker
```

The service will be available at: `http://localhost:3000`

### 🌐 Using the Web Interface

Open your browser and navigate to `http://localhost:3000` to access the modern web interface.

**Features:**
- Create scraping jobs with an intuitive form
- Monitor job status in real-time with auto-refresh
- View detailed job information and results
- Download results as JSON
- Filter jobs by status (waiting, active, completed, failed)
- Delete unwanted jobs

**Quick Start with Web UI:**
1. Enter a target URL (e.g., `https://example.com`)
2. Configure options (max pages, depth, follow links, etc.)
3. Add CSS selectors in JSON format (optional)
4. Click "Start Scraping"
5. Monitor progress in the "Recent Jobs" section
6. Click on any job to view detailed results

## 📖 API Documentation

### Create Scraping Job

**POST** `/api/scrape`

Create a new scraping job with custom configuration.

**Request Body:**
```json
{
  "url": "https://example.com",
  "config": {
    "selectors": {
      "title": "h1",
      "products": ".product-item",
      "links": "a.product-link"
    },
    "followLinks": false,
    "maxDepth": 1,
    "maxPages": 10,
    "waitFor": ".content-loaded",
    "screenshot": false
  }
}
```

**Response:**
```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "queued",
  "message": "Scraping job has been queued",
  "statusUrl": "/api/jobs/550e8400-e29b-41d4-a716-446655440000",
  "resultsUrl": "/api/jobs/550e8400-e29b-41d4-a716-446655440000/results"
}
```

### Get Job Status

**GET** `/api/jobs/:jobId`

Check the status of a scraping job.

**Response:**
```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "progress": 100,
  "createdAt": 1234567890000,
  "finishedAt": 1234567900000,
  "failedReason": null
}
```

### Get Job Results

**GET** `/api/jobs/:jobId/results`

Retrieve results from a completed job.

**Response:**
```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "results": [
    {
      "url": "https://example.com",
      "depth": 0,
      "data": {
        "title": [{ "text": "Example Page", "html": "...", "href": null }],
        "products": [...]
      },
      "screenshot": null,
      "scrapedAt": "2025-10-14T12:00:00.000Z"
    }
  ],
  "completedAt": 1234567900000
}
```

### List All Jobs

**GET** `/api/jobs?status=all&limit=50`

List all jobs with optional filtering.

**Query Parameters:**
- `status` - Filter by status (`all`, `waiting`, `active`, `completed`, `failed`)
- `limit` - Maximum number of jobs to return (default: 50)

### Delete Job

**DELETE** `/api/jobs/:jobId`

Remove a job from the queue.

## 💡 Usage Examples

### Example 1: Simple Page Scraping

Extract product information from an e-commerce page:

```bash
curl -X POST http://localhost:3000/api/scrape \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example-shop.com/products",
    "config": {
      "selectors": {
        "productName": ".product-title",
        "price": ".price",
        "image": "img.product-image"
      }
    }
  }'
```

### Example 2: Multi-Page Crawling

Crawl multiple pages and follow links:

```bash
curl -X POST http://localhost:3000/api/scrape \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://blog.example.com",
    "config": {
      "selectors": {
        "title": "article h1",
        "content": "article .post-content"
      },
      "followLinks": true,
      "maxDepth": 2,
      "maxPages": 20
    }
  }'
```

### Example 3: TourneyMachine Team Scraper

Scrape tournament team data:

```javascript
const axios = require('axios');

async function scrapeTournamentTeam() {
  // Create job
  const { data: job } = await axios.post('http://localhost:3000/api/scrape', {
    url: 'https://tourneymachine.com/Public/Results/Tournament.aspx?IDTournament=...',
    config: {
      selectors: {
        teamName: '.team-name',
        division: '.division-label',
        games: '.game-row'
      },
      waitFor: '.team-list-loaded'
    }
  });

  console.log('Job created:', job.jobId);

  // Wait for completion
  let status;
  do {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const { data } = await axios.get(`http://localhost:3000/api/jobs/${job.jobId}`);
    status = data.status;
    console.log('Status:', status, 'Progress:', data.progress);
  } while (status !== 'completed' && status !== 'failed');

  // Get results
  const { data: results } = await axios.get(`http://localhost:3000/api/jobs/${job.jobId}/results`);
  console.log('Results:', results);
}
```

## 🏗️ Architecture

```
scraper-api-service/
├── src/
│   ├── api/
│   │   └── server.js          # Express API server
│   ├── workers/
│   │   ├── queue.js           # Bull queue configuration
│   │   └── scrape-worker.js   # Background job processor
│   ├── scrapers/
│   │   └── playwright-scraper.js  # Playwright scraping engine
│   └── utils/
│       └── logger.js          # Winston logger
├── config/                    # Configuration files
├── tests/                     # Test files
├── logs/                      # Log files
├── data/                      # Scraped data storage
├── .env.example              # Environment template
├── package.json
└── README.md
```

## 🔧 Configuration

Edit `.env` file:

```bash
# Server
PORT=3000
NODE_ENV=development

# Redis (Job Queue)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Scraping
MAX_CONCURRENT_JOBS=3
JOB_TIMEOUT=300000            # 5 minutes
HEADLESS_BROWSER=true

# Logging
LOG_LEVEL=info
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run linter
npm run lint
```

## 🎓 Learn More

### How It Works

1. **Client** sends scraping request to API
2. **API Server** creates job and adds to Redis queue
3. **Worker** picks up job from queue
4. **Playwright Scraper** launches browser and extracts data
5. **Results** stored and available via API

### Key Technologies

- **Express** - REST API framework
- **Playwright** - Browser automation
- **Bull** - Job queue with Redis
- **Winston** - Logging

## 🚧 Roadmap

- [ ] Add authentication/API keys
- [ ] Implement webhooks for result delivery
- [ ] Add database storage for results
- [ ] Support for custom JavaScript execution
- [ ] Proxy rotation support
- [ ] Rate limiting per user
- [ ] Web dashboard for job management

## 📝 License

MIT

## 👤 Author

Pernell Toney

---

**Built with:** Node.js, Playwright, Redis, Express
**Version:** 0.1.0
