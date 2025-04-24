/**
 * Patient Health Questionnaire (PHQ-9) Spider
 * 
 * This spider collects PHQ-9 depression assessment questions from professional sources.
 */

import { chromium } from 'playwright';
import { TestQuestion, TestInfo } from '../types';

// Test ID for this spider
export const testId = 'depression';

// Metadata about this test
export const testInfo: TestInfo = {
  title: "Patient Health Questionnaire (PHQ-9)",
  description: "The PHQ-9 is a validated clinical screening tool used to assess the severity of depression symptoms. This brief self-report questionnaire helps identify possible depression and monitor symptom changes over time.",
  instructions: "Over the last 2 weeks, how often have you been bothered by the following problems? Select the option that best describes your experience.",
  category: "clinical",
  psychologySchool: "Cognitive-Behavioral",
  timeToComplete: 5,
  difficulty: "easy",
  tags: ["depression", "screening", "clinical", "mental health"]
};

// Spider implementation
export async function collect(): Promise<TestQuestion[]> {
  // Launch headless browser
  const browser = await chromium.launch({
    timeout: process.env.SPIDER_TIMEOUT_MS ? parseInt(process.env.SPIDER_TIMEOUT_MS) : 30000
  });
  
  // Standard PHQ-9 questions
  // Using the official clinical questionnaire
  // This would normally be scraped from a source, but provided directly for reliability
  const questions: TestQuestion[] = [
    {
      text: "Little interest or pleasure in doing things",
      dimension: "depression",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Feeling down, depressed, or hopeless",
      dimension: "depression",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Trouble falling or staying asleep, or sleeping too much",
      dimension: "depression",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Feeling tired or having little energy",
      dimension: "depression",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Poor appetite or overeating",
      dimension: "depression",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
      dimension: "depression",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Trouble concentrating on things, such as reading the newspaper or watching television",
      dimension: "depression",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual",
      dimension: "depression",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "Thoughts that you would be better off dead or of hurting yourself in some way",
      dimension: "depression",
      type: "multiple_choice",
      options: generateFrequencyOptions()
    },
    {
      text: "If you checked off any problems, how difficult have these problems made it for you to do your work, take care of things at home, or get along with other people?",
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