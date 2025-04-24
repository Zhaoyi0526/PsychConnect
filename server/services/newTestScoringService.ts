/**
 * Psychological Test Scoring Service
 * 
 * This service provides functionality for scoring and interpreting psychological tests.
 * It can use both predefined test definitions and retrieve tests from the database.
 */

import { db } from '../db';
import { psychTests, psychTestQuestions, psychTestOptions, psychTestScales, psychTestScaleRanges } from '../../shared/schema';
import { eq, and, inArray } from 'drizzle-orm';

// Basic types for test structure
interface TestQuestion {
  id: number;
  text: string;
  trait?: string;
  dimension?: string;
  reverse?: boolean;
  part?: string;
  options?: { id: number; text: string; value: string | number }[];
}

interface TestOption {
  id: number;
  text: string;
  value: number | string;
}

interface ScoringKey {
  [trait: string]: number[];
}

interface InterpretationRange {
  [range: string]: string;
}

interface TraitInterpretation {
  [level: string]: string;
}

interface TypeInterpretation {
  [type: string]: string;
}

interface Interpretation {
  [trait: string]: TraitInterpretation | TypeInterpretation | InterpretationRange;
}

interface Test {
  id: number;
  title: string;
  description: string;
  instructions: string;
  questions: TestQuestion[];
  options: TestOption[];
  optionsAvoidance?: TestOption[];
  scoring: ScoringKey;
  interpretation: Interpretation;
  disclaimer: string;
  category?: string;
  psychologySchool?: string;
  timeToComplete?: number;
  difficulty?: string;
  tags?: string[];
  citation?: string;
}

