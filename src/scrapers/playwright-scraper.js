/**
 * Playwright Scraper
 *
 * Core scraping engine using Playwright for browser automation
 */

const { chromium } = require('playwright');
const logger = require('../utils/logger');

/**
 * Scrape a URL and extract data based on selectors
 *
 * @param {Object} options - Scraping options
 * @param {string} options.url - URL to scrape
 * @param {Object} options.selectors - CSS selectors for data extraction
 * @param {boolean} options.followLinks - Whether to follow links
 * @param {number} options.maxDepth - Maximum crawl depth
 * @param {number} options.maxPages - Maximum pages to scrape
 * @param {string} options.waitFor - Selector to wait for
 * @param {boolean} options.screenshot - Whether to capture screenshot
 * @param {string} options.teamSearch - Team name to search for and follow
 * @param {Function} options.onProgress - Progress callback
 * @returns {Promise<Array>} - Scraped results
 */
async function scrapeUrl(options) {
  const {
    url,
    selectors = {},
    followLinks = false,
    maxDepth = 1,
    maxPages = 10,
    waitFor = null,
    screenshot = false,
    teamSearch = null,
    onProgress = () => {}
  } = options;

  const browser = await chromium.launch({
    headless: process.env.HEADLESS_BROWSER === 'true'
  });

  const results = [];
  const visited = new Set();
  const queue = [{ url, depth: 0 }];

  try {
    while (queue.length > 0 && results.length < maxPages) {
      const { url: currentUrl, depth } = queue.shift();

      // Skip if already visited
      if (visited.has(currentUrl)) continue;
      visited.add(currentUrl);

      // Skip if max depth exceeded
      if (depth > maxDepth) continue;

      logger.info(`Scraping: ${currentUrl} (depth: ${depth})`);

      const page = await browser.newPage();

      try {
        // Navigate to page with more forgiving timeout
        await page.goto(currentUrl, {
          waitUntil: 'domcontentloaded',
          timeout: 60000
        });

        // Give the page a moment to settle
        await page.waitForTimeout(2000);

        // Wait for specific selector if provided
        if (waitFor) {
          await page.waitForSelector(waitFor, { timeout: 30000 });
        }

        // Extract data based on selectors
        const data = await page.evaluate((selectors) => {
          const result = {};

          Object.entries(selectors).forEach(([key, selector]) => {
            const elements = document.querySelectorAll(selector);
            result[key] = Array.from(elements).map(el => ({
              text: el.textContent?.trim(),
              html: el.innerHTML,
              href: el.getAttribute('href'),
              src: el.getAttribute('src')
            }));
          });

          return result;
        }, selectors);

        // Capture screenshot if requested
        let screenshotBuffer = null;
        if (screenshot) {
          screenshotBuffer = await page.screenshot({ fullPage: true });
        }

        results.push({
          url: currentUrl,
          depth,
          data,
          screenshot: screenshotBuffer ? screenshotBuffer.toString('base64') : null,
          scrapedAt: new Date().toISOString()
        });

        // Follow links if enabled
        if (followLinks && depth < maxDepth) {
          const links = await page.evaluate((teamSearch) => {
            const allLinks = Array.from(document.querySelectorAll('a[href]'));

            // If team search is provided, filter links containing that text
            if (teamSearch) {
              return allLinks
                .filter(a => {
                  const linkText = a.textContent?.trim().toLowerCase() || '';
                  const searchTerm = teamSearch.toLowerCase();
                  return linkText.includes(searchTerm);
                })
                .map(a => a.href)
                .filter(href => href && href.startsWith('http'));
            }

            // Otherwise return all links
            return allLinks
              .map(a => a.href)
              .filter(href => href && href.startsWith('http'));
          }, teamSearch);

          logger.info(`Found ${links.length} links to follow${teamSearch ? ` matching "${teamSearch}"` : ''}`);

          // Add new links to queue
          links.forEach(link => {
            if (!visited.has(link) && results.length + queue.length < maxPages) {
              queue.push({ url: link, depth: depth + 1 });
            }
          });
        }

        await page.close();

        // Update progress
        const progress = Math.round((results.length / maxPages) * 100);
        onProgress(progress);

      } catch (error) {
        logger.error(`Error scraping ${currentUrl}`, { error: error.message });
        await page.close();
      }
    }

    return results;

  } finally {
    await browser.close();
  }
}

module.exports = { scrapeUrl };
