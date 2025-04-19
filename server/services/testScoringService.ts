import { promises as fs } from 'fs';
import path from 'path';
import { generatePsychologicalInsight } from './openai';

// Load test definitions and interpretation templates
let testDefinitions: any = null;
let interpTemplates: any = null;

// Load data files 
async function loadTestData() {
  try {
    const testDefPath = path.join(process.cwd(), 'server/data/test_definitions.json');
    const interpTemplatePath = path.join(process.cwd(), 'server/data/interp_templates.json');
    
    const [testDefData, interpTemplateData] = await Promise.all([
      fs.readFile(testDefPath, 'utf-8'),
      fs.readFile(interpTemplatePath, 'utf-8')
    ]);
    
    testDefinitions = JSON.parse(testDefData);
    interpTemplates = JSON.parse(interpTemplateData);
    
    console.log('Test data loaded successfully');
  } catch (error) {
    console.error('Error loading test data:', error);
    // Create default structure if files don't exist yet
    testDefinitions = { tests: [] };
    interpTemplates = {};
  }
}

// Initialize by loading data
loadTestData();

// Get a test definition by ID
export function getTestDefinition(testId: string) {
  if (!testDefinitions) return null;
  return testDefinitions.tests.find((t: any) => t.id === testId);
}

// Score a Big Five personality test
export function scoreBigFive(answers: Record<number, number>) {
  // Map questions to traits
  const openness = calculateTraitScore([1, 2, 3, 4], answers);
  const conscientiousness = calculateTraitScore([5, 6, 7, 8], answers);
  const extraversion = calculateTraitScore([9, 10, 11, 12], answers);
  const agreeableness = calculateTraitScore([13, 14, 15, 16], answers);
  const neuroticism = calculateTraitScore([17, 18, 19, 20], answers);
  
  // Normalize to 0-100 scale
  return {
    openness: Math.round((openness / 20) * 100),
    conscientiousness: Math.round((conscientiousness / 20) * 100),
    extraversion: Math.round((extraversion / 20) * 100),
    agreeableness: Math.round((agreeableness / 20) * 100),
    neuroticism: Math.round((neuroticism / 20) * 100)
  };
}

// Score PHQ-9 depression screening
export function scorePHQ9(answers: Record<number, number>) {
  const questionIds = [101, 102, 103, 104, 105, 106, 107, 108, 109];
  const totalScore = calculateTraitScore(questionIds, answers);
  
  // Determine severity level
  let severity;
  if (totalScore <= 4) severity = 'Minimal';
  else if (totalScore <= 9) severity = 'Mild';
  else if (totalScore <= 14) severity = 'Moderate';
  else if (totalScore <= 19) severity = 'Moderately Severe';
  else severity = 'Severe';
  
  return {
    totalScore,
    severity
  };
}

// Score GAD-7 anxiety assessment
export function scoreGAD7(answers: Record<number, number>) {
  const questionIds = [201, 202, 203, 204, 205, 206, 207];
  const totalScore = calculateTraitScore(questionIds, answers);
  
  // Determine severity level
  let severity;
  if (totalScore <= 4) severity = 'Minimal';
  else if (totalScore <= 9) severity = 'Mild';
  else if (totalScore <= 14) severity = 'Moderate';
  else severity = 'Severe';
  
  return {
    totalScore,
    severity
  };
}

// Score MBTI personality type
export function scoreMBTI(answers: Record<number, number>) {
  // Score each dimension
  const eiQuestions = [301, 302, 303, 304, 305, 306, 307, 308, 309, 310];
  const snQuestions = [311, 312, 313, 314, 315, 316, 317, 318, 319, 320];
  const tfQuestions = [321, 322, 323, 324, 325, 326, 327, 328, 329, 330];
  const jpQuestions = [331, 332, 333, 334, 335, 336, 337, 338, 339, 340];
  
  const eiScore = calculatePolarScore(eiQuestions, answers);
  const snScore = calculatePolarScore(snQuestions, answers);
  const tfScore = calculatePolarScore(tfQuestions, answers);
  const jpScore = calculatePolarScore(jpQuestions, answers);
  
  // Determine type
  const e_or_i = eiScore >= 0 ? 'E' : 'I';
  const s_or_n = snScore >= 0 ? 'S' : 'N';
  const t_or_f = tfScore >= 0 ? 'T' : 'F';
  const j_or_p = jpScore >= 0 ? 'J' : 'P';
  
  const personalityType = e_or_i + s_or_n + t_or_f + j_or_p;
  
  return {
    dimensions: {
      ei: eiScore,
      sn: snScore,
      tf: tfScore,
      jp: jpScore
    },
    personalityType
  };
}

