import OpenAI from 'openai';

// Initialize the OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // uses the OPENAI_API_KEY environment variable
});

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// For generating psychological insights from test results
export async function generatePsychologicalInsight(testTitle: string, testData: any, interpretationSummary: string) {
  try {
    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are a professional psychological consultant with expertise in analyzing psychological test results. Provide detailed, personalized insights based on the test data provided. Include strengths, areas for growth, and actionable recommendations. Format your response with markdown headings and bullet points for readability.'
        },
        {
          role: 'user',
          content: `Please analyze these test results from the "${testTitle}" psychological assessment. The test's original interpretation summary is: 
          
          ${interpretationSummary}
          
          The raw test data is: ${JSON.stringify(testData)}
          
          Please provide deeper insights into what these results indicate about the person's psychological profile, including character traits, potential strengths and challenges, and personal development recommendations.`
        }
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Error generating psychological insights:', error);
    
    // Enhance error message with more specific information
    if (error.code === 'insufficient_quota') {
      throw new Error(`OpenAI API Error (insufficient_quota): ${error.message}`);
    } else if (error.code === 'invalid_api_key') {
      throw new Error(`OpenAI API Error (invalid_api_key): ${error.message}`);
    } else if (error.message && error.message.includes('rate limit')) {
      throw new Error(`OpenAI API Error (rate_limit): ${error.message}`);
    }
    
    throw error;
  }
}

// For the AI chat feature
export async function chatWithAI(messages: ChatMessage[], testResults?: any) {
  try {
    // Create a copy of the messages to modify
    const chatMessages = [...messages];

    // If test results are provided, add them to system prompt
    if (testResults) {
      // Find the system message index or create one if it doesn't exist
      const systemMessageIndex = chatMessages.findIndex(msg => msg.role === 'system');
      
      const testContext = `The user has taken a psychological test with the following results: ${JSON.stringify(testResults, null, 2)}`;
      
      if (systemMessageIndex >= 0) {
        // Append to existing system message
        chatMessages[systemMessageIndex].content += `\n\n${testContext}`;
      } else {
        // Create new system message at the beginning
        chatMessages.unshift({
          role: 'system',
          content: `You are a professional psychological consultant with expertise in mental health, psychology, and personal development. ${testContext}`
        });
      }
    } else if (!chatMessages.some(msg => msg.role === 'system')) {
      // Add a default system message if none exists
      chatMessages.unshift({
        role: 'system',
        content: 'You are a professional psychological consultant with expertise in mental health, psychology, and personal development. Provide thoughtful, evidence-based responses to questions about psychology, mental wellbeing, and personal growth.'
      });
    }

    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: chatMessages as any,
      temperature: 0.7,
      max_tokens: 1000,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Error chatting with AI:', error);
    
    // Enhance error message with more specific information
    if (error.code === 'insufficient_quota') {
      throw new Error(`OpenAI API Error (insufficient_quota): ${error.message}`);
    } else if (error.code === 'invalid_api_key') {
      throw new Error(`OpenAI API Error (invalid_api_key): ${error.message}`);
    } else if (error.message && error.message.includes('rate limit')) {
      throw new Error(`OpenAI API Error (rate_limit): ${error.message}`);
    }
    
    throw error;
  }
}