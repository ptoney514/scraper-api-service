/**
 * Scraper API Service - Main Server
 *
 * A reusable web scraping API service inspired by ScraperAPI
 * Provides intelligent crawling, job queuing, and result delivery
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const scrapeQueue = require('../workers/queue');
const logger = require('../utils/logger');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../../public')));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, { ip: req.ip });
  next();
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '0.1.0'
  });
});

/**
 * Create a new scraping job
 *
 * POST /api/scrape
 * Body: {
 *   url: string,              // Starting URL
 *   config: {
 *     selectors: object,      // CSS selectors for data extraction
 *     followLinks: boolean,   // Auto-discover and follow links
 *     maxDepth: number,       // Maximum crawl depth
 *     maxPages: number,       // Maximum pages to scrape
 *     waitFor: string,        // Selector to wait for before extraction
 *     screenshot: boolean,    // Capture screenshots
 *     teamSearch: string      // Team name to search for (optional)
 *   }
 * }
 */
app.post('/api/scrape', async (req, res) => {
  try {
    const { url, config = {} } = req.body;

    // Validation
    if (!url) {
      return res.status(400).json({
        error: 'URL is required',
        code: 'MISSING_URL'
      });
    }

    // Create job ID
    const jobId = uuidv4();

    // Default configuration
    const jobConfig = {
      url,
      selectors: config.selectors || {},
      followLinks: config.followLinks || false,
      maxDepth: config.maxDepth || 1,
      maxPages: config.maxPages || 10,
      waitFor: config.waitFor || null,
      screenshot: config.screenshot || false,
      teamSearch: config.teamSearch || null
    };

    // Add job to queue
    await scrapeQueue.add({
      jobId,
      ...jobConfig,
      createdAt: new Date().toISOString()
    }, {
      jobId: jobId  // Use jobId as the unique identifier
    });

    logger.info(`Job created: ${jobId}`, { url, config: jobConfig });

    res.status(202).json({
      jobId,
      status: 'queued',
      message: 'Scraping job has been queued',
      statusUrl: `/api/jobs/${jobId}`,
      resultsUrl: `/api/jobs/${jobId}/results`
    });

  } catch (error) {
    logger.error('Error creating scrape job', { error: error.message });
    res.status(500).json({
      error: 'Failed to create scraping job',
      message: error.message
    });
  }
});

/**
 * Get job status
 *
 * GET /api/jobs/:jobId
 */
app.get('/api/jobs/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;
    const job = await scrapeQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({
        error: 'Job not found',
        jobId
      });
    }

    const state = await job.getState();
    const progress = job.progress();

    res.json({
      jobId,
      status: state,
      progress,
      createdAt: job.timestamp,
      finishedAt: job.finishedOn,
      failedReason: job.failedReason || null
    });

  } catch (error) {
    logger.error('Error fetching job status', { error: error.message });
    res.status(500).json({
      error: 'Failed to fetch job status',
      message: error.message
    });
  }
});

/**
 * Get job results
 *
 * GET /api/jobs/:jobId/results
 */
app.get('/api/jobs/:jobId/results', async (req, res) => {
  try {
    const { jobId } = req.params;
    const job = await scrapeQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({
        error: 'Job not found',
        jobId
      });
    }

    const state = await job.getState();

    if (state !== 'completed') {
      return res.status(400).json({
        error: 'Job not completed',
        status: state,
        message: 'Results are only available for completed jobs'
      });
    }

    res.json({
      jobId,
      status: 'completed',
      results: job.returnvalue || [],
      completedAt: job.finishedOn
    });

  } catch (error) {
    logger.error('Error fetching job results', { error: error.message });
    res.status(500).json({
      error: 'Failed to fetch job results',
      message: error.message
    });
  }
});

/**
 * List all jobs
 *
 * GET /api/jobs
 */
app.get('/api/jobs', async (req, res) => {
  try {
    const { status = 'all', limit = 50 } = req.query;

    let jobs = [];

    if (status === 'all') {
      const [waiting, active, completed, failed] = await Promise.all([
        scrapeQueue.getWaiting(0, limit),
        scrapeQueue.getActive(0, limit),
        scrapeQueue.getCompleted(0, limit),
        scrapeQueue.getFailed(0, limit)
      ]);
      jobs = [...waiting, ...active, ...completed, ...failed];
    } else {
      jobs = await scrapeQueue.getJobs([status], 0, limit);
    }

    const jobList = await Promise.all(
      jobs.map(async (job) => ({
        jobId: job.id,
        status: await job.getState(),
        url: job.data.url,
        createdAt: job.timestamp,
        finishedAt: job.finishedOn
      }))
    );

    res.json({
      total: jobList.length,
      jobs: jobList
    });

  } catch (error) {
    logger.error('Error listing jobs', { error: error.message });
    res.status(500).json({
      error: 'Failed to list jobs',
      message: error.message
    });
  }
});

/**
 * Delete a job
 *
 * DELETE /api/jobs/:jobId
 */
app.delete('/api/jobs/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;
    const job = await scrapeQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({
        error: 'Job not found',
        jobId
      });
    }

    await job.remove();

    logger.info(`Job deleted: ${jobId}`);

    res.json({
      message: 'Job deleted successfully',
      jobId
    });

  } catch (error) {
    logger.error('Error deleting job', { error: error.message });
    res.status(500).json({
      error: 'Failed to delete job',
      message: error.message
    });
  }
});

/**
 * Web interface - Serve index.html for root and any non-API routes
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/index.html'));
});

/**
 * API info endpoint
 */
app.get('/api', (req, res) => {
  res.json({
    name: 'Scraper API Service',
    version: '0.1.0',
    description: 'A reusable web scraping API with intelligent crawling',
    endpoints: {
      health: 'GET /health',
      createJob: 'POST /api/scrape',
      getJob: 'GET /api/jobs/:jobId',
      getResults: 'GET /api/jobs/:jobId/results',
      listJobs: 'GET /api/jobs',
      deleteJob: 'DELETE /api/jobs/:jobId'
    },
    webInterface: '/'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 Scraper API Service running on port ${PORT}`);
  logger.info(`🌐 Web Interface: http://localhost:${PORT}`);
  logger.info(`📖 API Info: http://localhost:${PORT}/api`);
  logger.info(`💚 Health Check: http://localhost:${PORT}/health`);
});

module.exports = app;