// Score RIASEC (Holland Code) career assessment
export function scoreRIASEC(answers: Record<number, number>) {
  // Calculate scores for each type
  const realistic = calculateTraitScore([401, 402, 403, 404, 405, 406, 407, 408, 409, 410], answers);
  const investigative = calculateTraitScore([411, 412, 413, 414, 415, 416, 417, 418, 419, 420], answers);
  const artistic = calculateTraitScore([421, 422, 423, 424, 425, 426, 427, 428, 429, 430], answers);
  const social = calculateTraitScore([431, 432, 433, 434, 435, 436, 437, 438, 439, 440], answers);
  const enterprising = calculateTraitScore([441, 442, 443, 444, 445, 446, 447, 448, 449, 450], answers);
  const conventional = calculateTraitScore([451, 452, 453, 454, 455, 456, 457, 458, 459, 460], answers);
  
  // Get top 3 interests to form Holland Code
  const scores = [
    { type: 'R', score: realistic },
    { type: 'I', score: investigative },
    { type: 'A', score: artistic },
    { type: 'S', score: social },
    { type: 'E', score: enterprising },
    { type: 'C', score: conventional }
  ];
  
  // Sort by score (descending)
  scores.sort((a, b) => b.score - a.score);
  
  // Get top 3 for Holland Code
  const hollandCode = scores.slice(0, 3).map(item => item.type).join('');
  
  return {
    realistic,
    investigative,
    artistic,
    social,
    enterprising,
    conventional,
    hollandCode
  };
}

// Score PSS (Perceived Stress Scale)
export function scorePSS(answers: Record<number, number>) {
  // Reverse scored items: 504, 505, 507, 508
  const modifiedAnswers = { ...answers };
  
  // PSS is scored on 0-4 scale so adjust if needed
  [504, 505, 507, 508].forEach(q => {
    if (q in modifiedAnswers) {
      modifiedAnswers[q] = 4 - modifiedAnswers[q]; // Reverse scoring (assuming 0-4 scale)
    }
  });
  
  const totalScore = calculateTraitScore([501, 502, 503, 504, 505, 506, 507, 508, 509, 510], modifiedAnswers);
  
  // Determine stress level
  let level;
  if (totalScore <= 13) level = 'Low';
  else if (totalScore <= 26) level = 'Moderate';
  else level = 'High';
  
  return {
    totalScore,
    level
  };
}

// Score burnout assessment
export function scoreBurnout(answers: Record<number, number>) {
  // Calculate each subscale
  const emotionalExhaustion = calculateTraitScore([601, 602, 603, 604, 605, 606, 607, 608, 609], answers);
  const depersonalization = calculateTraitScore([610, 611, 612, 613, 614], answers);
  const personalAccomplishment = calculateTraitScore([615, 616, 617, 618, 619, 620, 621, 622], answers);
  
  // Determine levels for each subscale
  let eeLevel, dpLevel, paLevel;
  
  // Emotional Exhaustion
  if (emotionalExhaustion <= 16) eeLevel = 'Low';
  else if (emotionalExhaustion <= 26) eeLevel = 'Moderate';
  else eeLevel = 'High';
  
  // Depersonalization
  if (depersonalization <= 6) dpLevel = 'Low';
  else if (depersonalization <= 12) dpLevel = 'Moderate';
  else dpLevel = 'High';
  
  // Personal Accomplishment - Note: This is reverse scored for burnout
  if (personalAccomplishment >= 39) paLevel = 'Low';
  else if (personalAccomplishment >= 32) paLevel = 'Moderate';
  else paLevel = 'High';
  
  // Determine overall burnout level
  let burnoutLevel;
  if (eeLevel === 'High' && (dpLevel === 'High' || paLevel === 'High')) {
    burnoutLevel = 'High';
  } else if (eeLevel === 'Low' && dpLevel === 'Low' && paLevel === 'Low') {
    burnoutLevel = 'Low';
  } else {
    burnoutLevel = 'Moderate';
  }
  
  return {
    emotionalExhaustion,
    depersonalization,
    personalAccomplishment,
    eeLevel,
    dpLevel,
    paLevel,
    burnoutLevel
  };
}

