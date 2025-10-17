# Development Guide

## For Claude Code / AI Assistants

This guide helps AI assistants understand how to work with this codebase effectively.

## Project Structure Understanding

### Core Files to Know
- `src/api/server.js` - Main API entry point, all HTTP routes
- `src/scrapers/playwright-scraper.js` - Core scraping logic
- `src/workers/scrape-worker.js` - Background job processor
- `public/app.js` - Frontend application logic

### Read Before Modifying
Always read these files first when making changes:
- The file you're modifying
- Related test files (if any)
- Type definitions or interfaces

## Coding Standards

### JavaScript Style
- Use modern ES6+ syntax
- Prefer `const` over `let`, avoid `var`
- Use async/await over promises
- Descriptive variable names (e.g., `jobId` not `id`)

### Error Handling
```javascript
try {
  // Operation
} catch (error) {
  logger.error('Context about what failed', { error: error.message });
  // Handle or rethrow
}
```

### Logging
Use the winston logger from `src/utils/logger.js`:
```javascript
logger.info('Action completed', { context: data });
logger.error('Action failed', { error: error.message });
```

## Common Modification Patterns

### Adding New API Endpoint
1. Add route in `src/api/server.js`
2. Add JSDoc comment describing endpoint
3. Add validation for request body
4. Add error handling
5. Update API info endpoint if needed

### Modifying Scraper Behavior
1. Changes go in `src/scrapers/playwright-scraper.js`
2. Test with various websites
3. Consider timeout implications
4. Update documentation if behavior changes

### UI Changes
1. HTML structure: `public/index.html`
2. Styling: `public/styles.css`
3. Logic: `public/app.js`
4. Test responsiveness on mobile

## Testing Strategy

### Manual Testing Checklist
- [ ] Start all services (Redis, API, Worker)
- [ ] Test via web interface
- [ ] Test via curl/API
- [ ] Verify results display correctly
- [ ] Check error handling
- [ ] Test with slow/broken URLs

### Browser Testing
Test in Chrome/Edge (Chromium-based) as Playwright uses Chromium

## Common Pitfalls

### 1. Worker Not Running
Jobs stay in "WAITING" status. Solution: Start worker process.

### 2. Redis Not Running
Jobs fail to queue. Solution: Start Redis server.

### 3. Timeout Issues
Pages don't load fully. Solution: Adjust timeout in scraper.

### 4. Selector Not Matching
No data extracted. Solution: Test selectors in browser DevTools first.

## File Modification Guidelines

### When to Create New Files
- New feature with significant code (>100 lines)
- New scraper engine/strategy
- New utility functions
- Custom middleware

### When to Modify Existing Files
- Bug fixes
- Small feature additions
- Configuration changes
- Performance improvements

## Documentation Standards

### Code Comments
- Explain "why" not "what"
- Document complex algorithms
- Add JSDoc for functions
- Include examples for non-obvious code

### Commit Messages
Follow conventional commits:
```
feat: Add new feature
fix: Fix bug
docs: Update documentation
refactor: Refactor code
test: Add tests
chore: Maintenance tasks
```

## Security Considerations

### Never Commit
- API keys, tokens, credentials
- `.env` files with secrets
- Database dumps with real data
- User personal information

### Always Validate
- User input (URLs, selectors)
- File paths (prevent directory traversal)
- Job parameters (maxPages, maxDepth)

## Performance Tips

### Scraping Performance
- Use `domcontentloaded` for faster page loads
- Limit `maxPages` to reasonable numbers
- Set appropriate `maxDepth`
- Consider caching for repeated URLs

### API Performance
- Paginate large result sets
- Add indexes to frequently queried data
- Use connection pooling for Redis
- Implement rate limiting

## Debugging Tips

### Enable Debug Logging
Set `DEBUG=*` environment variable

### Check Worker Logs
Worker runs in separate process - check its output

### Inspect Job Details
Use web UI or GET `/api/jobs/:jobId` to see job state

### Browser DevTools
For scraper issues, run without headless mode temporarily

## Git Workflow

### Before Committing
1. Test changes thoroughly
2. Update documentation if needed
3. Remove debug code
4. Check for console.log statements
5. Review diff for unintended changes

### Commit Hygiene
- One logical change per commit
- Descriptive commit messages
- Reference issues if applicable

## Working with Dependencies

### Adding New Packages
1. Consider size and maintenance status
2. Check for security vulnerabilities
3. Update package.json
4. Document purpose in code comments

### Updating Packages
- Test thoroughly after updates
- Check breaking changes in changelogs
- Update code if APIs changed

## Environment Setup

### Required Tools
- Node.js 18+
- Redis server
- Git

### Optional Tools
- Postman/Insomnia (API testing)
- Redis GUI (job queue inspection)
- Browser DevTools (selector testing)

## Getting Help

### When Stuck
1. Check existing documentation
2. Review similar code in project
3. Test in isolation
4. Search for error messages
5. Check Playwright/Bull documentation

### Before Asking for Help
- Describe what you tried
- Include error messages
- Show relevant code snippets
- Mention environment details

## Best Practices Summary

✅ **Do:**
- Read before writing
- Test thoroughly
- Document changes
- Handle errors gracefully
- Use descriptive names
- Follow existing patterns

❌ **Don't:**
- Commit broken code
- Remove error handling
- Skip testing
- Leave debug code
- Use generic names
- Reinvent the wheel
