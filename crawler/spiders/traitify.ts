/**
 * Traitify API Integration Spider
 * 
 * This spider collects assessment questions from the Traitify API,
 * which offers decks for MBTI and Big Five personality tests.
 * 
 * According to the integration guide, Traitify API requires:
 * - TRAITIFY_PUBLIC_KEY
 * - TRAITIFY_SECRET_KEY
 * 
 * If these are not available, the spider will use fallback questions
 * sourced from standard IPIP-50 inventory.
 */

import axios from 'axios';
import { TestQuestion, TestInfo } from '../types';

// Test IDs for this spider - we support both Big Five and MBTI
export const testId = 'traitify-big-five'; // Primary test ID for Big Five
export const mbtiTestId = 'traitify-mbti'; // Secondary test ID for MBTI

// Metadata about the Big Five test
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

// Metadata about the MBTI test
export const mbtiTestInfo: TestInfo = {
  title: "Myers-Briggs Type Indicator (MBTI)",
  description: "The MBTI assessment identifies psychological preferences in how people perceive the world and make decisions. Based on Carl Jung's theory of psychological types, it classifies people into 16 personality types based on four dichotomies: Extraversion/Introversion, Sensing/Intuition, Thinking/Feeling, and Judging/Perceiving.",
  instructions: "For each statement, select how accurately it describes you. There are no right or wrong answers - just be honest about your preferences.",
  category: "personality",
  psychologySchool: "Jungian",
  timeToComplete: 15,
  difficulty: "medium",
  tags: ["personality", "MBTI", "Myers-Briggs", "16 personalities", "Jungian"]
};

/**
 * Main spider implementation
 * Will try to use Traitify API if credentials are available,
 * otherwise falls back to crawling standard questions
 */
export async function collect(): Promise<TestQuestion[]> {
  // Check if Traitify API keys are available
  if (!process.env.TRAITIFY_PUBLIC_KEY || !process.env.TRAITIFY_SECRET_KEY) {
    console.warn('Traitify API keys not found, using fallback Big Five questions');
    return generateFallbackQuestions();
  }
  
  try {
    // Step 1: Validate API connectivity by listing available decks
    console.log('Fetching available decks from Traitify API...');
    const decksResponse = await axios.get('https://api.traitify.com/v1/decks', {
      headers: {
        'X-Traitify-Public': process.env.TRAITIFY_PUBLIC_KEY,
        'X-Traitify-Secret': process.env.TRAITIFY_SECRET_KEY
      }
    });
    
    // Step 2: Find the Big Five deck ID (match by name patterns)
    const bigFiveDeck = decksResponse.data.find((deck: any) => 
      deck.name.toLowerCase().includes('big five') ||
      deck.id.toLowerCase().includes('big-five') ||
      deck.id.toLowerCase().includes('ipip') ||
      deck.name.toLowerCase().includes('ipip')
    );
    
    if (!bigFiveDeck) {
      console.warn('Big Five deck not found in Traitify API, using fallback questions');
      return generateFallbackQuestions();
    }
    
    console.log(`Found Big Five deck: ${bigFiveDeck.id} (${bigFiveDeck.name})`);
    
    // Step 3: Fetch the slides (questions) for the Big Five deck
    console.log('Fetching slides for Big Five deck...');
    const slidesResponse = await axios.get(`https://api.traitify.com/v1/decks/${bigFiveDeck.id}/slides`, {
      headers: {
        'X-Traitify-Public': process.env.TRAITIFY_PUBLIC_KEY,
        'X-Traitify-Secret': process.env.TRAITIFY_SECRET_KEY
      }
    });
    
    console.log(`Retrieved ${slidesResponse.data.length} slides from Traitify API`);
    
    // Step 4: Transform Traitify slides to our question format
    return slidesResponse.data.map((slide: any) => {
      // Determine which dimension this question belongs to based on slide metadata
      const dimension = getDimensionFromSlide(slide);
      
      return {
        text: slide.caption || slide.description,
        dimension,
        type: "multiple_choice",
        options: generateLikertOptions()
      };
    });
  } catch (error) {
    console.error('Error fetching from Traitify API:', error);
    console.warn('Using fallback Big Five questions due to API error');
    return generateFallbackQuestions();
  }
}

/**
 * Secondary entry point for MBTI tests
 * Can be called directly from the crawler
 */