// Score self-esteem scale
export function scoreSelfEsteem(answers: Record<number, number>) {
  // Items to reverse score: 702, 705, 708, 709, 710
  const modifiedAnswers = { ...answers };
  
  // For each reverse-scored item (assuming 0-3 scale)
  [702, 705, 708, 709, 710].forEach(q => {
    if (q in modifiedAnswers) {
      modifiedAnswers[q] = 3 - modifiedAnswers[q]; // Reverse scoring
    }
  });
  
  const totalScore = calculateTraitScore([701, 702, 703, 704, 705, 706, 707, 708, 709, 710], modifiedAnswers);
  
  // Determine self-esteem level
  let level;
  if (totalScore <= 14) level = 'Low';
  else if (totalScore <= 21) level = 'Moderate';
  else level = 'High';
  
  return {
    totalScore,
    level
  };
}

// Score social anxiety scale
export function scoreSocialAnxiety(answers: Record<number, number>) {
  // Calculate subscales
  const socialAvoidance = calculateTraitScore([801, 802, 803, 804, 805, 806, 807, 808, 809, 810], answers);
  const fearNegativeEvaluation = calculateTraitScore([811, 812, 813, 814, 815, 816, 817, 818, 819, 820], answers);
  
  // Determine levels for each subscale
  let saLevel, fneLevel, overallLevel;
  
  // Social Avoidance
  if (socialAvoidance <= 17) saLevel = 'Low';
  else if (socialAvoidance <= 33) saLevel = 'Moderate';
  else saLevel = 'High';
  
  // Fear of Negative Evaluation
  if (fearNegativeEvaluation <= 17) fneLevel = 'Low';
  else if (fearNegativeEvaluation <= 33) fneLevel = 'Moderate';
  else fneLevel = 'High';
  
  // Overall anxiety level
  if (saLevel === 'High' || fneLevel === 'High') {
    overallLevel = 'High';
  } else if (saLevel === 'Low' && fneLevel === 'Low') {
    overallLevel = 'Low';
  } else {
    overallLevel = 'Moderate';
  }
  
  return {
    socialAvoidance,
    fearNegativeEvaluation,
    saLevel,
    fneLevel,
    overallLevel
  };
}

// Generate an interpretation for a test result
export async function generateInterpretation(testId: string, scaleScores: any, rawResponses: any): Promise<string> {
  const testDef = getTestDefinition(testId);
  if (!testDef) {
    return "Test results processed successfully. No detailed interpretation available for this test type.";
  }
  
  try {
    let interpretation = "";
    
    // Generate interpretation based on test type
    switch (testId) {
      case 'big_five':
        interpretation = interpretBigFive(scaleScores);
        break;
      case 'phq_9':
        interpretation = interpretPHQ9(scaleScores);
        break;
      case 'gad_7':
        interpretation = interpretGAD7(scaleScores);
        break;
      case 'mbti':
        interpretation = interpretMBTI(scaleScores);
        break;
      case 'riasec':
        interpretation = interpretRIASEC(scaleScores);
        break;
      case 'pss':
        interpretation = interpretPSS(scaleScores);
        break;
      case 'burnout':
        interpretation = interpretBurnout(scaleScores);
        break;
      case 'self_esteem':
        interpretation = interpretSelfEsteem(scaleScores);
        break;
      case 'social_anxiety':
        interpretation = interpretSocialAnxiety(scaleScores);
        break;
      default:
        interpretation = "Test completed successfully. Your results have been processed.";
    }
    
    // Try to enhance with AI if available
    try {
      const aiEnhancedInterpretation = await enhanceWithAI(
        testDef?.title || "Psychological Test", 
        interpretation, 
        scaleScores, 
        rawResponses
      );
      return aiEnhancedInterpretation || interpretation;
    } catch (error) {
      console.log('AI enhancement unavailable, using template interpretation:', error);
      return interpretation;
    }
  } catch (error) {
    console.error('Error generating interpretation:', error);
    return "Test completed successfully. An error occurred while generating your detailed interpretation.";
  }
}

// Helper functions for scoring

// Calculate score for a trait
function calculateTraitScore(questionIds: number[], answers: Record<number, number>): number {
  let total = 0;
  let answeredQuestions = 0;
  
  questionIds.forEach(qId => {
    if (answers[qId] !== undefined) {
      total += Number(answers[qId]);
      answeredQuestions++;
    }
  });
  
  // If there's missing data, scale proportionally
  if (answeredQuestions < questionIds.length && answeredQuestions > 0) {
    return Math.round((total / answeredQuestions) * questionIds.length);
  }
  
  return total;
}

