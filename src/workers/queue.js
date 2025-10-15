/**
 * Job Queue Configuration
 *
 * Uses Bull queue with Redis for managing scraping jobs
 */

const Queue = require('bull');
const dotenv = require('dotenv');

dotenv.config();

const scrapeQueue = new Queue('scraping-jobs', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || undefined
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000
    },
    removeOnComplete: false,
    removeOnFail: false,
    timeout: parseInt(process.env.JOB_TIMEOUT) || 300000 // 5 minutes
  }
});

// Queue event listeners
scrapeQueue.on('completed', (job, result) => {
  console.log(`✅ Job ${job.id} completed with ${result.length} results`);
});

scrapeQueue.on('failed', (job, err) => {
  console.error(`❌ Job ${job.id} failed:`, err.message);
});

scrapeQueue.on('active', (job) => {
  console.log(`🔄 Job ${job.id} started processing`);
});

module.exports = scrapeQueue;