export async function collectMbti(): Promise<TestQuestion[]> {
  // Check if Traitify API keys are available
  if (!process.env.TRAITIFY_PUBLIC_KEY || !process.env.TRAITIFY_SECRET_KEY) {
    console.warn('Traitify API keys not found, using fallback MBTI questions');
    return generateFallbackMbtiQuestions();
  }
  
  try {
    // Step 1: List available decks to find the MBTI deck
    const decksResponse = await axios.get('https://api.traitify.com/v1/decks', {
      headers: {
        'X-Traitify-Public': process.env.TRAITIFY_PUBLIC_KEY,
        'X-Traitify-Secret': process.env.TRAITIFY_SECRET_KEY
      }
    });
    
    // Step 2: Find the MBTI deck ID (match by name patterns)
    const mbtiDeck = decksResponse.data.find((deck: any) => 
      deck.name.toLowerCase().includes('mbti') ||
      deck.id.toLowerCase().includes('mbti') ||
      deck.name.toLowerCase().includes('myers-briggs') ||
      deck.id.toLowerCase().includes('myers-briggs') ||
      deck.id.toLowerCase() === 'mbti-93'
    );
    
    if (!mbtiDeck) {
      console.warn('MBTI deck not found in Traitify API, using fallback questions');
      return generateFallbackMbtiQuestions();
    }
    
    console.log(`Found MBTI deck: ${mbtiDeck.id} (${mbtiDeck.name})`);
    
    // Step 3: Fetch the slides (questions) for the MBTI deck
    const slidesResponse = await axios.get(`https://api.traitify.com/v1/decks/${mbtiDeck.id}/slides`, {
      headers: {
        'X-Traitify-Public': process.env.TRAITIFY_PUBLIC_KEY,
        'X-Traitify-Secret': process.env.TRAITIFY_SECRET_KEY
      }
    });
    
    console.log(`Retrieved ${slidesResponse.data.length} slides from Traitify API for MBTI test`);
    
    // Step 4: Transform Traitify slides to our question format
    return slidesResponse.data.map((slide: any) => {
      // Map MBTI dimension
      const dimension = getMbtiDimensionFromSlide(slide);
      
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
    console.error('Error fetching MBTI data from Traitify API:', error);
    console.warn('Using fallback MBTI questions due to API error');
    return generateFallbackMbtiQuestions();
  }
}

// Helper function to extract Big Five dimension from Traitify slide data
function getDimensionFromSlide(slide: any): string {
  // Traitify might include personality facet or dimension info
  // This is a simplified mapping - you would customize based on actual API response
  const traits = slide.personality_traits || slide.personality_type || {};
  
  if (traits.name?.toLowerCase().includes('extraversion')) return 'E';
  if (traits.name?.toLowerCase().includes('openness')) return 'O';
  if (traits.name?.toLowerCase().includes('agreeable')) return 'A';
  if (traits.name?.toLowerCase().includes('conscientious')) return 'C';
  if (traits.name?.toLowerCase().includes('neurotic')) return 'N';
  
  // Use attribute field if available
  if (slide.attribute?.toLowerCase().includes('extraversion')) return 'E';
  if (slide.attribute?.toLowerCase().includes('openness')) return 'O';
  if (slide.attribute?.toLowerCase().includes('agreeable')) return 'A';
  if (slide.attribute?.toLowerCase().includes('conscientious')) return 'C';
  if (slide.attribute?.toLowerCase().includes('neurotic')) return 'N';
  
  // Default to Big Five if we can't determine specifically
  return 'Big Five';
}

// Helper function to extract MBTI dimension from Traitify slide data
function getMbtiDimensionFromSlide(slide: any): string {
  // Default dimensions in case we can't determine from slide data
  const traits = slide.personality_traits || slide.personality_type || {};
  
  if (traits.name?.toLowerCase().includes('extravert') || traits.name?.toLowerCase().includes('introvert')) return 'EI';
  if (traits.name?.toLowerCase().includes('sensing') || traits.name?.toLowerCase().includes('intuition')) return 'SN';
  if (traits.name?.toLowerCase().includes('thinking') || traits.name?.toLowerCase().includes('feeling')) return 'TF';
  if (traits.name?.toLowerCase().includes('judging') || traits.name?.toLowerCase().includes('perceiving')) return 'JP';
  
  // Use attribute field if available
  if (slide.attribute?.toLowerCase().includes('extravert') || slide.attribute?.toLowerCase().includes('introvert')) return 'EI';
  if (slide.attribute?.toLowerCase().includes('sensing') || slide.attribute?.toLowerCase().includes('intuition')) return 'SN';
  if (slide.attribute?.toLowerCase().includes('thinking') || slide.attribute?.toLowerCase().includes('feeling')) return 'TF';
  if (slide.attribute?.toLowerCase().includes('judging') || slide.attribute?.toLowerCase().includes('perceiving')) return 'JP';
  
  // Default to MBTI general if we can't determine the specific dimension
  return 'MBTI';
}

// Fallback questions if Big Five API is unavailable
function generateFallbackQuestions(): TestQuestion[] {
  // Generate IPIP-50 standard Big Five questions (shortened list)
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

// Fallback MBTI questions if API is unavailable
function generateFallbackMbtiQuestions(): TestQuestion[] {
  return [
    // E vs I questions
    {
      text: "I prefer to spend time with others rather than alone.",
      dimension: "EI",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I get energized by social gatherings.",
      dimension: "EI",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I often need quiet time to recharge.",
      dimension: "EI",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    
    // S vs N questions
    {
      text: "I focus more on details than the big picture.",
      dimension: "SN",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I prefer practical solutions over theoretical ideas.",
      dimension: "SN",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I enjoy thinking about abstract concepts and possibilities.",
      dimension: "SN",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    
    // T vs F questions
    {
      text: "I make decisions based on logic rather than feelings.",
      dimension: "TF",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I value objective truth over harmony in relationships.",
      dimension: "TF",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I consider how decisions will affect others' feelings.",
      dimension: "TF",
      reversed: true,
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    
    // J vs P questions
    {
      text: "I prefer having a plan rather than being spontaneous.",
      dimension: "JP",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I like to have things settled and decided.",
      dimension: "JP",
      type: "multiple_choice",
      options: generateLikertOptions()
    },
    {
      text: "I prefer keeping my options open rather than committing to a decision.",
      dimension: "JP",
      reversed: true,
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