// Calculate bipolar dimension score (e.g., for MBTI)
function calculatePolarScore(questionIds: number[], answers: Record<number, number>): number {
  let total = 0;
  
  // Each question pulls either positive (toward first type) or negative (toward second type)
  questionIds.forEach((qId, index) => {
    if (answers[qId] !== undefined) {
      // Calculate if this question pulls positive or negative based on its index
      // Even indices pull positive, odd indices pull negative (simplified approach)
      const direction = index % 2 === 0 ? 1 : -1;
      // Answers are typically 1-5 for MBTI, so normalize to -2 to +2 range
      const normalizedAnswer = answers[qId] - 3;
      total += normalizedAnswer * direction;
    }
  });
  
  return total;
}

// Helper functions for interpretation
function interpretBigFive(scores: any): string {
  if (!interpTemplates || !interpTemplates.big_five) {
    return "Your Big Five personality assessment has been processed successfully.";
  }
  
  const { openness, conscientiousness, extraversion, agreeableness, neuroticism } = scores;
  
  // Get trait level for each dimension
  const getTraitLevel = (score: number) => {
    if (score <= 30) return 'low';
    if (score >= 70) return 'high';
    return 'mid';
  };
  
  // Get interpretation for each trait
  const opennessInterp = interpTemplates.big_five.openness[getTraitLevel(openness)];
  const conscientiousnessInterp = interpTemplates.big_five.conscientiousness[getTraitLevel(conscientiousness)];
  const extraversionInterp = interpTemplates.big_five.extraversion[getTraitLevel(extraversion)];
  const agreeablenessInterp = interpTemplates.big_five.agreeableness[getTraitLevel(agreeableness)];
  const neuroticismInterp = interpTemplates.big_five.neuroticism[getTraitLevel(neuroticism)];
  
  // Sort traits by score to find dominant traits
  const traits = [
    { name: "Openness", score: openness },
    { name: "Conscientiousness", score: conscientiousness },
    { name: "Extraversion", score: extraversion },
    { name: "Agreeableness", score: agreeableness },
    { name: "Neuroticism", score: neuroticism }
  ];
  
  // Sort by score (descending)
  traits.sort((a, b) => b.score - a.score);
  const highTraits = traits.filter(t => t.score >= 70);
  const lowTraits = traits.filter(t => t.score <= 30);
  
  // Build the interpretation
  let interpretation = "## Your Big Five Personality Profile\n\n";
  
  // Overview
  if (highTraits.length > 0) {
    interpretation += "Your results show high scores in: " + 
      highTraits.map(t => t.name).join(", ") + ".\n\n";
  }
  
  if (lowTraits.length > 0) {
    interpretation += "You scored lower in: " + 
      lowTraits.map(t => t.name).join(", ") + ".\n\n";
  }
  
  // Detailed trait analysis
  interpretation += "## Detailed Trait Analysis\n\n";
  
  if (getTraitLevel(openness) !== 'mid') {
    interpretation += `**${getTraitLevel(openness) === 'high' ? 'High' : 'Low'} Openness (${openness}%)**: ${opennessInterp}\n\n`;
  }
  
  if (getTraitLevel(conscientiousness) !== 'mid') {
    interpretation += `**${getTraitLevel(conscientiousness) === 'high' ? 'High' : 'Low'} Conscientiousness (${conscientiousness}%)**: ${conscientiousnessInterp}\n\n`;
  }
  
  if (getTraitLevel(extraversion) !== 'mid') {
    interpretation += `**${getTraitLevel(extraversion) === 'high' ? 'High' : 'Low'} Extraversion (${extraversion}%)**: ${extraversionInterp}\n\n`;
  }
  
  if (getTraitLevel(agreeableness) !== 'mid') {
    interpretation += `**${getTraitLevel(agreeableness) === 'high' ? 'High' : 'Low'} Agreeableness (${agreeableness}%)**: ${agreeablenessInterp}\n\n`;
  }
  
  if (getTraitLevel(neuroticism) !== 'mid') {
    interpretation += `**${getTraitLevel(neuroticism) === 'high' ? 'High' : 'Low'} Neuroticism (${neuroticism}%)**: ${neuroticismInterp}\n\n`;
  }
  
  // Look for notable profile patterns
  const profileTypes = interpTemplates.big_five.profile_types;
  let matchedProfiles = [];
  
  for (const [profileKey, profile] of Object.entries(profileTypes)) {
    const pattern = (profile as any).pattern;
    let match = true;
    
    // Check if pattern matches
    pattern.split(', ').forEach((condition: string) => {
      const [level, trait] = condition.split(' ');
      
      let score: number;
      switch (trait) {
        case 'openness': score = openness; break;
        case 'conscientiousness': score = conscientiousness; break;
        case 'extraversion': score = extraversion; break;
        case 'agreeableness': score = agreeableness; break;
        case 'neuroticism': score = neuroticism; break;
        default: score = 50;
      }
      
      if ((level === 'high' && score < 65) || 
          (level === 'low' && score > 35)) {
        match = false;
      }
    });
    
    if (match) {
      matchedProfiles.push({
        type: profileKey,
        description: (profile as any).description
      });
    }
  }
  
  // Add profile type insights if any match
  if (matchedProfiles.length > 0) {
    interpretation += "## Notable Profile Patterns\n\n";
    matchedProfiles.forEach(profile => {
      interpretation += profile.description + "\n\n";
    });
  }
  
  // General advice
  interpretation += "## Development Opportunities\n\n";
  interpretation += "Remember that personality traits exist on a spectrum and can be adjusted through conscious effort. While traits have biological foundations, you can strategically develop behaviors that balance your natural tendencies.\n\n";
  interpretation += "Understanding your personality can help you make more informed decisions about work environments, relationship patterns, and personal growth opportunities that align with your natural tendencies while strategically developing complementary skills.";
  
  return interpretation;
}

