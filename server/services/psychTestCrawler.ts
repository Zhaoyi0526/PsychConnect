/**
 * Psychology Test Crawler Service
 * 
 * This service integrates the crawler module with the main application,
 * providing functions to trigger crawls and retrieve crawled test data.
 */

import { runAllSpiders } from '../../crawler/index';
import { db } from '../db';
import { eq } from 'drizzle-orm';
import { psychTests, psychTestQuestions, psychTestOptions } from '../../shared/schema';
import { spawn } from 'child_process';

/**
 * Triggers a crawler run on demand
 * @returns Promise resolving to the crawler results
 */
export async function triggerCrawl() {
  try {
    // Run the crawler directly in this process
    return await runAllSpiders();
  } catch (error) {
    console.error('Error triggering crawler:', error);
    throw error;
  }
}

/**
 * Triggers a crawler run in a separate process to avoid blocking
 * @returns Promise resolving when the process completes
 */
export function triggerBackgroundCrawl(): Promise<void> {
  return new Promise((resolve, reject) => {
    // Start crawler in a separate process
    const childProcess = spawn('npx', ['tsx', 'crawler/index.ts'], {
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    
    let output = '';
    let errorOutput = '';
    
    childProcess.stdout.on('data', (data) => {
      const chunk = data.toString();
      output += chunk;
      console.log(`[Crawler] ${chunk.trim()}`);
    });
    
    childProcess.stderr.on('data', (data) => {
      const chunk = data.toString();
      errorOutput += chunk;
      console.error(`[Crawler Error] ${chunk.trim()}`);
    });
    
    childProcess.on('close', (code) => {
      if (code === 0) {
        console.log('Background crawler completed successfully');
        resolve();
      } else {
        console.error(`Background crawler failed with code ${code}`);
        reject(new Error(`Crawler failed with code ${code}: ${errorOutput}`));
      }
    });
    
    // Unref the child process to allow the parent to exit
    childProcess.unref();
  });
}

/**
 * Retrieves all crawled tests from the database
 * @returns Promise resolving to an array of test objects
 */
export async function getCrawledTests() {
  return await db.select().from(psychTests).orderBy(psychTests.title);
}

/**
 * Retrieves a specific crawled test by ID
 * @param id The test ID
 * @returns Promise resolving to the test object or undefined if not found
 */
export async function getCrawledTestById(id: number) {
  const [test] = await db
    .select()
    .from(psychTests)
    .where(eq(psychTests.id, id));
  
  return test;
}

/**
 * Retrieves questions for a specific test
 * @param testId The test ID
 * @returns Promise resolving to an array of test questions
 */
export async function getCrawledTestQuestions(testId: number) {
  return await db
    .select()
    .from(psychTestQuestions)
    .where(eq(psychTestQuestions.testId, testId))
    .orderBy(psychTestQuestions.questionOrder);
}

/**
 * Retrieves options for a specific question
 * @param questionId The question ID
 * @returns Promise resolving to an array of question options
 */
export async function getQuestionOptions(questionId: number) {
  return await db
    .select()
    .from(psychTestOptions)
    .where(eq(psychTestOptions.questionId, questionId))
    .orderBy(psychTestOptions.optionOrder);
}

/**
 * Start the crawler scheduler
 */
export function startCrawlerScheduler() {
  try {
    // Start the scheduler in a separate process
    const childProcess = spawn('npx', ['tsx', 'crawler/cron.ts'], {
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'] 
    });
    
    childProcess.stdout.on('data', (data) => {
      console.log(`[Crawler Scheduler] ${data.toString().trim()}`);
    });
    
    childProcess.stderr.on('data', (data) => {
      console.error(`[Crawler Scheduler Error] ${data.toString().trim()}`);
    });
    
    // Unref the child process to allow the parent to exit
    childProcess.unref();
    
    console.log('Crawler scheduler started');
  } catch (error) {
    console.error('Failed to start crawler scheduler:', error);
  }
}