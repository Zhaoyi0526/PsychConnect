/**
 * Psychology Test Crawler Module
 * 
 * This module coordinates the execution of various test spiders to collect
 * professional-grade psychology test questions from approved sources.
 */

import { db } from '../server/db';
import { eq } from 'drizzle-orm';
import { psychTestQuestions, psychTestOptions, psychTests } from '../shared/schema';
import * as mbtiSpider from './spiders/mbti';
import * as bigFiveSpider from './spiders/bigFive';
import * as anxietySpider from './spiders/anxiety';
import * as depressionSpider from './spiders/depression';
import * as traitifySpider from './spiders/traitify';
import { TestQuestion } from './types';

// Registry of all available spiders
const spiders = {
  mbti: mbtiSpider,
  bigFive: bigFiveSpider,
  anxiety: anxietySpider,
  depression: depressionSpider,
  traitify: traitifySpider
};

// Maximum concurrent spider executions
const MAX_CONCURRENCY = process.env.CRAWLER_CONCURRENCY ? 
  parseInt(process.env.CRAWLER_CONCURRENCY) : 3;

/**
 * Runs all registered spiders to collect test questions
 */
export async function runAllSpiders() {
  console.log(`Starting crawler with ${Object.keys(spiders).length} spiders`);
  
  // Run spiders with limited concurrency
  const results = [];
  const spiderArray = Object.values(spiders);
  
  for (let i = 0; i < spiderArray.length; i += MAX_CONCURRENCY) {
    const batch = spiderArray.slice(i, i + MAX_CONCURRENCY);
    const batchPromises = batch.map(spider => runSpider(spider));
    const batchResults = await Promise.allSettled(batchPromises);
    results.push(...batchResults);
  }
  
  // Special case for MBTI from Traitify - run as a separate test
  if (spiders.traitify && typeof spiders.traitify.collectMbti === 'function') {
    try {
      console.log('Running special Traitify MBTI spider');
      const mbtiQuestions = await spiders.traitify.collectMbti();
      if (mbtiQuestions && mbtiQuestions.length > 0) {
        // Store as a separate test
        const testId = await ensureTestExists(
          spiders.traitify.mbtiTestId, 
          spiders.traitify.mbtiTestInfo
        );
        await storeTestQuestions(testId, mbtiQuestions);
        results.push({ 
          status: 'fulfilled', 
          value: { testId: spiders.traitify.mbtiTestId, questionCount: mbtiQuestions.length } 
        });
      }
    } catch (error) {
      console.error('Error running Traitify MBTI spider:', error);
      results.push({ 
        status: 'rejected', 
        reason: error 
      });
    }
  }
  
  // Report results
  const successful = results.filter(r => r.status === 'fulfilled').length;
  console.log(`Crawler completed: ${successful}/${results.length} spiders successful`);
  
  return results;
}

/**
 * Runs a single spider and stores its results in the database
 */
async function runSpider(spider: any) {
  try {
    console.log(`Running spider: ${spider.testId}`);
    
    // Run the spider to collect questions
    const questions = await spider.collect();
    
    // Skip if no questions collected
    if (!questions || questions.length === 0) {
      console.log(`Spider ${spider.testId} returned no questions`);
      return;
    }
    
    console.log(`Spider ${spider.testId} collected ${questions.length} questions`);
    
    // Get or create the test record
    const testId = await ensureTestExists(spider.testId, spider.testInfo);
    
    // Store the questions and options in database
    await storeTestQuestions(testId, questions);
    
    return { testId: spider.testId, questionCount: questions.length };
  } catch (error) {
    console.error(`Error running spider ${spider.testId}:`, error);
    throw error;
  }
}

/**
 * Ensures a test record exists for the given test ID
 */
async function ensureTestExists(spiderId: string, testInfo: any): Promise<number> {
  // Check if a test with this name already exists
  const [existingTest] = await db
    .select()
    .from(psychTests)
    .where(eq(psychTests.title, testInfo.title));
  
  if (existingTest) {
    // Update the existing test with fresh metadata
    await db
      .update(psychTests)
      .set({
        description: testInfo.description,
        instructions: testInfo.instructions,
        coverImage: testInfo.coverImage,
        category: testInfo.category,
        psychologySchool: testInfo.psychologySchool,
        tags: testInfo.tags
      })
      .where(eq(psychTests.id, existingTest.id));
    
    return existingTest.id;
  }
  
  // Create a new test
  const [newTest] = await db
    .insert(psychTests)
    .values({
      title: testInfo.title,
      description: testInfo.description,
      instructions: testInfo.instructions || "Please answer each question honestly.",
      coverImage: testInfo.coverImage,
      category: testInfo.category,
      psychologySchool: testInfo.psychologySchool,
      timeToComplete: testInfo.timeToComplete || 10,
      difficulty: testInfo.difficulty || "medium",
      tags: testInfo.tags,
      createdBy: 1, // Default to admin user
      isPublished: true
    })
    .returning();
  
  return newTest.id;
}

/**
 * Stores test questions and options in the database
 */
async function storeTestQuestions(testId: number, questions: TestQuestion[]) {
  // First, delete any existing questions for this test
  // (This allows us to refresh the questions if the source changes)
  await db
    .delete(psychTestQuestions)
    .where(eq(psychTestQuestions.testId, testId));
  
  // Insert each question and its options
  for (let i = 0; i < questions.length; i++) {
    const question = questions[i];
    
    // Insert the question
    const [newQuestion] = await db
      .insert(psychTestQuestions)
      .values({
        testId,
        questionText: question.text,
        questionType: question.type || "multiple_choice",
        questionOrder: i + 1,
        required: true,
        metadata: {
          dimension: question.dimension,
          reversed: question.reversed
        }
      })
      .returning();
    
    // Insert options if provided
    if (question.options && question.options.length > 0) {
      for (let j = 0; j < question.options.length; j++) {
        const option = question.options[j];
        await db
          .insert(psychTestOptions)
          .values({
            questionId: newQuestion.id,
            optionText: option.text,
            optionValue: option.value.toString(),
            optionOrder: j + 1
          });
      }
    }
  }
}

// Direct execution support for both ESM and CommonJS
const isDirectlyExecuted = import.meta.url === `file://${process.argv[1]}`;
if (isDirectlyExecuted) {
  runAllSpiders()
    .then(() => process.exit(0))
    .catch(error => {
      console.error('Crawler failed:', error);
      process.exit(1);
    });
}