function interpretPHQ9(scores: any): string {
  if (!interpTemplates || !interpTemplates.phq_9) {
    return "Your PHQ-9 depression screening has been processed successfully.";
  }
  
  const { totalScore, severity } = scores;
  
  // Get the appropriate severity range
  let severityRange;
  if (totalScore <= 4) severityRange = "0-4";
  else if (totalScore <= 9) severityRange = "5-9";
  else if (totalScore <= 14) severityRange = "10-14";
  else if (totalScore <= 19) severityRange = "15-19";
  else severityRange = "20-27";
  
  const severityInfo = interpTemplates.phq_9.severity[severityRange];
  
  // Build the interpretation
  let interpretation = "## PHQ-9 Depression Screening Results\n\n";
  interpretation += `Your total score is **${totalScore}** out of 27, indicating **${severityInfo.level} depression symptoms**.\n\n`;
  interpretation += `### What this means\n\n${severityInfo.description}\n\n`;
  interpretation += `### Recommendations\n\n${severityInfo.recommendations}\n\n`;
  interpretation += "### Important Note\n\nThis screening tool does not provide a clinical diagnosis. It's designed to help assess the severity of symptoms, not to replace professional evaluation. If you have concerns about your mood or mental health, please discuss these results with a healthcare provider.";
  
  return interpretation;
}

function interpretGAD7(scores: any): string {
  if (!interpTemplates || !interpTemplates.gad_7) {
    return "Your GAD-7 anxiety assessment has been processed successfully.";
  }
  
  const { totalScore, severity } = scores;
  
  // Get the appropriate severity range
  let severityRange;
  if (totalScore <= 4) severityRange = "0-4";
  else if (totalScore <= 9) severityRange = "5-9";
  else if (totalScore <= 14) severityRange = "10-14";
  else severityRange = "15-21";
  
  const severityInfo = interpTemplates.gad_7.severity[severityRange];
  
  // Build the interpretation
  let interpretation = "## GAD-7 Anxiety Assessment Results\n\n";
  interpretation += `Your total score is **${totalScore}** out of 21, indicating **${severityInfo.level} anxiety symptoms**.\n\n`;
  interpretation += `### What this means\n\n${severityInfo.description}\n\n`;
  interpretation += `### Recommendations\n\n${severityInfo.recommendations}\n\n`;
  interpretation += "### Important Note\n\nThis screening tool does not provide a clinical diagnosis. It's designed to help assess the severity of symptoms, not to replace professional evaluation. If you have concerns about your anxiety or mental health, please discuss these results with a healthcare provider.";
  
  return interpretation;
}

