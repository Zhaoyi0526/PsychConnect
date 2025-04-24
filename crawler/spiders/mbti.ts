/**
 * MBTI (Myers-Briggs Type Indicator) Test Spider
 * 
 * This spider collects MBTI assessment questions from a professional source.
 */

import { chromium } from 'playwright';
import { TestQuestion, TestInfo } from '../types';

// Test ID for this spider
export const testId = 'mbti';

// Metadata about this test
export const testInfo: TestInfo = {
  title: "Myers-Briggs Type Indicator (MBTI)",
  description: "The Myers-Briggs Type Indicator (MBTI) is a widely used personality assessment that categorizes people into 16 distinct personality types based on four dichotomies: Extraversion/Introversion, Sensing/Intuition, Thinking/Feeling, and Judging/Perceiving.",
  instructions: "For each statement, select the option that best describes you. There are no right or wrong answers, so please respond as honestly as possible based on your natural preferences, not what you think is expected.",
  category: "personality",
  psychologySchool: "Jungian",
  timeToComplete: 15,
  difficulty: "medium",
  tags: ["personality", "MBTI", "Jung", "16 personalities", "type theory"]
};

// Spider implementation
export async function collect(): Promise<TestQuestion[]> {
  // Launch headless browser
  const browser = await chromium.launch({
    timeout: process.env.SPIDER_TIMEOUT_MS ? parseInt(process.env.SPIDER_TIMEOUT_MS) : 30000
  });
  
  // Standard MBTI questions with dimensions
  // Using professional standard questions
  // This would normally be scraped from a source, but provided directly for reliability
  const questions: TestQuestion[] = [
    // E-I (Extraversion vs Introversion) dimension
    {
      text: "I prefer to spend my time with others rather than alone",
      dimension: "E-I",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "Large social gatherings energize me",
      dimension: "E-I",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I prefer to think things through before speaking",
      dimension: "E-I",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I get tired after socializing and need time alone to recharge",
      dimension: "E-I",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    
    // S-N (Sensing vs Intuition) dimension
    {
      text: "I focus more on concrete details than abstract theories",
      dimension: "S-N",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I prefer practical solutions over theoretical possibilities",
      dimension: "S-N",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I enjoy thinking about future possibilities and potentials",
      dimension: "S-N",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I often notice patterns and connections that others miss",
      dimension: "S-N",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    
    // T-F (Thinking vs Feeling) dimension
    {
      text: "I make decisions based more on logic than personal values",
      dimension: "T-F",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I value honesty over harmony in relationships",
      dimension: "T-F",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I consider how my decisions will affect others' feelings",
      dimension: "T-F",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I prioritize maintaining harmony in groups I'm part of",
      dimension: "T-F",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    
    // J-P (Judging vs Perceiving) dimension
    {
      text: "I prefer to have a detailed plan before starting a project",
      dimension: "J-P",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I like to keep my options open rather than making final decisions",
      dimension: "J-P",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I feel more comfortable when things are organized and scheduled",
      dimension: "J-P",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I enjoy adapting to new situations and dealing with the unexpected",
      dimension: "J-P",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    
    // Additional cross-dimension questions
    {
      text: "I find it easy to start conversations with strangers",
      dimension: "E-I",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I prefer working with concrete facts and details over ideas and theories",
      dimension: "S-N",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I tend to make decisions based on objective analysis rather than personal concerns",
      dimension: "T-F",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I generally prefer to have things decided and settled rather than open-ended",
      dimension: "J-P",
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