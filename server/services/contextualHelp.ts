import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const MODEL = "gpt-4o";
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Prevent abuse with rate limiting
const rateLimitMap = new Map<string, number>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10;

export interface ContextualHelpRequest {
  context: string;
  additionalInfo?: string;
}

const contextPrompts: Record<string, string> = {
  'journaling': 'As a psychology expert, provide a brief tip about journaling effectively for mental health. Focus on how the user can get more out of their journaling practice.',
  'resources': 'Provide a brief tip about how to effectively study and retain information from psychology resources. Focus on learning strategies.',
  'articles': 'Provide a concise tip about how to critically analyze psychology articles. Focus on evaluating reliability and scientific merit.',
  'psychology-tests': 'Offer a brief tip about approaching psychological tests, focusing on honest self-assessment and interpreting results appropriately.',
  'qa': 'Provide a quick tip for asking effective psychology-related questions that will get good answers. Focus on clarity and specificity.',
  'chat': 'Offer a brief suggestion about how to get the most useful insights from AI psychology discussions. Focus on specific questions rather than general ones.',
  'test-results': 'Provide a concise tip about interpreting psychological test results in a balanced way. Focus on seeing results as descriptive rather than defining.',
  'profile': 'Offer a brief recommendation about maintaining privacy while engaging in a psychology-focused community platform.',
  'default': 'Provide a helpful tip related to mental health and psychology learning in general, focusing on evidence-based practices.'
};

// Check rate limit for a user
function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const userRequests = rateLimitMap.get(userId) || 0;
  
  // Remove old entries
  rateLimitMap.forEach((timestamp, id) => {
    if (now - timestamp > RATE_LIMIT_WINDOW) {
      rateLimitMap.delete(id);
    }
  });
  
  // Check if user is rate limited
  if (userRequests >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }
  
  // Update rate limit
  rateLimitMap.set(userId, userRequests + 1);
  return true;
}

export async function getContextualHelp(userId: string, request: ContextualHelpRequest) {
  try {
    // Check rate limit
    if (!checkRateLimit(userId)) {
      return {
        success: false,
        error: "Rate limit exceeded. Please try again in a minute."
      };
    }
    
    // Get the appropriate prompt based on context
    const contextKey = request.context.toLowerCase();
    const basePrompt = contextPrompts[contextKey] || contextPrompts.default;
    
    // Add additional info if provided
    const additionalContext = request.additionalInfo 
      ? `\nAdditional context about the user's current activity: ${request.additionalInfo}` 
      : "";
    
    // Create the complete prompt
    const fullPrompt = `${basePrompt}${additionalContext}
    
    Keep your response brief (2-3 sentences maximum), conversational, and focused on being immediately helpful.
    Avoid generic advice like "take your time" or "be honest."
    Instead, provide specific, actionable guidance that a user could apply right away.`;
    
    // Call OpenAI
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: "You are a helpful psychology expert providing brief, contextual tips to users on a psychology platform. Your advice should be evidence-based, ethical, and immediately applicable."
        },
        {
          role: "user",
          content: fullPrompt
        }
      ],
      max_tokens: 150,
      temperature: 0.7
    });
    
    const recommendation = response.choices[0].message.content?.trim();
    
    return {
      success: true,
      recommendation
    };
    
  } catch (error) {
    console.error("Error generating contextual help:", error);
    return {
      success: false,
      error: "Failed to generate help recommendation. Please try again later."
    };
  }
}