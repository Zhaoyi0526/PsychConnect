/**
 * Traitify API Integration Spider
 * 
 * This spider collects assessment questions from the Traitify API,
 * which offers decks for MBTI and Big Five personality tests.
 */

import axios from 'axios';
import { TestQuestion, TestInfo } from '../types';

// Test ID for this spider
export const testId = 'traitify-big-five';

// Metadata about this test
export const testInfo: TestInfo = {
  title: "Big Five Personality Assessment (IPIP-50)",
  description: "This scientifically validated assessment measures the five major dimensions of personality: Openness, Conscientiousness, Extraversion, Agreeableness, and Neuroticism (OCEAN). The test provides insights into your behavioral tendencies and personality traits.",
  instructions: "For each statement, select how accurately it describes you. Please respond based on how you actually are, not how you would like to be.",
  category: "personality",
  psychologySchool: "Trait Theory",
  timeToComplete: 10,
  difficulty: "medium",
  tags: ["personality", "big five", "OCEAN", "trait theory", "IPIP-50"]
};

// Spider implementation
export async function collect(): Promise<TestQuestion[]> {
  if (!process.env.TRAITIFY_PUBLIC_KEY || !process.env.TRAITIFY_SECRET_KEY) {
    console.warn('Traitify API keys not found, using fallback questions');
    return generateFallbackQuestions();
  }
  
  try {
    // First list available decks to find the Big Five deck
    const decksResponse = await axios.get('https://api.traitify.com/v1/decks', {
      headers: {
        'X-Traitify-Public': process.env.TRAITIFY_PUBLIC_KEY,
        'X-Traitify-Secret': process.env.TRAITIFY_SECRET_KEY
      }
    });
    
    // Find the Big Five deck ID
    const bigFiveDeck = decksResponse.data.find((deck: any) => 
      deck.name.toLowerCase().includes('big five') ||
      deck.id.toLowerCase().includes('big-five')
    );
    
    if (!bigFiveDeck) {
      console.warn('Big Five deck not found in Traitify API, using fallback questions');
      return generateFallbackQuestions();
    }
    
    // Fetch the slides (questions) for the Big Five deck
    const slidesResponse = await axios.get(`https://api.traitify.com/v1/decks/${bigFiveDeck.id}/slides`, {
      headers: {
        'X-Traitify-Public': process.env.TRAITIFY_PUBLIC_KEY,
        'X-Traitify-Secret': process.env.TRAITIFY_SECRET_KEY
      }
    });
    
    // Transform Traitify slides to our question format
    return slidesResponse.data.map((slide: any) => {
      // Determine which dimension this question belongs to based on slide metadata
      const dimension = getDimensionFromSlide(slide);
      
      return {
        text: slide.caption || slide.description,
        dimension,
        type: "multiple_choice",
        options: [
          { text: "Strongly Disagree", value: 1 },
          { text: "Disagree", value: 2 },
          { text: "Neutral", value: 3 },
          { text: "Agree", value: 4 },
          { text: "Strongly Agree", value: 5 }
        ]
      };
    });
  } catch (error) {
    console.error('Error fetching from Traitify API:', error);
    console.warn('Using fallback Big Five questions due to API error');
    return generateFallbackQuestions();
  }
}

// Helper function to extract dimension from Traitify slide data
function getDimensionFromSlide(slide: any): string {
  // Traitify might include personality facet or dimension info
  // This is a simplified mapping - you would customize based on actual API response
  const traits = slide.personality_traits || slide.personality_type || {};
  
  if (traits.name?.toLowerCase().includes('extraversion')) return 'E';
  if (traits.name?.toLowerCase().includes('openness')) return 'O';
  if (traits.name?.toLowerCase().includes('agreeable')) return 'A';
  if (traits.name?.toLowerCase().includes('conscientious')) return 'C';
  if (traits.name?.toLowerCase().includes('neurotic')) return 'N';
  
  // Default to Big Five if we can't determine specifically
  return 'Big Five';
}

// Fallback questions if API is unavailable
function generateFallbackQuestions(): TestQuestion[] {
  return [
    // Extraversion (E) questions
    {
      text: "I am the life of the party.",
      dimension: "E",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I talk to a lot of different people at parties.",
      dimension: "E",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I don't mind being the center of attention.",
      dimension: "E",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I start conversations.",
      dimension: "E",
      type: "multiple_choice",
      options: generateLikertOptions()
    },

    // Neuroticism (N) questions
    {
      text: "I get stressed out easily.",
      dimension: "N",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I worry about things.",
      dimension: "N",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I am easily disturbed.",
      dimension: "N",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I get upset easily.",
      dimension: "N",
      type: "multiple_choice",
      options: generateLikertOptions()
    },

    // Agreeableness (A) questions
    {
      text: "I sympathize with others' feelings.",
      dimension: "A",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I take time out for others.",
      dimension: "A",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I feel others' emotions.",
      dimension: "A",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I make people feel at ease.",
      dimension: "A",
      type: "multiple_choice",
      options: generateLikertOptions()
    },

    // Conscientiousness (C) questions
    {
      text: "I am always prepared.",
      dimension: "C",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I pay attention to details.",
      dimension: "C",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I get chores done right away.",
      dimension: "C",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I like order.",
      dimension: "C",
      type: "multiple_choice",
      options: generateLikertOptions()
    },

    // Openness (O) questions
    {
      text: "I have a vivid imagination.",
      dimension: "O",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I have excellent ideas.",
      dimension: "O",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I am full of ideas.",
      dimension: "O",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I spend time reflecting on things.",
      dimension: "O",
      type: "multiple_choice",
      options: generateLikertOptions()
    }
  ];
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