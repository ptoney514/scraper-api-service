# Quick Start Guide - Scraper API Service

Get your scraping API up and running in 5 minutes!

## ⚡ Super Quick Start (macOS)

```bash
# 1. Install dependencies
cd /Users/pernelltoney/Projects/01-production/scraper-api-service
npm install

# 2. Install Playwright browsers
npx playwright install chromium

# 3. Install and start Redis
brew install redis
brew services start redis

# 4. Create environment file
cp .env.example .env

# 5. Start the API server (Terminal 1)
npm start

# 6. Start the worker (Terminal 2)
npm run worker
```

## 🌐 Access the Web Interface

Once running, open your browser and navigate to:

```
http://localhost:3000
```

You'll see a modern web interface where you can:
- Create scraping jobs with an intuitive form
- Monitor job progress in real-time
- View and download results
- Manage all your scraping jobs

## 🧪 Test It Out (via API)

Alternatively, test with curl:

```bash
# Create a scraping job
curl -X POST http://localhost:3000/api/scrape \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com",
    "config": {
      "selectors": {
        "title": "h1",
        "paragraphs": "p"
      }
    }
  }'

# You'll get back a jobId like:
# {"jobId":"abc-123","status":"queued",...}

# Check job status
curl http://localhost:3000/api/jobs/abc-123

# Get results (once completed)
curl http://localhost:3000/api/jobs/abc-123/results
```

## 📝 Your First Real Scraping Job

### Example: Scrape a Blog

**Create job:**
```bash
curl -X POST http://localhost:3000/api/scrape \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://blog.example.com",
    "config": {
      "selectors": {
        "title": "article h1",
        "author": ".author-name",
        "date": ".post-date",
        "content": "article .content"
      },
      "waitFor": "article"
    }
  }'
```

**Response:**
```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "queued",
  "statusUrl": "/api/jobs/550e8400-e29b-41d4-a716-446655440000"
}
```

**Check status:**
```bash
curl http://localhost:3000/api/jobs/550e8400-e29b-41d4-a716-446655440000
```

**Get results:**
```bash
curl http://localhost:3000/api/jobs/550e8400-e29b-41d4-a716-446655440000/results
```

## 🏀 TourneyMachine Example

Scrape tournament data:

```javascript
// scrape-tournament.js
const axios = require('axios');

async function scrapeTournament() {
  // Create scraping job
  const { data: job } = await axios.post('http://localhost:3000/api/scrape', {
    url: 'https://tourneymachine.com/Public/Results/Tournament.aspx?IDTournament=h20251008044512317ed98f587fa0a44',
    config: {
      selectors: {
        teams: '.team-name',
        divisions: '.division-label',
        games: '.game-schedule'
      },
      waitFor: '.tournament-loaded',
      screenshot: false
    }
  });

  console.log('Job created:', job.jobId);

  // Poll for completion
  let status = 'waiting';
  while (status !== 'completed' && status !== 'failed') {
    await new Promise(resolve => setTimeout(resolve, 2000));

    const { data } = await axios.get(`http://localhost:3000/api/jobs/${job.jobId}`);
    status = data.status;
    console.log(`Status: ${status}, Progress: ${data.progress}%`);
  }

  // Get results
  if (status === 'completed') {
    const { data } = await axios.get(`http://localhost:3000/api/jobs/${job.jobId}/results`);
    console.log('Tournament data:', JSON.stringify(data.results, null, 2));
  }
}

scrapeTournament().catch(console.error);
```

**Run it:**
```bash
node scrape-tournament.js
```

## 🔍 Check API Health

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2025-10-14T12:00:00.000Z",
  "version": "0.1.0"
}
```

## 🐛 Troubleshooting

### Redis Not Running
```bash
# Check if Redis is running
redis-cli ping
# Should respond: PONG

# Start Redis
brew services start redis
```

### Port Already in Use
```bash
# Change port in .env
PORT=3001
```

### Worker Not Processing Jobs
Make sure both are running:
- Terminal 1: `npm start` (API server)
- Terminal 2: `npm run worker` (Job processor)

## 📚 Next Steps

1. Read the [full documentation](./README.md)
2. Check out [API examples](./docs/examples/)
3. Build your first scraper
4. Add authentication (coming soon)

## 💡 Pro Tips

- Use `"headless": false` in .env to see the browser (for debugging)
- Set `LOG_LEVEL=debug` to see detailed logs
- Start with `maxPages: 1` when testing new selectors
- Use `waitFor` selector for JavaScript-heavy pages

---

**Need help?** Check the [README.md](./README.md) or open an issue.
