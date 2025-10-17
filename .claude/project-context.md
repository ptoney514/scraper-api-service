# Scraper API Service - Project Context

## Project Overview
A reusable web scraping API service designed for tournament websites, with intelligent crawling capabilities, job queuing, and a modern web interface.

## Purpose
Enable easy extraction of tournament and team data from sports tournament websites (e.g., TourneyMachine) without manual data entry.

## Key Features
- Team search functionality for targeted scraping
- Web-based UI for job management
- RESTful API for programmatic access
- Playwright-based browser automation
- Redis + Bull job queue system
- Real-time job monitoring and progress tracking

## Architecture

### Components
1. **API Server** (`src/api/server.js`)
   - Express.js REST API
   - Serves web interface
   - Manages job creation and status

2. **Worker Process** (`src/workers/scrape-worker.js`)
   - Processes scraping jobs from queue
   - Must be run separately from API server

3. **Scraper Engine** (`src/scrapers/playwright-scraper.js`)
   - Playwright-based scraping
   - Supports link following and depth traversal
   - Team-specific link filtering

4. **Web Interface** (`public/`)
   - Modern, responsive UI
   - Real-time job monitoring
   - Inline results display

### Technology Stack
- **Backend**: Node.js, Express.js
- **Browser Automation**: Playwright
- **Job Queue**: Bull, Redis
- **Frontend**: Vanilla JavaScript, CSS3

## Development Workflow

### Starting Services
```bash
# Terminal 1: Start Redis
redis-server

# Terminal 2: Start API server
npm start

# Terminal 3: Start worker
npm run worker
```

### Key URLs
- Web Interface: http://localhost:3000
- API Documentation: http://localhost:3000/api
- Health Check: http://localhost:3000/health

## Code Organization

```
scraper-api-service/
├── src/
│   ├── api/           # REST API endpoints
│   ├── scrapers/      # Scraping engines
│   ├── workers/       # Job queue workers
│   └── utils/         # Shared utilities
├── public/            # Web interface
├── examples/          # Usage examples
└── docs/             # Documentation
```

## Important Patterns

### Job Configuration
```javascript
{
  url: "https://example.com",
  config: {
    selectors: { /* CSS selectors */ },
    followLinks: true,
    maxDepth: 2,
    maxPages: 10,
    teamSearch: "Team Name"  // Optional: filters links
  }
}
```

### Team Search Feature
When `teamSearch` is provided:
- Links are filtered to only those containing the team name
- Automatically enables link following
- Sets optimal defaults for tournament scraping

## Common Tasks

### Adding New Selectors
Modify `public/app.js` lines 92-100 for default selectors

### Adjusting Timeouts
Modify `src/scrapers/playwright-scraper.js` line 64-65

### Custom Endpoints
Add routes in `src/api/server.js`

## Testing Approach
- Manual testing via web interface
- Example scripts in `examples/` directory
- Test with various tournament sites

## Known Issues & Limitations
1. Pages with heavy ads may timeout (mitigated with 60s timeout)
2. Worker must be running separately
3. Redis required for job queue
4. No authentication/authorization yet

## Future Enhancements
- Authentication system
- Webhook support for job completion
- Scheduled/recurring scrapes
- More sophisticated data extraction
- Export to CSV/Excel
- API rate limiting

## Dependencies to Watch
- `playwright` - Browser automation
- `bull` - Job queue
- `redis` - Queue backend
- `express` - API server

## Environment Variables
See `.env.example` for configuration options:
- `PORT` - API server port (default: 3000)
- `REDIS_URL` - Redis connection string
- `HEADLESS_BROWSER` - Run browser in headless mode

## Support & Documentation
- Main README: `README.md`
- Tournament Guide: `TOURNAMENT_SCRAPING_GUIDE.md`
- Quick Start: `QUICK_START.md`
