/**
 * Scheduled Psychology Test Crawler
 * 
 * This script sets up scheduled crawling of psychology test questions from various sources
 * using node-cron, ensuring our test database remains up-to-date with the latest professional tests.
 */

import * as cron from 'node-cron';
import { runAllSpiders } from './index';

// Schedule the crawler to run once a day at 2 AM
// Format: second(0-59) minute(0-59) hour(0-23) day-of-month(1-31) month(1-12) day-of-week(0-6)
cron.schedule('0 0 2 * * *', async () => {
  console.log('Running scheduled psychology test crawler...');
  
  try {
    await runAllSpiders();
    console.log('Scheduled crawler completed successfully');
  } catch (error) {
    console.error('Scheduled crawler failed:', error);
  }
});

// Log that the scheduled task has been set up
console.log('Psychology test crawler scheduled to run daily at 2:00 AM');

// Keep the process alive
process.stdin.resume();

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('Crawler scheduler shutting down');
  process.exit(0);
});

// If this module is run directly, start the scheduler
if (require.main === module) {
  console.log('Starting psychology test crawler scheduler...');
}