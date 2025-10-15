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

## Troubleshooting

### Redis Won't Start

**Problem:** Cannot connect to Redis or `redis-cli ping` fails

**Solutions:**
```bash
# Check if Redis is installed
redis-cli --version

# Check if port 6379 is in use
lsof -i :6379

# Start Redis
brew services start redis

# Or run Redis manually
redis-server /opt/homebrew/etc/redis.conf
```

### Port 3000 Already in Use

**Problem:** API server fails with `EADDRINUSE: address already in use :::3000`

**Solutions:**
```bash
# Find what's using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use a different port in .env
PORT=3001
```

### Worker Not Processing Jobs

**Problem:** Jobs stay in "waiting" status

**Solutions:**
- Verify worker is running: Check Terminal 2
- Verify Redis is running: `redis-cli ping`
- Check worker logs for errors
- Restart both API server and worker

### Playwright Browser Not Found

**Problem:** `browserType.launch: Executable doesn't exist`

**Solutions:**
```bash
# Install Playwright browsers
npx playwright install chromium

# Or install all browsers
npx playwright install
```

### Example Scripts Fail

**Problem:** `Cannot find module 'axios'` or other dependencies

**Solutions:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Verify axios is installed
npm list axios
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
- Use the PR template below

### Pull Request Template

When creating a PR, use this template:

```markdown
## Description
Brief description of what this PR does and why.

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update
- [ ] Refactoring (no functional changes)
- [ ] Performance improvement

## Related Issues
Closes #(issue number)

## Changes Made
- Change 1
- Change 2
- Change 3

## Testing Performed
- [ ] Manual testing completed
- [ ] Example scripts tested
- [ ] API endpoints tested
- [ ] Error cases handled

## Screenshots (if applicable)
Add screenshots or GIFs showing the changes

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tested locally
```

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

- **Check [Issues](https://github.com/ptoney514/scraper-api-service/issues)** for existing questions and "good first issue" labels
- **Open an issue** for bugs or feature requests
- **Start a discussion** for general questions
- **Look for "good first issue"** labels if you're new to the project

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Focus on collaboration

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Scraper API Service! 🎉
