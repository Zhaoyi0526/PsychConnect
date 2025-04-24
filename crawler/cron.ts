/**
 * Scheduled Psychology Test Crawler
 * 
 * This script sets up scheduled crawling of psychology test questions from various sources
 * using node-cron, ensuring our test database remains up-to-date with the latest professional tests.
 * 
 * Based on the Psych Tests Crawler Integration Guide:
 * "cron.schedule('0 2 * * *', () => { ... });"  // Run every day at 2am
 */

import cron from 'node-cron';
import { runAllSpiders } from './index';
import { db } from '../server/db';

console.log('Starting scheduled crawler service');

// Schedule the crawler to run daily at 2 AM as per the integration guide
cron.schedule('0 2 * * *', async () => {
  console.log('Running scheduled crawler job at', new Date().toISOString());
  
  try {
    // Set crawler concurrency from environment variable or use default
    const concurrency = process.env.CRAWLER_CONCURRENCY ? 
      parseInt(process.env.CRAWLER_CONCURRENCY) : 3;
    console.log(`Using crawler concurrency: ${concurrency}`);
    
    // Set timeout from environment variable or use default (30 seconds)
    const timeout = process.env.SPIDER_TIMEOUT_MS ? 
      parseInt(process.env.SPIDER_TIMEOUT_MS) : 30000;
    console.log(`Using spider timeout: ${timeout}ms`);
    
    // Run all registered spiders
    await runAllSpiders();
    console.log('Scheduled crawler job completed successfully');
  } catch (error) {
    console.error('Error in scheduled crawler job:', error);
  }
});

// Also run the crawler immediately when in development environment
if (process.env.NODE_ENV === 'development') {
  console.log('Development environment detected, running initial crawler job');
  setTimeout(async () => {
    try {
      await runAllSpiders();
      console.log('Initial crawler job completed successfully');
    } catch (error) {
      console.error('Error in initial crawler job:', error);
    }
  }, 5000); // Wait 5 seconds before starting to allow server to initialize
}

console.log('Crawler scheduler initialized, waiting for scheduled runs');