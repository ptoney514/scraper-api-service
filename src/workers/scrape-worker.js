/**
 * Scrape Worker
 *
 * Background worker that processes scraping jobs from the queue
 */

const scrapeQueue = require('./queue');
const { scrapeUrl } = require('../scrapers/playwright-scraper');
const logger = require('../utils/logger');

// Process jobs from the queue
scrapeQueue.process(async (job) => {
  const { jobId, url, selectors, followLinks, maxDepth, maxPages, waitFor, screenshot } = job.data;

  logger.info(`Processing job ${jobId}`, { url });

  try {
    // Update progress
    job.progress(0);

    // Perform scraping
    const results = await scrapeUrl({
      url,
      selectors,
      followLinks,
      maxDepth,
      maxPages,
      waitFor,
      screenshot,
      onProgress: (progress) => {
        job.progress(progress);
      }
    });

    logger.info(`Job ${jobId} completed`, { resultCount: results.length });

    return results;

  } catch (error) {
    logger.error(`Job ${jobId} failed`, { error: error.message });
    throw error;
  }
});

logger.info('🔧 Scrape worker started and waiting for jobs...');

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, closing worker...');
  await scrapeQueue.close();
  process.exit(0);
});