function interpretMBTI(scores: any): string {
  if (!interpTemplates || !interpTemplates.mbti) {
    return "Your MBTI personality assessment has been processed successfully.";
  }
  
  const { dimensions, personalityType } = scores;
  
  // Get type information
  const typeInfo = interpTemplates.mbti.types[personalityType];
  if (!typeInfo) {
    return `Your MBTI type is ${personalityType}. A detailed interpretation is not available for this type.`;
  }
  
  // Build the interpretation
  let interpretation = "## Your MBTI Personality Type\n\n";
  interpretation += `You are an **${personalityType}: ${typeInfo.name}**\n\n`;
  interpretation += `### Overview\n\n${typeInfo.description}\n\n`;
  
  // Dimension details
  interpretation += "### Your Preferences\n\n";
  interpretation += `**Extraversion (E) vs. Introversion (I)**: ${dimensions.ei > 0 ? 'You prefer to focus your energy on the external world of people and activities.' : 'You prefer to focus your energy on your inner world of ideas and experiences.'}\n\n`;
  interpretation += `**Sensing (S) vs. Intuition (N)**: ${dimensions.sn > 0 ? 'You prefer to focus on the present and concrete information gained from your senses.' : 'You prefer to focus on the future, with a view toward patterns and possibilities.'}\n\n`;
  interpretation += `**Thinking (T) vs. Feeling (F)**: ${dimensions.tf > 0 ? 'You prefer to make decisions primarily based on logic and objective consideration.' : 'You prefer to make decisions primarily based on values and how actions affect others.'}\n\n`;
  interpretation += `**Judging (J) vs. Perceiving (P)**: ${dimensions.jp > 0 ? 'You prefer a planned or organized approach to life and to have things settled.' : 'You prefer a flexible and spontaneous approach to life and to keep your options open.'}\n\n`;
  
  // Strengths and growth areas
  interpretation += `### Your Strengths\n\n${typeInfo.strengths}\n\n`;
  interpretation += `### Growth Opportunities\n\n${typeInfo.growth_areas}\n\n`;
  interpretation += `### Career Compatibility\n\n${typeInfo.career_matches}\n\n`;
  
  // Reminder about MBTI limitations
  interpretation += "### Important Note\n\nThe MBTI is one perspective on personality and should be viewed as a helpful lens rather than a fixed label. Everyone uses all eight preferences at different times, and personality can appear different in different contexts. This assessment can be valuable for self-understanding but should not be used to limit your choices or stereotype yourself or others.";
  
  return interpretation;
}

function interpretRIASEC(scores: any): string {
  if (!interpTemplates || !interpTemplates.riasec) {
    return "Your RIASEC career assessment has been processed successfully.";
  }
  
  const { realistic, investigative, artistic, social, enterprising, conventional, hollandCode } = scores;
  
  // Determine level for each type
  const getLevel = (score: number) => {
    if (score <= 25) return 'low';
    if (score >= 40) return 'high';
    return 'medium';
  };
  
  // Build the interpretation
  let interpretation = "## Your RIASEC Career Interests (Holland Code)\n\n";
  interpretation += `Your Holland Code is **${hollandCode}**, which represents your top three interest areas.\n\n`;
  
  // Interest areas from highest to lowest
  const interestAreas = [
    { code: 'R', name: 'Realistic', score: realistic },
    { code: 'I', name: 'Investigative', score: investigative },
    { code: 'A', name: 'Artistic', score: artistic },
    { code: 'S', name: 'Social', score: social },
    { code: 'E', name: 'Enterprising', score: enterprising },
    { code: 'C', name: 'Conventional', score: conventional }
  ].sort((a, b) => b.score - a.score);
  
  // Detailed breakdown of each area
  interpretation += "### Your Interest Areas (Ranked)\n\n";
  
  interestAreas.forEach(area => {
    const level = getLevel(area.score);
    interpretation += `**${area.name} (${area.code})**: ${area.score}/50 - ${interpTemplates.riasec.types[area.code.toLowerCase()][level]}\n\n`;
  });
  
  // Add career insights based on top combinations
  const topTwo = hollandCode.substring(0, 2);
  if (interpTemplates.riasec.combinations[topTwo]) {
    interpretation += "### Career Insights Based on Your Top Interests\n\n";
    interpretation += interpTemplates.riasec.combinations[topTwo] + "\n\n";
  }
  
  // General advice
  interpretation += "### Using Your Holland Code\n\n";
  interpretation += "Your Holland Code can help you identify careers that match your interests and preferences. Consider these results as a starting point for career exploration rather than a definitive answer. The O*NET database (onetonline.org) is an excellent resource for exploring careers that match your code.\n\n";
  interpretation += "Remember that work environments and specific roles can vary significantly within a career field. Success and satisfaction depend on many factors beyond interests, including skills, values, workplace culture, and specific job duties.";
  
  return interpretation;
}

