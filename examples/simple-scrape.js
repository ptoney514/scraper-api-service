/**
 * Simple Scraping Example
 *
 * Shows how to use the Scraper API Service to scrape a website
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000';

async function scrapeWebsite(url, selectors) {
  console.log('🚀 Starting scrape job...\n');

  try {
    // Step 1: Create scraping job
    const { data: job } = await axios.post(`${API_URL}/api/scrape`, {
      url,
      config: {
        selectors,
        waitFor: 'body' // Wait for page to load
      }
    });

    console.log(`✅ Job created: ${job.jobId}`);
    console.log(`📍 Status URL: ${API_URL}${job.statusUrl}\n`);

    // Step 2: Poll for completion
    let status = 'waiting';
    let attempts = 0;
    const maxAttempts = 60; // 2 minutes max

    while (status !== 'completed' && status !== 'failed' && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds

      const { data } = await axios.get(`${API_URL}/api/jobs/${job.jobId}`);
      status = data.status;
      attempts++;

      console.log(`⏳ Status: ${status} | Progress: ${data.progress || 0}%`);

      if (status === 'failed') {
        console.error('❌ Job failed:', data.failedReason);
        return null;
      }
    }

    if (attempts >= maxAttempts) {
      console.error('❌ Job timed out');
      return null;
    }

    // Step 3: Get results
    console.log('\n📊 Fetching results...');
    const { data: results } = await axios.get(`${API_URL}/api/jobs/${job.jobId}/results`);

    console.log(`\n✅ Scraping completed!`);
    console.log(`📄 Pages scraped: ${results.results.length}`);

    return results.results;

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Example 1: Scrape Example.com
async function example1() {
  console.log('=== Example 1: Scrape Example.com ===\n');

  const results = await scrapeWebsite('https://example.com', {
    title: 'h1',
    paragraphs: 'p',
    links: 'a'
  });

  if (results) {
    console.log('\n📋 Results:', JSON.stringify(results, null, 2));
  }
}

// Example 2: Scrape a blog (replace with actual blog URL)
async function example2() {
  console.log('\n\n=== Example 2: Scrape a Blog ===\n');

  const results = await scrapeWebsite('https://blog.example.com', {
    title: 'article h1',
    author: '.author-name',
    date: '.post-date',
    content: 'article p'
  });

  if (results && results.length > 0) {
    const page = results[0];
    console.log('\n📋 Blog Post Data:');
    console.log('Title:', page.data.title?.[0]?.text);
    console.log('Author:', page.data.author?.[0]?.text);
    console.log('Date:', page.data.date?.[0]?.text);
  }
}

// Run examples
async function main() {
  console.log('🎯 Scraper API Service - Examples\n');
  console.log('Make sure the API server and worker are running!');
  console.log('Terminal 1: npm start');
  console.log('Terminal 2: npm run worker\n');

  // Run example
  await example1();

  // Uncomment to run more examples:
  // await example2();
}

main().catch(console.error);
