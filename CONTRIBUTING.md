# Contributing to Scraper API Service

Thank you for your interest in contributing! This guide will help you get started.

## Getting Started

### Prerequisites
- Node.js >= 18.0.0
- Redis server
- Git

### Setup Development Environment

1. **Fork and clone the repository:**
```bash
git clone https://github.com/YOUR_USERNAME/scraper-api-service.git
cd scraper-api-service
```

2. **Install dependencies:**
```bash
npm install
npx playwright install chromium
```

3. **Set up environment:**
```bash
cp .env.example .env
# Edit .env with your local configuration
```

4. **Start Redis:**
```bash
brew install redis  # macOS
brew services start redis
```

5. **Run the service:**
```bash
# Terminal 1 - API Server
npm start

# Terminal 2 - Worker
npm run worker
```

## Development Workflow

### Making Changes

1. **Create a feature branch:**
```bash
git checkout -b feature/your-feature-name
```

2. **Make your changes:**
- Write clean, readable code
- Follow existing code style
- Add comments for complex logic
- Update documentation if needed

3. **Test your changes:**
```bash
# Run the example scripts
node examples/simple-scrape.js

# Test API endpoints
curl http://localhost:3000/health
```

4. **Commit your changes:**
```bash
git add .
git commit -m "feat: Add your feature description"
```

Follow [Conventional Commits](https://www.conventionalcommits.org/) format:
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

### Submitting a Pull Request

1. **Push your branch:**
```bash
git push origin feature/your-feature-name
```

2. **Create a Pull Request:**
- Go to the GitHub repository
- Click "New Pull Request"
- Select your feature branch
- Fill in the PR template with:
  - Clear description of changes
  - Related issues (if any)
  - Testing performed
  - Screenshots (if UI changes)

3. **Code Review:**
- Address reviewer feedback
- Make requested changes
- Push updates to your branch

## Code Style Guidelines

### JavaScript Style

```javascript
// ✅ Good - Clear, descriptive names
async function scrapeWebsite(url, selectors) {
  const results = [];
  // Implementation...
  return results;
}

// ❌ Bad - Unclear names
async function scrape(u, s) {
  const r = [];
  return r;
}
```

### API Design

```javascript
// ✅ Good - RESTful, clear endpoints
POST /api/scrape
GET /api/jobs/:jobId
GET /api/jobs/:jobId/results

// ❌ Bad - Non-standard endpoints
POST /api/doScrape
GET /api/getJob?id=123
```

### Error Handling

```javascript
// ✅ Good - Descriptive errors
try {
  const result = await scrapeUrl(url);
  return result;
} catch (error) {
  logger.error('Scraping failed', { url, error: error.message });
  throw new Error(`Failed to scrape ${url}: ${error.message}`);
}

// ❌ Bad - Silent failures
try {
  return await scrapeUrl(url);
} catch (error) {
  return null;
}
```

## Project Structure

```
scraper-api-service/
├── src/
│   ├── api/              # API routes and server
│   ├── workers/          # Background job processors
│   ├── scrapers/         # Scraping engines
│   └── utils/            # Utilities and helpers
├── examples/             # Usage examples
├── tests/                # Test files (coming soon)
├── docs/                 # Additional documentation
└── README.md
```

## Areas for Contribution

### High Priority
- [ ] Add comprehensive test suite (Jest)
- [ ] Implement authentication/API keys
- [ ] Add webhooks for result delivery
- [ ] Create web dashboard UI
- [ ] Add database storage for results
- [ ] Implement proxy rotation

### Medium Priority
- [ ] Add more scraper examples
- [ ] Improve error handling and retry logic
- [ ] Add rate limiting per user
- [ ] Support for custom JavaScript execution
- [ ] Docker deployment configuration
- [ ] CI/CD pipeline setup

### Low Priority
- [ ] Additional browser engines (Firefox, WebKit)
- [ ] Performance optimization
- [ ] Advanced crawling strategies
- [ ] Distributed worker support

## Testing

### Manual Testing

1. **Health Check:**
```bash
curl http://localhost:3000/health
```

2. **Create Job:**
```bash
curl -X POST http://localhost:3000/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com","config":{"selectors":{"title":"h1"}}}'
```

3. **Check Status:**
```bash
curl http://localhost:3000/api/jobs/{jobId}
```

### Automated Tests (Coming Soon)
```bash
npm test
```

## Documentation

### Adding New Features

When adding a new feature:
1. Update README.md with usage examples
2. Add to API documentation section
3. Create example in `examples/` folder
4. Update QUICK_START.md if relevant

### Writing Examples

```javascript
/**
 * Example: Scraping Blog Posts
 *
 * This example demonstrates how to scrape blog posts with pagination.
 */

const axios = require('axios');

async function scrapeBlog() {
  // Clear, commented code
  const { data } = await axios.post('http://localhost:3000/api/scrape', {
    url: 'https://example-blog.com',
    config: {
      selectors: {
        title: 'article h1',
        content: 'article .content'
      }
    }
  });

  console.log('Job created:', data.jobId);
}

scrapeBlog().catch(console.error);
```

## Questions?

- Open an issue for bugs or feature requests
- Start a discussion for questions
- Check existing issues before creating new ones

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Focus on collaboration

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Scraper API Service! 🎉