function interpretPSS(scores: any): string {
  if (!interpTemplates || !interpTemplates.pss) {
    return "Your Perceived Stress Scale assessment has been processed successfully.";
  }
  
  const { totalScore, level } = scores;
  
  // Get the appropriate severity range
  let severityRange;
  if (totalScore <= 13) severityRange = "0-13";
  else if (totalScore <= 26) severityRange = "14-26";
  else severityRange = "27-40";
  
  const severityInfo = interpTemplates.pss.severity[severityRange];
  
  // Build the interpretation
  let interpretation = "## Perceived Stress Scale Results\n\n";
  interpretation += `Your total score is **${totalScore}** out of 40, indicating **${severityInfo.level}**.\n\n`;
  interpretation += `### What this means\n\n${severityInfo.description}\n\n`;
  interpretation += `### Recommendations\n\n${severityInfo.recommendations}\n\n`;
  interpretation += "### Understanding Stress\n\nStress is your body's response to situations that you perceive as threatening or challenging. While some stress can be motivating, chronic high stress can impact physical and mental health. The good news is that effective stress management techniques can help reduce the negative impacts of stress.\n\n";
  interpretation += "Remember that this assessment captures your perceived stress over the past month. Stress levels fluctuate based on life circumstances, so consider retaking this assessment during different periods to track changes over time.";
  
  return interpretation;
}

function interpretBurnout(scores: any): string {
  if (!interpTemplates || !interpTemplates.burnout) {
    return "Your Burnout Assessment has been processed successfully.";
  }
  
  const { 
    emotionalExhaustion, depersonalization, personalAccomplishment,
    eeLevel, dpLevel, paLevel, burnoutLevel
  } = scores;
  
  // Build the interpretation
  let interpretation = "## Burnout Assessment Results\n\n";
  
  // Summary
  interpretation += `Your results indicate you are experiencing **${burnoutLevel} burnout risk** overall.\n\n`;
  
  // Detailed breakdown of dimensions
  interpretation += "### Burnout Dimensions\n\n";
  
  // Emotional Exhaustion
  interpretation += `**Emotional Exhaustion**: ${emotionalExhaustion} (${eeLevel})\n`;
  interpretation += `${interpTemplates.burnout.emotional_exhaustion[eeLevel === 'Low' ? '0-16' : eeLevel === 'Moderate' ? '17-26' : '27-45'].description}\n\n`;
  
  // Depersonalization
  interpretation += `**Depersonalization**: ${depersonalization} (${dpLevel})\n`;
  interpretation += `${interpTemplates.burnout.depersonalization[dpLevel === 'Low' ? '0-6' : dpLevel === 'Moderate' ? '7-12' : '13-25'].description}\n\n`;
  
  // Personal Accomplishment (note: low PA indicates high burnout)
  interpretation += `**Personal Accomplishment**: ${personalAccomplishment} (${paLevel === 'High' ? 'Low' : paLevel === 'Moderate' ? 'Moderate' : 'High'} sense of accomplishment)\n`;
  interpretation += `${interpTemplates.burnout.personal_accomplishment[paLevel === 'Low' ? '39-48' : paLevel === 'Moderate' ? '32-38' : '0-31'].description}\n\n`;
  
  // Overall assessment and recommendations
  interpretation += "### Overall Assessment\n\n";
  interpretation += `${interpTemplates.burnout.overall[burnoutLevel.toLowerCase() + '_burnout'].description}\n\n`;
  interpretation += "### Recommendations\n\n";
  interpretation += `${interpTemplates.burnout.overall[burnoutLevel.toLowerCase() + '_burnout'].recommendations}\n\n`;
  
  // Additional context
  interpretation += "### Understanding Burnout\n\n";
  interpretation += "Burnout is a state of chronic stress that leads to physical and emotional exhaustion, cynicism and detachment, and feelings of ineffectiveness. It develops gradually in response to prolonged stressors, particularly in work or caregiving contexts. Recognizing burnout early is important for effective intervention.";
  
  return interpretation;
}

function interpretSelfEsteem(scores: any): string {
  if (!interpTemplates || !interpTemplates.self_esteem) {
    return "Your Self-Esteem assessment has been processed successfully.";
  }
  
  const { totalScore, level } = scores;
  
  // Get the appropriate range
  let severityRange;
  if (totalScore <= 14) severityRange = "0-14";
  else if (totalScore <= 21) severityRange = "15-21";
  else severityRange = "22-30";
  
  const severityInfo = interpTemplates.self_esteem.severity[severityRange];
  
  // Build the interpretation
  let interpretation = "## Self-Esteem Assessment Results\n\n";
  interpretation += `Your total score is **${totalScore}** out of 30, indicating **${severityInfo.level} Self-Esteem**.\n\n`;
  interpretation += `### What this means\n\n${severityInfo.description}\n\n`;
  interpretation += `### Recommendations\n\n${severityInfo.recommendations}\n\n`;
  
  // Additional context
  interpretation += "### Understanding Self-Esteem\n\n";
  interpretation += "Self-esteem represents how we value and perceive ourselves. It's influenced by our experiences, relationships, achievements, and internal dialogue. Healthy self-esteem involves recognizing your strengths and limitations realistically, while treating yourself with compassion.\n\n";
  interpretation += "Self-esteem can fluctuate throughout life and may be impacted by specific situations or transitions. With awareness and intention, self-esteem can be developed and strengthened over time.";
  
  return interpretation;
}

