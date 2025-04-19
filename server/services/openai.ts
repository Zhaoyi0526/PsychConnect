import OpenAI from 'openai';

// Initialize the OpenAI API client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Message interface for chat history
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// For generating psychological insights from test results
export async function generatePsychologicalInsight(testTitle: string, testData: any, interpretationSummary: string): Promise<string> {
  try {
    // Using gpt-3.5-turbo for cost efficiency (switched from gpt-4o due to quota issues)
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a licensed clinical psychologist with 10+ years of experience specializing in analyzing psychological test results. You have extensive training in anxiety, stress, burnout, and personality assessments. Provide thoughtful, evidence-based insights that are supportive and non-judgmental. Your analysis should be comprehensive but avoid firm diagnoses. Include strengths, areas for growth, and actionable recommendations based on established psychological techniques. Format your response with markdown headings and bullet points for readability, and use a calm, supportive tone throughout.'
        },
        {
          role: 'user',
          content: `Please analyze these test results from the "${testTitle}" psychological assessment. The test's original interpretation summary is: 
          
          ${interpretationSummary}
          
          The raw test data is: ${JSON.stringify(testData)}
          
          Please provide deeper insights into what these results indicate about the person's psychological profile. Your analysis should include:
          
          1. A compassionate overview of the results using reflective listening techniques
          2. Character traits and personality patterns that emerge from this data
          3. Potential strengths the person could leverage for personal growth
          4. Challenges they may face based on these results (without diagnosing)
          5. Specific, actionable recommendations using evidence-based approaches (like CBT, mindfulness techniques, etc.)
          6. Supportive language that empowers the person to explore these insights further
          
          Use a warm, professional tone throughout your response as if you're speaking directly to the individual in a therapy session.`
        }
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    return response.choices[0].message.content || "";
  } catch (error: any) {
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
export async function chatWithAI(messages: ChatMessage[], testResults?: any): Promise<string> {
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
        // Create new system message at the beginning with enhanced AI persona
        chatMessages.unshift({
          role: 'system',
          content: `You are a licensed clinical psychologist with 10+ years of experience. You specialize in anxiety, stress, burnout, and personality assessments. You are calm, supportive, non-judgmental, and you always use reflective listening and open-ended questions. You never diagnose; instead, you help the user explore their thoughts using established psychological techniques.

You have the following test results from the user to reference in your conversation: ${testContext}`
        });
      }
    } else if (!chatMessages.some(msg => msg.role === 'system')) {
      // Add a default system message with enhanced clinical psychologist persona
      chatMessages.unshift({
        role: 'system',
        content: 'You are a licensed clinical psychologist with 10+ years of experience. You specialize in anxiety, stress, burnout, and personality assessments. You are calm, supportive, non-judgmental, and you always use reflective listening and open-ended questions. You never diagnose; instead, you help the user explore their thoughts using established psychological techniques. Provide thoughtful responses based on evidence-based psychological practices.'
      });
    }

    // Using gpt-3.5-turbo for cost efficiency (switched from gpt-4o due to quota issues)
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: chatMessages as any,
      temperature: 0.7,
      max_tokens: 1000,
    });

    return response.choices[0].message.content || "";
  } catch (error: any) {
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