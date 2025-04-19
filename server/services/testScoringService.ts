import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Recreate __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

interface TestDefinitionsJson {
  tests: Test[];
}

// Load test definitions from JSON
const testDefinitionsPath = path.join(__dirname, '../data/test_definitions.json');
let testDefinitions: TestDefinitionsJson;

try {
  const jsonData = fs.readFileSync(testDefinitionsPath, 'utf8');
  testDefinitions = JSON.parse(jsonData);
  console.log('Test definitions loaded successfully');
} catch (error) {
  console.error('Error loading test definitions:', error);
  testDefinitions = { tests: [] };
}

/**
 * Scores a test based on the answers provided and the test's scoring schema
 */
export const scoreTest = (testId: number, answers: Record<number, number | string>) => {
  const test = testDefinitions.tests.find(t => t.id === testId);
  
  if (!test) {
    throw new Error(`Test not found: ${testId}`);
  }

  console.log(`Scoring test: ${test.title}`);
  console.log('Answers received:', answers);

  const results: Record<string, number> = {};
  const rawScores: Record<string, number[]> = {};

  // Process each trait in the scoring key
  for (const [trait, questionIds] of Object.entries(test.scoring)) {
    rawScores[trait] = [];
    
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

      // For String answers (e.g., MBTI), store directly
      if (typeof answerValue === 'string') {
        if (!results[trait]) {
          results[trait] = 0;
        }
        
        // Count occurrences of specific values for E-I, S-N, etc.
        if (trait === 'E-I' && answerValue === 'E') {
          results[trait]++;
        } else if (trait === 'S-N' && answerValue === 'N') {
          results[trait]++;
        } else if (trait === 'T-F' && answerValue === 'F') {
          results[trait]++;
        } else if (trait === 'J-P' && answerValue === 'P') {
          results[trait]++;
        }
        
        continue;
      }

      // Handle reversed scoring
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

  return interpretResults(test, results);
};

/**
 * Determine the MBTI type based on scores
 */
const determineMBTIType = (results: Record<string, number>): string => {
  const eScore = results['E-I'] || 0;
  const nScore = results['S-N'] || 0;
  const fScore = results['T-F'] || 0;
  const pScore = results['J-P'] || 0;
  
  // If score is greater than half, choose the second letter, otherwise first
  const eOrI = eScore > 1 ? 'E' : 'I';
  const sOrN = nScore > 1 ? 'N' : 'S';
  const tOrF = fScore > 1 ? 'F' : 'T';
  const jOrP = pScore > 1 ? 'P' : 'J';
  
  return eOrI + sOrN + tOrF + jOrP;
};

/**
 * Provides interpretations for test results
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
        // Normalize based on max possible score (3 questions × max value 5 = 15)
        normalizedScores[trait] = Math.round((score / 15) * 100);
        
        // Interpret based on normalized score
        if (normalizedScores[trait] < 40) {
          interpretations[trait] = (interpretation as TraitInterpretation)['low'];
        } else if (normalizedScores[trait] < 70) {
          interpretations[trait] = (interpretation as TraitInterpretation)['medium'];
        } else {
          interpretations[trait] = (interpretation as TraitInterpretation)['high'];
        }
      } else if (test.id === 1006) { // Burnout
        // Normalize based on max possible score (5 questions × max value 6 = 30)
        normalizedScores[trait] = Math.round((score / 30) * 100);
        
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
 * Get all test definitions
 */
export const getAllTests = () => {
  return testDefinitions.tests.map(test => ({
    id: test.id,
    title: test.title,
    description: test.description,
    category: test.category,
    timeToComplete: test.timeToComplete,
    difficulty: test.difficulty,
    tags: test.tags
  }));
};

/**
 * Get a specific test by ID
 */
export const getTestById = (testId: number) => {
  const test = testDefinitions.tests.find(t => t.id === testId);
  if (!test) {
    return null;
  }
  
  return {
    id: test.id,
    title: test.title,
    description: test.description,
    instructions: test.instructions,
    category: test.category,
    psychologySchool: test.psychologySchool,
    timeToComplete: test.timeToComplete,
    difficulty: test.difficulty,
    tags: test.tags,
    citation: test.citation,
    disclaimer: test.disclaimer
  };
};

/**
 * Get questions for a specific test
 */
export const getTestQuestions = (testId: number) => {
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
};

/**
 * Get options for a specific test
 */
export const getTestOptions = (testId: number) => {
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
};