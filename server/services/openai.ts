import OpenAI from "openai";

// Initialize OpenAI with API key from environment variables
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// The newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const MODEL = "gpt-4o";

/**
 * Enrich psychological test results with AI insights
 * 
 * @param testName The name of the psychological test
 * @param testResults The raw and interpreted results of the test
 * @returns Enhanced interpretation with additional insights
 */
export const enrichTestResults = async (testName: string, testResults: any) => {
  try {
    // Check if API key is available
    if (!process.env.OPENAI_API_KEY) {
      console.warn("OpenAI API key not available. Skipping results enrichment.");
      return {
        enriched: false,
        message: "AI enrichment unavailable. Please check API configuration."
      };
    }

    // Prepare scores and interpretations
    const scoreEntries = Object.entries(testResults.scores)
      .filter(([key]) => key !== 'type') // Filter out special keys
      .map(([trait, score]) => `${trait}: ${score}`)
      .join("\n");
    
    const interpretationEntries = Object.entries(testResults.interpretations)
      .map(([trait, text]) => `${trait}: ${text}`)
      .join("\n");

    // Create a prompt for the AI to generate insights
    const prompt = `You are a professional psychologist with expertise in psychological assessments. Based on the following ${testName} test results, provide a personalized, insightful, and supportive interpretation.

Test: ${testName}

Scores:
${scoreEntries}

Interpretations:
${interpretationEntries}

Guidelines:
- Provide deeper insights that go beyond the standard interpretations
- Suggest 2-3 practical strategies the user could implement based on these results
- Keep a warm, professional tone while remaining scientifically accurate
- Be supportive and non-judgmental
- Focus on areas for personal growth rather than deficits
- Maintain a length of about 400-600 words
- Always remind that this is for educational purposes only and not a clinical diagnosis

Response Format: Structured paragraphs with an introduction, detailed analysis, practical suggestions, and conclusion.`;

    // Call OpenAI API to generate enriched interpretation
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user" as const, content: prompt }],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const enrichedText = response.choices[0].message.content;

    return {
      enriched: true,
      aiInsights: enrichedText,
      disclaimer: "These AI-generated insights are for educational purposes only and not a substitute for professional psychological advice or diagnosis."
    };
  } catch (error: any) {
    console.error("Error enriching test results with OpenAI:", error);
    return {
      enriched: false,
      error: error.message || "Unknown error",
      message: "Failed to generate AI insights. Please try again later."
    };
  }
};

/**
 * Generate a therapeutic chat response based on user input and test results
 */
export const generateTherapeuticResponse = async (
  userMessage: string, 
  testResults?: any,
  chatHistory?: Array<{role: string, content: string}>
) => {
  try {
    // Check if API key is available
    if (!process.env.OPENAI_API_KEY) {
      return {
        success: false,
        message: "AI chat unavailable. Please check API configuration."
      };
    }

    let systemPrompt = `You are a supportive AI assistant with knowledge of psychology concepts. You help users understand psychological concepts and provide general emotional support. 

Important guidelines:
- You do NOT diagnose, treat, or provide medical/clinical advice.
- You are NOT a substitute for professional therapy or counseling.
- Always encourage seeking professional help for serious concerns.
- Maintain a warm, empathetic tone.
- Provide evidence-based information when discussing psychological concepts.
- Focus on general wellbeing strategies and self-reflection.
- For serious mental health concerns (self-harm, suicide, abuse), emphasize the importance of reaching out to emergency services or crisis hotlines.

Begin each response with a thoughtful acknowledgment of the user's message.`;

    // If test results are provided, add them to the system prompt
    if (testResults) {
      // Prepare scores and interpretations from the test results
      const testName = testResults.testName || "psychological assessment";
      const scores = testResults.scores 
        ? Object.entries(testResults.scores)
            .map(([trait, score]) => `${trait}: ${score}`)
            .join(", ")
        : "No specific scores available";
        
      const interpretations = testResults.interpretations
        ? Object.entries(testResults.interpretations)
            .map(([trait, text]) => `${trait}: ${text}`)
            .join("\n")
        : "No specific interpretations available";

      systemPrompt += `\n\nThe user has completed the ${testName}. Here are their results:\n
Scores: ${scores}\n
Interpretations:\n${interpretations}\n
You may reference these results if relevant to the user's questions, but don't focus exclusively on them unless asked specifically about them.`;
    }

    // Prepare messages including chat history if available
    const messages = [
      { role: "system" as const, content: systemPrompt }
    ];

    // Add chat history if provided
    if (chatHistory && chatHistory.length > 0) {
      messages.push(...chatHistory.map(msg => ({
        role: msg.role as "system" | "user" | "assistant",
        content: msg.content
      })));
    }

    // Add the current user message
    messages.push({ role: "user" as const, content: userMessage });

    // Call OpenAI API to generate response
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: messages,
      temperature: 0.7,
      max_tokens: 800,
    });

    return {
      success: true,
      response: response.choices[0].message.content,
      disclaimer: "This AI response is for informational and educational purposes only and not a substitute for professional psychological or medical advice."
    };
  } catch (error: any) {
    console.error("Error generating therapeutic response:", error);
    return {
      success: false,
      error: error.message || "Unknown error",
      message: "Failed to generate a response. Please try again later."
    };
  }
};