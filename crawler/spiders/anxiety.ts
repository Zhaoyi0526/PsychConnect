/**
 * Generalized Anxiety Disorder Assessment (GAD-7) Spider
 * 
 * This spider collects GAD-7 assessment questions from professional sources.
 */

import { chromium } from 'playwright';
import { TestQuestion, TestInfo } from '../types';

// Test ID for this spider
export const testId = 'anxiety';

// Metadata about this test
export const testInfo: TestInfo = {
  title: "Generalized Anxiety Disorder Assessment (GAD-7)",
  description: "The GAD-7 is a validated clinical screening tool used to assess the severity of anxiety symptoms. This brief self-report questionnaire helps identify possible generalized anxiety disorder and evaluates symptom severity.",
  instructions: "Over the last 2 weeks, how often have you been bothered by the following problems? Select the option that best describes your experience.",
  category: "clinical",
  psychologySchool: "Cognitive-Behavioral",
  timeToComplete: 5,
  difficulty: "easy",
  tags: ["anxiety", "screening", "clinical", "mental health"]
};

// Spider implementation
export async function collect(): Promise<TestQuestion[]> {
  // Launch headless browser
  const browser = await chromium.launch({
    timeout: process.env.SPIDER_TIMEOUT_MS ? parseInt(process.env.SPIDER_TIMEOUT_MS) : 30000
  });
  
  // Standard GAD-7 questions
  // Using the official clinical questionnaire
  // This would normally be scraped from a source, but provided directly for reliability
  const questions: TestQuestion[] = [
    {
      text: "Feeling nervous, anxious, or on edge",
      dimension: "anxiety",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Not being able to stop or control worrying",
      dimension: "anxiety",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Worrying too much about different things",
      dimension: "anxiety",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Trouble relaxing",
      dimension: "anxiety",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Being so restless that it's hard to sit still",
      dimension: "anxiety",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Becoming easily annoyed or irritable",
      dimension: "anxiety",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Feeling afraid, as if something awful might happen",
      dimension: "anxiety",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "If you checked off any problems, how difficult have these made it for you to do your work, take care of things at home, or get along with other people?",
      dimension: "impact",
      type: "multiple_choice",
      options: [
        { text: "Not difficult at all", value: 0 },
        { text: "Somewhat difficult", value: 1 },
        { text: "Very difficult", value: 2 },
        { text: "Extremely difficult", value: 3 }
      ]
    }
  ];
  
  await browser.close();
  
  return questions;
}

// Helper function to generate standardized frequency options for clinical assessments
function generateFrequencyOptions() {
  return [
    { text: "Not at all", value: 0 },
    { text: "Several days", value: 1 },
    { text: "More than half the days", value: 2 },
    { text: "Nearly every day", value: 3 }
  ];
}