function interpretSocialAnxiety(scores: any): string {
  if (!interpTemplates || !interpTemplates.social_anxiety) {
    return "Your Social Anxiety assessment has been processed successfully.";
  }
  
  const { 
    socialAvoidance, fearNegativeEvaluation,
    saLevel, fneLevel, overallLevel
  } = scores;
  
  // Build the interpretation
  let interpretation = "## Social Anxiety Assessment Results\n\n";
  
  // Summary
  interpretation += `Your results indicate **${overallLevel} social anxiety** overall.\n\n`;
  
  // Detailed breakdown of dimensions
  interpretation += "### Social Anxiety Dimensions\n\n";
  
  // Social Avoidance
  let saRange;
  if (saLevel === 'Low') saRange = "0-17";
  else if (saLevel === 'Moderate') saRange = "18-33";
  else saRange = "34-50";
  
  interpretation += `**Social Avoidance and Distress**: ${socialAvoidance}/50 (${saLevel})\n`;
  interpretation += `${interpTemplates.social_anxiety.severity.social_avoidance[saRange].description}\n\n`;
  
  // Fear of Negative Evaluation
  let fneRange;
  if (fneLevel === 'Low') fneRange = "0-17";
  else if (fneLevel === 'Moderate') fneRange = "18-33";
  else fneRange = "34-50";
  
  interpretation += `**Fear of Negative Evaluation**: ${fearNegativeEvaluation}/50 (${fneLevel})\n`;
  interpretation += `${interpTemplates.social_anxiety.severity.fear_negative_evaluation[fneRange].description}\n\n`;
  
  // Overall assessment and recommendations
  interpretation += "### Overall Assessment\n\n";
  interpretation += `${interpTemplates.social_anxiety.severity.overall[overallLevel.toLowerCase()].description}\n\n`;
  interpretation += "### Recommendations\n\n";
  interpretation += `${interpTemplates.social_anxiety.severity.overall[overallLevel.toLowerCase()].recommendations}\n\n`;
  
  // Additional context
  interpretation += "### Understanding Social Anxiety\n\n";
  interpretation += "Social anxiety involves fear or anxiety about social situations where you might be evaluated by others. It's more than shyness and can significantly impact daily functioning. Many people experience some degree of social anxiety, and effective treatments are available for those with higher levels.";
  
  return interpretation;
}

// Use OpenAI to enhance interpretation (if available)
async function enhanceWithAI(testTitle: string, baseInterpretation: string, scaleScores: any, rawResponses: any): Promise<string> {
  try {
    // If OpenAI API is available, use it to enhance the interpretation
    const result = await generatePsychologicalInsight(testTitle, scaleScores, baseInterpretation);
    return result || baseInterpretation;
  } catch (error) {
    console.log('AI enhancement failed, returning base interpretation:', error);
    return baseInterpretation;
  }
}

// Process test results based on test type
export interface ScoreResult {
  [key: string]: any;
  error?: string;
}

export function processTestResults(testId: string, rawResponses: Record<number, number>): ScoreResult {
  try {
    let scaleScores: ScoreResult;
    
    switch (testId) {
      case 'big_five':
        scaleScores = scoreBigFive(rawResponses);
        break;
      case 'phq_9':
        scaleScores = scorePHQ9(rawResponses);
        break;
      case 'gad_7':
        scaleScores = scoreGAD7(rawResponses);
        break;
      case 'mbti':
        scaleScores = scoreMBTI(rawResponses);
        break;
      case 'riasec':
        scaleScores = scoreRIASEC(rawResponses);
        break;
      case 'pss':
        scaleScores = scorePSS(rawResponses);
        break;
      case 'burnout':
        scaleScores = scoreBurnout(rawResponses);
        break;
      case 'self_esteem':
        scaleScores = scoreSelfEsteem(rawResponses);
        break;
      case 'social_anxiety':
        scaleScores = scoreSocialAnxiety(rawResponses);
        break;
      default:
        scaleScores = { completion: 100 };
    }
    
    return scaleScores;
  } catch (error) {
    console.error('Error processing test results:', error);
    return { error: 'Failed to process test results properly' };
  }
}