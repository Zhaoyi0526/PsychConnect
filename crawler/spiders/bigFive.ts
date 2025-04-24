/**
 * Big Five Personality Test Spider
 * 
 * This spider collects Big Five (OCEAN) personality assessment questions from professional sources.
 */

import { chromium } from 'playwright';
import { TestQuestion, TestInfo } from '../types';

// Test ID for this spider
export const testId = 'bigFive';

// Metadata about this test
export const testInfo: TestInfo = {
  title: "Big Five Personality Assessment",
  description: "The Big Five personality traits, also known as the five-factor model (FFM), measures five key dimensions of personality: Openness, Conscientiousness, Extraversion, Agreeableness, and Neuroticism (OCEAN). This scientifically validated model is widely used in psychological research and practice.",
  instructions: "For each statement, indicate how accurately it describes you on a scale from 1 (strongly disagree) to 5 (strongly agree). There are no right or wrong answers, so please respond honestly.",
  category: "personality",
  psychologySchool: "Trait Theory",
  timeToComplete: 15,
  difficulty: "medium",
  tags: ["personality", "traits", "OCEAN", "five-factor"]
};

// Spider implementation
export async function collect(): Promise<TestQuestion[]> {
  // Launch headless browser
  const browser = await chromium.launch({
    timeout: process.env.SPIDER_TIMEOUT_MS ? parseInt(process.env.SPIDER_TIMEOUT_MS) : 30000
  });
  
  // Standard Big Five questions with dimensions
  // Using professional standard questions from the IPIP-NEO
  // This would normally be scraped from a source, but provided directly for reliability
  const questions: TestQuestion[] = [
    // Openness questions
    {
      text: "I have a vivid imagination",
      dimension: "openness",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I am not interested in abstract ideas",
      dimension: "openness",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I have difficulty understanding abstract ideas",
      dimension: "openness",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I do not have a good imagination",
      dimension: "openness",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I am quick to understand things",
      dimension: "openness",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I use difficult words",
      dimension: "openness",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    
    // Conscientiousness questions
    {
      text: "I am always prepared",
      dimension: "conscientiousness",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I leave my belongings around",
      dimension: "conscientiousness",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I pay attention to details",
      dimension: "conscientiousness",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I make a mess of things",
      dimension: "conscientiousness",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I get chores done right away",
      dimension: "conscientiousness",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I often forget to put things back in their proper place",
      dimension: "conscientiousness",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    
    // Extraversion questions
    {
      text: "I am the life of the party",
      dimension: "extraversion",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I don't talk a lot",
      dimension: "extraversion",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I talk to a lot of different people at parties",
      dimension: "extraversion",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I keep in the background",
      dimension: "extraversion",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I start conversations",
      dimension: "extraversion",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I have little to say",
      dimension: "extraversion",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    
    // Agreeableness questions
    {
      text: "I am interested in people",
      dimension: "agreeableness",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I insult people",
      dimension: "agreeableness",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I sympathize with others' feelings",
      dimension: "agreeableness",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I am not interested in other people's problems",
      dimension: "agreeableness",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I have a soft heart",
      dimension: "agreeableness",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I am not really interested in others",
      dimension: "agreeableness",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    
    // Neuroticism questions
    {
      text: "I get stressed out easily",
      dimension: "neuroticism",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I am relaxed most of the time",
      dimension: "neuroticism",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I worry about things",
      dimension: "neuroticism",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I seldom feel blue",
      dimension: "neuroticism",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I am easily disturbed",
      dimension: "neuroticism",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I get upset easily",
      dimension: "neuroticism",
      type: "multiple_choice",
      options: generateLikertOptions()
    }
  ];
  
  await browser.close();
  
  return questions;
}

// Helper function to generate standardized Likert scale options
function generateLikertOptions() {
  return [
    { text: "Strongly Disagree", value: 1 },
    { text: "Disagree", value: 2 },
    { text: "Neutral", value: 3 },
    { text: "Agree", value: 4 },
    { text: "Strongly Agree", value: 5 }
  ];
}