// In-memory test definitions
const testDefinitions = {
  tests: [
    {
      id: 1000,
      title: "Big Five Personality Test",
      description: "Measure your personality across the Big Five dimensions: Openness, Conscientiousness, Extraversion, Agreeableness, and Neuroticism.",
      instructions: "Please indicate how much you agree with each statement on a scale from 1 (strongly disagree) to 5 (strongly agree).",
      questions: [
        { id: 1, text: "I am often curious about new things", trait: "openness", reverse: false },
        { id: 2, text: "I prefer routines and avoid complex problems", trait: "openness", reverse: true },
        { id: 3, text: "I complete tasks thoroughly and reliably", trait: "conscientiousness", reverse: false },
        { id: 4, text: "I tend to be disorganized and easily distracted", trait: "conscientiousness", reverse: true },
        { id: 5, text: "I am outgoing and energetic around others", trait: "extraversion", reverse: false },
        { id: 6, text: "I prefer quiet, solitary activities", trait: "extraversion", reverse: true },
        { id: 7, text: "I am helpful and unselfish with others", trait: "agreeableness", reverse: false },
        { id: 8, text: "I tend to be critical and quarrelsome", trait: "agreeableness", reverse: true },
        { id: 9, text: "I worry a lot and get nervous easily", trait: "neuroticism", reverse: false },
        { id: 10, text: "I remain calm in tense situations", trait: "neuroticism", reverse: true }
      ],
      options: [
        { id: 1001, text: "Strongly disagree", value: 1 },
        { id: 1002, text: "Disagree", value: 2 },
        { id: 1003, text: "Neutral", value: 3 },
        { id: 1004, text: "Agree", value: 4 },
        { id: 1005, text: "Strongly agree", value: 5 }
      ],
      scoring: {
        "openness": [1, 2],
        "conscientiousness": [3, 4],
        "extraversion": [5, 6],
        "agreeableness": [7, 8],
        "neuroticism": [9, 10]
      },
      interpretation: {
        "openness": {
          "low": "You prefer conventional and traditional approaches. You may thrive in structured environments with clear rules.",
          "medium": "You balance traditional values with a willingness to try new things when the situation calls for it.",
          "high": "You have a vivid imagination and love to explore new ideas. You may enjoy art, adventure, and unusual ideas."
        },
        "conscientiousness": {
          "low": "You prefer spontaneity and flexibility. You may dislike too much structure or planned activities.",
          "medium": "You are reasonably reliable and organized, but can also be flexible when needed.",
          "high": "You are organized, disciplined, and goal-directed. You likely plan ahead and strive for achievement."
        },
        "extraversion": {
          "low": "You are more reserved and prefer solitary activities. You may need time alone to recharge.",
          "medium": "You enjoy social activities but also value your alone time for reflection.",
          "high": "You are outgoing, energetic, and draw energy from social interactions. You likely enjoy being the center of attention."
        },
        "agreeableness": {
          "low": "You tend to be more skeptical and competitive. You're not afraid to challenge others' opinions.",
          "medium": "You can cooperate with others but also stand your ground when necessary.",
          "high": "You are compassionate, cooperative, and value harmony. You likely avoid conflict and try to get along with everyone."
        },
        "neuroticism": {
          "low": "You are emotionally stable and resilient to stress. You rarely feel anxious or depressed.",
          "medium": "You experience normal ups and downs but generally maintain emotional stability.",
          "high": "You tend to experience more negative emotions like anxiety, anger, or depression. You may be more sensitive to stress."
        }
      },
      disclaimer: "This test provides general insights about personality traits and is not a clinical assessment."
    },
    {
      id: 1001,
      title: "Stress Assessment (PSS-10)",
      description: "The Perceived Stress Scale measures your perception of stress in your life over the past month.",
      instructions: "For each question, indicate how often you have felt or thought a certain way during the last month.",
      questions: [
        { id: 11, text: "How often have you been upset because of something that happened unexpectedly?", trait: "total" },
        { id: 12, text: "How often have you felt that you were unable to control the important things in your life?", trait: "total" },
        { id: 13, text: "How often have you felt nervous and stressed?", trait: "total" },
        { id: 14, text: "How often have you felt confident about your ability to handle your personal problems?", trait: "total", reverse: true },
        { id: 15, text: "How often have you felt that things were going your way?", trait: "total", reverse: true },
        { id: 16, text: "How often have you found that you could not cope with all the things that you had to do?", trait: "total" },
        { id: 17, text: "How often have you been able to control irritations in your life?", trait: "total", reverse: true },
        { id: 18, text: "How often have you felt that you were on top of things?", trait: "total", reverse: true },
        { id: 19, text: "How often have you been angered because of things that happened that were outside of your control?", trait: "total" },
        { id: 20, text: "How often have you felt difficulties were piling up so high that you could not overcome them?", trait: "total" }
      ],
      options: [
        { id: 1006, text: "Never", value: 0 },
        { id: 1007, text: "Almost never", value: 1 },
        { id: 1008, text: "Sometimes", value: 2 },
        { id: 1009, text: "Fairly often", value: 3 },
        { id: 1010, text: "Very often", value: 4 }
      ],
      scoring: {
        "total": [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
      },
      interpretation: {
        "total": {
          "0-13": "Your stress level is relatively low. This suggests you generally feel in control of your life circumstances.",
          "14-26": "Your stress level is moderate. You may be experiencing some ongoing challenges but are managing reasonably well.",
          "27-40": "Your stress level is high. You might benefit from additional coping strategies or support systems."
        }
      },
      disclaimer: "This assessment is for educational purposes only and does not constitute a clinical diagnosis of stress disorders."
    },
    {
      id: 1003,
      title: "Personality Type Indicator (MBTI Style)",
      description: "Explore your personality preferences across four dimensions: Extraversion/Introversion, Sensing/Intuition, Thinking/Feeling, and Judging/Perceiving.",
      instructions: "For each pair of statements, choose the one that describes you better most of the time.",
      questions: [
        { id: 31, text: "Which statement describes you better?", trait: "E-I", options: [
          { id: 10001, text: "I gain energy from social interaction and being with others.", value: "E" },
          { id: 10002, text: "I gain energy from quiet reflection and time alone.", value: "I" }
        ]},
        { id: 32, text: "Which statement describes you better?", trait: "E-I", options: [
          { id: 10003, text: "I prefer working in groups and discussing ideas with others.", value: "E" },
          { id: 10004, text: "I prefer working independently and developing ideas on my own.", value: "I" }
        ]},
        { id: 33, text: "Which statement describes you better?", trait: "S-N", options: [
          { id: 10005, text: "I focus on concrete facts and practical matters.", value: "S" },
          { id: 10006, text: "I focus on possibilities, meanings, and implications.", value: "N" }
        ]},
        { id: 34, text: "Which statement describes you better?", trait: "S-N", options: [
          { id: 10007, text: "I prefer step-by-step instructions and detailed plans.", value: "S" },
          { id: 10008, text: "I prefer general directions and room for creativity.", value: "N" }
        ]},
        { id: 35, text: "Which statement describes you better?", trait: "T-F", options: [
          { id: 10009, text: "I make decisions based on logic, analysis, and objective criteria.", value: "T" },
          { id: 10010, text: "I make decisions based on values, harmony, and how they affect people.", value: "F" }
        ]},
        { id: 36, text: "Which statement describes you better?", trait: "T-F", options: [
          { id: 10011, text: "I value fairness, consistency, and treating everyone equally.", value: "T" },
          { id: 10012, text: "I value compassion, empathy, and treating each person individually.", value: "F" }
        ]},
        { id: 37, text: "Which statement describes you better?", trait: "J-P", options: [
          { id: 10013, text: "I prefer having things decided and organized in advance.", value: "J" },
          { id: 10014, text: "I prefer staying flexible and adapting as things unfold.", value: "P" }
        ]},
        { id: 38, text: "Which statement describes you better?", trait: "J-P", options: [
          { id: 10015, text: "I find satisfaction in completing tasks and checking them off my list.", value: "J" },
          { id: 10016, text: "I find satisfaction in starting new projects and exploring possibilities.", value: "P" }
        ]}
      ],
      options: [], // Not used in this format since options are with each question
      scoring: {
        "E-I": [31, 32],
        "S-N": [33, 34],
        "T-F": [35, 36],
        "J-P": [37, 38]
      },
      interpretation: {
        "type": {
          "ISTJ": "Responsible, practical, and detail-oriented. You value reliability and organization.",
          "ISFJ": "Caring, loyal, and traditional. You work hard to meet the practical needs of others.",
          "INFJ": "Idealistic, compassionate, and insightful. You focus on helping others reach their potential.",
          "INTJ": "Strategic, independent, and visionary. You excel at developing complex systems and plans.",
          "ISTP": "Practical, adaptable, and analytical. You enjoy solving hands-on technical problems.",
          "ISFP": "Gentle, artistic, and present-focused. You value authenticity and personal expression.",
          "INFP": "Idealistic, empathetic, and creative. You strive to live according to your deep values.",
          "INTP": "Logical, curious, and theoretical. You enjoy analyzing complex problems and systems.",
          "ESTP": "Energetic, pragmatic, and spontaneous. You excel at thinking on your feet and problem-solving.",
          "ESFP": "Enthusiastic, friendly, and spontaneous. You bring fun and practicality to situations.",
          "ENFP": "Creative, enthusiastic, and people-oriented. You see exciting possibilities everywhere.",
          "ENTP": "Inventive, enthusiastic, and strategic. You enjoy intellectual challenges and debates.",
          "ESTJ": "Practical, organized, and decisive. You value efficiency and clear structures.",
          "ESFJ": "Warm, organized, and cooperative. You create harmony and take care of practical needs.",
          "ENFJ": "Charismatic, empathetic, and organized. You inspire and assist others to develop.",
          "ENTJ": "Strategic, logical, and assertive. You naturally organize people and systems toward goals."
        }
      },
      disclaimer: "This is an educational tool inspired by MBTI® concepts but is not the official Myers-Briggs Type Indicator® assessment."
    },
    {
      id: 1004,
      title: "Career Interest Inventory (RIASEC)",
      description: "Discover your vocational interests across six areas: Realistic, Investigative, Artistic, Social, Enterprising, and Conventional.",
      instructions: "Rate how much you would enjoy the following activities from 1 (strongly dislike) to 5 (strongly enjoy).",
      questions: [
        { id: 1000, text: "Building things with your hands", trait: "realistic" },
        { id: 1001, text: "Solving scientific or technical problems", trait: "investigative" },
        { id: 1002, text: "Creating artwork or expressing yourself creatively", trait: "artistic" },
        { id: 1003, text: "Teaching or helping others", trait: "social" },
        { id: 1004, text: "Persuading people or selling things", trait: "enterprising" },
        { id: 1005, text: "Organizing information or keeping records", trait: "conventional" },
        { id: 1006, text: "Working with machines, tools, or equipment", trait: "realistic" },
        { id: 1007, text: "Conducting research or analyzing data", trait: "investigative" },
        { id: 1008, text: "Performing or creating music, art, or writing", trait: "artistic" },
        { id: 1009, text: "Counseling people with personal problems", trait: "social" }
      ],
      options: [
        { id: 10001, text: "Strongly dislike", value: 1 },
        { id: 10002, text: "Dislike", value: 2 },
        { id: 10003, text: "Neutral", value: 3 },
        { id: 10004, text: "Enjoy", value: 4 },
        { id: 10005, text: "Strongly enjoy", value: 5 }
      ],
      scoring: {
        "realistic": [1000, 1006],
        "investigative": [1001, 1007],
        "artistic": [1002, 1008],
        "social": [1003, 1009],
        "enterprising": [1004],
        "conventional": [1005]
      },
      interpretation: {
        "realistic": {
          "low": "You may prefer work that doesn't involve hands-on activities or mechanical skills.",
          "medium": "You have a moderate interest in practical, hands-on work with tools, machines, or nature.",
          "high": "You likely prefer practical, hands-on work. Consider careers in construction, engineering, agriculture, or technical fields."
        },
        "investigative": {
          "low": "You may prefer work that doesn't involve extensive research or analytical thinking.",
          "medium": "You have a moderate interest in research, analysis, and scientific or intellectual inquiry.",
          "high": "You enjoy analytical, investigative, and intellectual work. Consider careers in science, medicine, research, or academia."
        },
        "artistic": {
          "low": "You may prefer more structured work environments than creative or artistic fields.",
          "medium": "You have a moderate interest in creative self-expression and artistic activities.",
          "high": "You thrive on self-expression and creative work. Consider careers in visual arts, performing arts, writing, or design."
        },
        "social": {
          "low": "You may prefer working independently rather than in people-oriented service roles.",
          "medium": "You have a moderate interest in helping, teaching, or providing service to others.",
          "high": "You enjoy working with and helping others. Consider careers in education, counseling, healthcare, or human services."
        },
        "enterprising": {
          "low": "You may prefer roles that don't involve leadership, persuasion, or risk-taking.",
          "medium": "You have a moderate interest in leadership, persuasion, and entrepreneurial activities.",
          "high": "You enjoy leadership, persuasion, and achievement-oriented activities. Consider careers in business, sales, management, or entrepreneurship."
        },
        "conventional": {
          "low": "You may prefer less structured work or roles without detailed record-keeping.",
          "medium": "You have a moderate interest in organizing, managing data, and attending to details.",
          "high": "You excel at organizing, managing information, and following procedures. Consider careers in accounting, administration, or data management."
        }
      },
      disclaimer: "This inventory provides insights into your vocational interests but should be considered alongside other career exploration tools."
    },
    {
      id: 1006,
      title: "Burnout Assessment",
      description: "This assessment measures three dimensions of burnout: exhaustion, cynicism, and professional efficacy, based on the Maslach Burnout Inventory (MBI) approach.",
      instructions: "For each statement, indicate how frequently you experience these feelings on a scale from 0 (never) to 6 (every day).",
      questions: [
        { id: 1000, text: "I feel emotionally drained from my work", trait: "exhaustion" },
        { id: 1001, text: "I feel used up at the end of the workday", trait: "exhaustion" },
        { id: 1002, text: "I feel fatigued when I get up in the morning and have to face another day on the job", trait: "exhaustion" },
        { id: 1003, text: "I've become more cynical about whether my work contributes anything", trait: "cynicism" },
        { id: 1004, text: "I have become less enthusiastic about my work", trait: "cynicism" },
        { id: 1005, text: "I doubt the significance of my work", trait: "cynicism" },
        { id: 1006, text: "I can effectively solve the problems that arise in my work", trait: "efficacy", reverse: true },
        { id: 1007, text: "I feel I am making an effective contribution to what this organization does", trait: "efficacy", reverse: true },
        { id: 1008, text: "In my opinion, I am good at my job", trait: "efficacy", reverse: true },
        { id: 1009, text: "I feel exhilarated when I accomplish something at work", trait: "efficacy", reverse: true }
      ],
      options: [
        { id: 10000, text: "Never", value: 0 },
        { id: 10001, text: "A few times a year", value: 1 },
        { id: 10002, text: "Once a month", value: 2 },
        { id: 10003, text: "A few times a month", value: 3 },
        { id: 10004, text: "Once a week", value: 4 },
        { id: 10005, text: "A few times a week", value: 5 },
        { id: 10006, text: "Every day", value: 6 }
      ],
      scoring: {
        "exhaustion": [1000, 1001, 1002],
        "cynicism": [1003, 1004, 1005],
        "efficacy": [1006, 1007, 1008, 1009]
      },
      interpretation: {
        "exhaustion": {
          "0-9": "You're experiencing low emotional exhaustion. You generally have enough emotional energy to handle your work demands.",
          "10-19": "You're experiencing moderate emotional exhaustion. At times, you may feel emotionally drained by your work.",
          "20-30": "You're experiencing high emotional exhaustion. You often feel emotionally overextended and exhausted by your work."
        },
        "cynicism": {
          "0-9": "You maintain a positive and engaged attitude toward your work and its value.",
          "10-19": "You sometimes experience detachment or cynicism about your work.",
          "20-30": "You frequently feel detached from your work and question its value or significance."
        },
        "efficacy": {
          "0-9": "You often question your competence and effectiveness at work.",
          "10-19": "You sometimes feel effective at work, but may doubt your contributions in certain areas.",
          "20-30": "You generally feel confident about your abilities and contributions at work."
        },
        "overall": {
          "healthy": "Your results suggest a healthy relationship with your work with minimal burnout indicators.",
          "moderate": "Your results suggest moderate burnout. Consider ways to address the specific dimensions where you scored higher.",
          "severe": "Your results suggest significant burnout. It's important to address this with appropriate self-care, workplace adjustments, or professional support."
        }
      },
      disclaimer: "This assessment is for educational purposes only and is not a clinical diagnosis. If you're concerned about burnout, please consult with a healthcare professional."
    }
  ]
};

/**
 * Scores a psychological test based on the user's answers and returns both scores and interpretations
 * 
 * @param testId The ID of the test to score
 * @param answers Object mapping question IDs to answer values
 * @returns Object containing scores, interpretations, and test disclaimer
 */
/**
 * Fetch test data from the database
 */
async function fetchTestFromDatabase(testId: number): Promise<Test | null> {
  try {
    // Fetch the test
    const [testData] = await db.select().from(psychTests).where(eq(psychTests.id, testId));
    
    if (!testData) {
      return null;
    }
    
    // Fetch test questions
    const questions = await db.select().from(psychTestQuestions).where(eq(psychTestQuestions.testId, testId));
    
    // Get all question IDs to fetch options
    const questionIds = questions.map(q => q.id);
    
    // Fetch options for all questions
    const options = await db.select().from(psychTestOptions)
      .where(inArray(psychTestOptions.questionId, questionIds));
    
    // Fetch scales for this test
    const scales = await db.select().from(psychTestScales).where(eq(psychTestScales.testId, testId));
    
    // Fetch scale ranges
    const scaleIds = scales.map(s => s.id);
    const scaleRanges = await db.select().from(psychTestScaleRanges)
      .where(inArray(psychTestScaleRanges.scaleId, scaleIds));
    
    // Build the scoring key
    const scoring: ScoringKey = {};
    scales.forEach(scale => {
      // Find questions associated with this scale
      const scaleQuestions = questions.filter(q => {
        // Extract metadata for question type information
        const metadata = q.metadata as any || {};
        const dimension = metadata.dimension || '';
        
        // For Big Five, map dimension to scale name
        if (testId === 4) {
          const dimensionToScale: {[key: string]: string} = {
            'openness': 'Openness',
            'conscientiousness': 'Conscientiousness', 
            'extraversion': 'Extraversion',
            'agreeableness': 'Agreeableness',
            'neuroticism': 'Neuroticism'
          };
          return dimensionToScale[dimension] === scale.name;
        }
        
        // For MBTI, map dimension to scale name
        if (testId === 5) {
          // Extract the first letter of the dimension
          const dimensionFirstLetter = dimension?.split('-')[0];
          return scale.name.includes(dimensionFirstLetter || '');
        }
        
        return false;
      });
      
      // Add question IDs to scoring key
      scoring[scale.name.toLowerCase()] = scaleQuestions.map(q => q.id);
    });
    
    // Build the interpretation dictionary
    const interpretation: Interpretation = {};
    scales.forEach(scale => {
      const scaleName = scale.name.toLowerCase();
      const rangesForScale = scaleRanges.filter(r => r.scaleId === scale.id);
      
      // For range-based scales
      if (rangesForScale.length > 0) {
        interpretation[scaleName] = {};
        rangesForScale.forEach(range => {
          const rangeKey = `${range.rangeMin}-${range.rangeMax}`;
          (interpretation[scaleName] as InterpretationRange)[rangeKey] = range.interpretation;
        });
      }
      // For level-based scales (low, medium, high)
      else {
        interpretation[scaleName] = {
          'low': `You scored low on ${scale.name}.`,
          'medium': `You scored in the middle range for ${scale.name}.`,
          'high': `You scored high on ${scale.name}.`
        };
      }
    });
    
    // Map questions and options to expected format
    const formattedQuestions: TestQuestion[] = questions.map(q => {
      const metadata = q.metadata as any || {};
      
      const questionOptions = options.filter(o => o.questionId === q.id).map(o => ({
        id: o.id,
        text: o.optionText,
        value: o.optionValue
      }));
      
      return {
        id: q.id,
        text: q.questionText,
        dimension: metadata.dimension || undefined,
        trait: metadata.dimension?.toLowerCase() || undefined,
        reverse: metadata.reversed || false,
        options: questionOptions.length > 0 ? questionOptions : undefined
      };
    });
    
    // Map options to expected format
    const commonOptions = options.filter(o => o.questionId === null).map(o => ({
      id: o.id,
      text: o.optionText,
      value: o.optionValue
    }));
    
    return {
      id: testData.id,
      title: testData.title,
      description: testData.description || '',
      instructions: testData.instructions || '',
      questions: formattedQuestions,
      options: commonOptions,
      scoring: scoring,
      interpretation: interpretation,
      disclaimer: "This test provides general insights but is not a clinical assessment.",
      category: testData.category,
      psychologySchool: testData.psychologySchool || 'Mixed',
      timeToComplete: testData.timeToComplete || 10,
      difficulty: testData.difficulty || 'Medium',
      tags: testData.tags || []
    };
  } catch (error) {
    console.error('Error fetching test from database:', error);
    return null;
  }
}

export const scoreTest = async (testId: number, answers: Record<number, number | string>) => {
  console.log(`Scoring test with ID: ${testId}`);
  
  // Try to find the test in database first
  const dbTest = await fetchTestFromDatabase(testId);
  
  // Declare test variable in this scope
  let test;
  
  // If found in database, use that
  if (dbTest) {
    console.log(`Found test in database: ${dbTest.title}`);
    test = dbTest;
  } else {
    // Otherwise, try to find in predefined tests
    test = testDefinitions.tests.find(t => t.id === testId);
    
    if (!test) {
      console.error(`Test not found: ${testId}`);
      throw new Error(`Test with ID ${testId} not found`);
    }
    
    console.log(`Found test in predefined tests: ${test.title}`);
  }

  console.log(`Found test: ${test.title}`);
  
  // Initialize results object to store scores for each trait
  const results: Record<string, number | string> = {};
  const rawScores: Record<string, number[]> = {};

  // Process each trait in the scoring key
  for (const [trait, questionIds] of Object.entries(test.scoring)) {
    rawScores[trait] = [];
    
    // Process each question for this trait
    for (const questionId of questionIds) {
      const question = test.questions.find(q => q.id === questionId);
      
      if (!question) {
        console.warn(`Question not found: ${questionId}`);
        continue;
      }

      let answerValue = answers[questionId];
      
      // Skip questions that weren't answered
      if (answerValue === undefined) {
        console.warn(`Answer not provided for question ${questionId}`);
        continue;
      }

      // For string answers (e.g., MBTI), store directly
      if (typeof answerValue === 'string') {
        if (!results[trait]) {
          results[trait] = 0;
        }
        
        // Count occurrences of specific values for E-I, S-N, etc.
        if (trait === 'E-I' && answerValue === 'E') {
          results[trait] = (results[trait] as number) + 1;
        } else if (trait === 'S-N' && answerValue === 'N') {
          results[trait] = (results[trait] as number) + 1;
        } else if (trait === 'T-F' && answerValue === 'F') {
          results[trait] = (results[trait] as number) + 1;
        } else if (trait === 'J-P' && answerValue === 'P') {
          results[trait] = (results[trait] as number) + 1;
        }
        
        continue;
      }

      // Handle reversed scoring for numeric answers
      if (question.reverse) {
        // Find the max value in options to calculate the reversed score
        const maxValue = Math.max(...test.options.map(o => 
          typeof o.value === 'number' ? o.value : 0
        ));
        
        answerValue = maxValue - (answerValue as number);
      }

      // Add to raw scores for this trait
      rawScores[trait].push(answerValue as number);
    }

    // Calculate numeric results
    if (rawScores[trait].length > 0 && trait !== 'E-I' && trait !== 'S-N' && trait !== 'T-F' && trait !== 'J-P') {
      results[trait] = rawScores[trait].reduce((sum, value) => sum + value, 0);
    }
  }

  // Special handling for MBTI traits
  if (test.id === 1003) { // MBTI test
    const mbtiType = determineMBTIType(results);
    results.type = mbtiType;
  }

  // Generate interpretations based on scores
  return interpretResults(test, results);
};

/**
 * Determines the MBTI personality type from individual dimension scores
 */
const determineMBTIType = (results: Record<string, number | string>): string => {
  const eScore = results['E-I'] || 0;
  const nScore = results['S-N'] || 0;
  const fScore = results['T-F'] || 0;
  const pScore = results['J-P'] || 0;
  
  // If score is greater than half, choose the second letter, otherwise first
  const eOrI = (eScore as number) > 1 ? 'E' : 'I';
  const sOrN = (nScore as number) > 1 ? 'N' : 'S';
  const tOrF = (fScore as number) > 1 ? 'F' : 'T';
  const jOrP = (pScore as number) > 1 ? 'P' : 'J';
  
  return eOrI + sOrN + tOrF + jOrP;
};

/**
 * Generates interpretations for test results based on scores and test interpretation guidelines
 */
const interpretResults = (test: Test, scores: Record<string, number | string>) => {
  const interpretations: Record<string, string> = {};
  const normalizedScores: Record<string, number> = {};

  for (const [trait, interpretation] of Object.entries(test.interpretation)) {
    // For trait-based continuous scores (big five, RIASEC)
    if (trait !== 'type' && trait !== 'total' && typeof scores[trait] === 'number') {
      const score = scores[trait] as number;
      
      // Normalize score to 0-100 range for specific tests
      if (test.id === 1000) { // Big Five
        // Normalize based on max possible score (10 questions × max value 5 = 50)
        normalizedScores[trait] = Math.round((score / 50) * 100);
        
        // Interpret based on normalized score
        if (normalizedScores[trait] < 40) {
          interpretations[trait] = (interpretation as TraitInterpretation)['low'];
        } else if (normalizedScores[trait] < 70) {
          interpretations[trait] = (interpretation as TraitInterpretation)['medium'];
        } else {
          interpretations[trait] = (interpretation as TraitInterpretation)['high'];
        }
      } else if (test.id === 1004) { // RIASEC
        // Count the number of questions for this trait to properly normalize
        const maxPossibleScore = test.scoring[trait].length * 5; // Each question can have max value of 5
        
        // Use the actual max possible score for normalization
        normalizedScores[trait] = Math.round((score / maxPossibleScore) * 100);
        
        // Interpret based on normalized score
        if (normalizedScores[trait] < 40) {
          interpretations[trait] = (interpretation as TraitInterpretation)['low'];
        } else if (normalizedScores[trait] < 70) {
          interpretations[trait] = (interpretation as TraitInterpretation)['medium'];
        } else {
          interpretations[trait] = (interpretation as TraitInterpretation)['high'];
        }
      } else if (test.id === 1006) { // Burnout
        // Count the number of questions for this trait to properly normalize
        const maxPossibleScore = test.scoring[trait].length * 6; // Each question can have max value of 6
        
        // Use the actual max possible score for normalization
        normalizedScores[trait] = Math.round((score / maxPossibleScore) * 100);
        
        // Get the appropriate interpretation from ranges
        if (score <= 9) {
          interpretations[trait] = (interpretation as TraitInterpretation)['0-9'];
        } else if (score <= 19) {
          interpretations[trait] = (interpretation as TraitInterpretation)['10-19'];
        } else {
          interpretations[trait] = (interpretation as TraitInterpretation)['20-30'];
        }
      }
    } 
    // For total scores with range interpretations (PHQ-9, GAD-7, etc.)
    else if (trait === 'total' && typeof scores[trait] === 'number') {
      const score = scores[trait] as number;
      
      // Find the appropriate range for interpretation
      const rangeKeys = Object.keys(interpretation as InterpretationRange);
      
      for (const range of rangeKeys) {
        const [min, max] = range.split('-').map(Number);
        
        if (score >= min && score <= max) {
          interpretations[trait] = (interpretation as InterpretationRange)[range];
          break;
        }
      }
    }
    // For type-based results (MBTI)
    else if (trait === 'type' && typeof scores['type'] === 'string') {
      const typeCode = scores['type'] as string;
      interpretations[trait] = (interpretation as TypeInterpretation)[typeCode] || 
        'No interpretation available for this type.';
    }
  }

  return {
    scores: { ...scores, ...normalizedScores },
    interpretations,
    disclaimer: test.disclaimer
  };
};

/**
 * Get all available psychological tests
 */
export const getAllTests = async () => {
  try {
    // Get tests from database first
    const dbTests = await db.select().from(psychTests);
    
    // Start with database tests
    const allTests = dbTests.map(test => ({
      id: test.id,
      title: test.title,
      description: test.description,
      category: test.category,
      timeToComplete: test.timeToComplete || 10,
      difficulty: test.difficulty || 'Medium',
      tags: test.tags || []
    }));
    
    // Add predefined tests (these should generally not be needed in production)
    const predefinedTests = testDefinitions.tests.map(test => ({
      id: test.id,
      title: test.title,
      description: test.description,
      category: test.category || 'Psychology',
      timeToComplete: test.timeToComplete || 10,
      difficulty: test.difficulty || 'Medium',
      tags: test.tags || []
    }));
    
    // Combine both sources, preferring DB tests if there are ID conflicts
    const dbTestIds = new Set(dbTests.map(t => t.id));
    const filteredPredefinedTests = predefinedTests.filter(t => !dbTestIds.has(t.id));
    
    return [...allTests, ...filteredPredefinedTests];
  } catch (error) {
    console.error('Error fetching all tests:', error);
    
    // Fallback to predefined tests
    return testDefinitions.tests.map(test => ({
      id: test.id,
      title: test.title,
      description: test.description,
      category: test.category || 'Psychology',
      timeToComplete: test.timeToComplete || 10,
      difficulty: test.difficulty || 'Medium',
      tags: test.tags || []
    }));
  }
};

/**
 * Get a specific test by ID with all its details
 */
export const getTestById = async (testId: number) => {
  try {
    // Try to get the test from the database first
    const dbTest = await fetchTestFromDatabase(testId);
    
    if (dbTest) {
      return {
        id: dbTest.id,
        title: dbTest.title,
        description: dbTest.description,
        instructions: dbTest.instructions || '',
        category: dbTest.category || 'Psychology',
        psychologySchool: dbTest.psychologySchool || 'Mixed',
        timeToComplete: dbTest.timeToComplete || 10,
        difficulty: dbTest.difficulty || 'Medium',
        tags: dbTest.tags || [],
        citation: '',
        disclaimer: dbTest.disclaimer
      };
    }
    
    // If not in database, check predefined tests
    const test = testDefinitions.tests.find(t => t.id === testId);
    
    if (!test) {
      return null;
    }
    
    return {
      id: test.id,
      title: test.title,
      description: test.description,
      instructions: test.instructions,
      category: test.category || 'Psychology',
      psychologySchool: test.psychologySchool || 'Mixed',
      timeToComplete: test.timeToComplete || 10,
      difficulty: test.difficulty || 'Medium',
      tags: test.tags || [],
      citation: test.citation || '',
      disclaimer: test.disclaimer
    };
  } catch (error) {
    console.error('Error fetching test by ID:', error);
    
    // Fallback to predefined tests
    const test = testDefinitions.tests.find(t => t.id === testId);
    
    if (!test) {
      return null;
    }
    
    return {
      id: test.id,
      title: test.title,
      description: test.description,
      instructions: test.instructions,
      category: test.category || 'Psychology',
      psychologySchool: test.psychologySchool || 'Mixed',
      timeToComplete: test.timeToComplete || 10,
      difficulty: test.difficulty || 'Medium',
      tags: test.tags || [],
      citation: test.citation || '',
      disclaimer: test.disclaimer
    };
  }
};

/**
 * Get questions for a specific test
 */
export const getTestQuestions = async (testId: number) => {
  try {
    // Try to get questions from the database first
    const questions = await db.select().from(psychTestQuestions)
      .where(eq(psychTestQuestions.testId, testId));
      
    if (questions.length > 0) {
      // Format database questions to match the expected output
      return questions.map(q => {
        const metadata = q.metadata as any || {};
        
        return {
          id: q.id,
          text: q.questionText,
          testId: testId,
          type: q.questionType,
          required: q.required || true,
          position: q.questionOrder,
          dimension: metadata.dimension || 'general',
          part: metadata.part
        };
      });
    }
    
    // If not in database, check predefined tests
    const test = testDefinitions.tests.find(t => t.id === testId);
    
    if (!test) {
      return [];
    }
    
    return test.questions.map(q => ({
      id: q.id,
      text: q.text,
      testId: testId,
      type: q.options ? 'binary_choice' : 'multiple_choice',
      required: true,
      position: q.id,
      dimension: q.dimension || q.trait || 'general',
      part: q.part,
      options: q.options
    }));
  } catch (error) {
    console.error('Error fetching test questions:', error);
    
    // Fallback to predefined tests
    const test = testDefinitions.tests.find(t => t.id === testId);
    
    if (!test) {
      return [];
    }
    
    return test.questions.map(q => ({
      id: q.id,
      text: q.text,
      testId: testId,
      type: q.options ? 'binary_choice' : 'multiple_choice',
      required: true,
      position: q.id,
      dimension: q.dimension || q.trait || 'general',
      part: q.part,
      options: q.options
    }));
  }
};

/**
 * Get options for a specific test
 */
export const getTestOptions = async (testId: number) => {
  try {
    // First get all questions for this test
    const questions = await db.select().from(psychTestQuestions)
      .where(eq(psychTestQuestions.testId, testId));
      
    if (questions.length > 0) {
      // Get all question IDs
      const questionIds = questions.map(q => q.id);
      
      // Get options for these questions
      const options = await db.select().from(psychTestOptions)
        .where(inArray(psychTestOptions.questionId, questionIds));
      
      // Get non-specific options (global options for the test)
      const commonOptions = options
        .filter(o => o.questionId === null)
        .map(o => ({
          id: o.id,
          text: o.optionText,
          value: o.optionValue
        }));
        
      // Return common options if any exist
      if (commonOptions.length > 0) {
        return commonOptions;
      }
      
      // Otherwise, return all options grouped by question
      return options.map(o => ({
        id: o.id,
        text: o.optionText,
        value: o.optionValue,
        questionId: o.questionId
      }));
    }
    
    // If not in database, check predefined tests
    const test = testDefinitions.tests.find(t => t.id === testId);
    
    if (!test) {
      return [];
    }
    
    // Handle special case for tests with separate anxiety/avoidance scales
    if (test.optionsAvoidance) {
      return {
        default: test.options,
        avoidance: test.optionsAvoidance
      };
    }
    
    return test.options;
  } catch (error) {
    console.error('Error fetching test options:', error);
    
    // Fallback to predefined tests
    const test = testDefinitions.tests.find(t => t.id === testId);
    
    if (!test) {
      return [];
    }
    
    // Handle special case for tests with separate anxiety/avoidance scales
    if (test.optionsAvoidance) {
      return {
        default: test.options,
        avoidance: test.optionsAvoidance
      };
    }
    
    return test.options;
  }
};