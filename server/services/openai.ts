import OpenAI from "openai";
import { 
  JOURNAL_ANALYSIS_PROMPT, 
  JOURNAL_QUICK_ANALYSIS_PROMPT, 
  JOURNAL_DEEP_ANALYSIS_PROMPT, 
  JOURNAL_IMAGE_PROMPT, 
  WEEKLY_SUMMARY_PROMPT 
} from "./prompts";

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

/**
 * Analyze a journal entry and generate psychological insights
 * 
 * @param journalText - The journal entry text to analyze
 * @param mode - Analysis mode: 'auto' (default), 'quick', or 'deep'
 * @returns JSON object with psychological insights
 */
export const analyzeJournalEntry = async (
  journalText: string,
  mode: 'auto' | 'quick' | 'deep' = 'auto'
) => {
  try {
    // Check if API key is available
    if (!process.env.OPENAI_API_KEY) {
      console.warn("OpenAI API key not available. Skipping journal analysis.");
      return {
        success: false,
        message: "AI analysis unavailable. Please check API configuration."
      };
    }

    // Pre-scan for emotion intensity to determine template (for 'auto' mode)
    let emotionScore = 0;
    if (mode === 'auto') {
      // Quick emotion intensity check
      const preScanResponse = await openai.chat.completions.create({
        model: MODEL,
        messages: [
          { 
            role: "system", 
            content: "You are an emotion detection system. Evaluate the emotional intensity of this journal entry on a scale of 0-100, where 0 is completely neutral and 100 is extremely intense emotion. Return only a number." 
          },
          { role: "user", content: journalText }
        ],
        temperature: 0.3,
        max_tokens: 10,
      });
      
      // Parse the emotion score
      const scoreText = preScanResponse.choices[0].message.content?.trim() || "0";
      emotionScore = parseInt(scoreText.replace(/\D/g, "")) || 0;
    }

    // Select appropriate template based on mode or emotion score
    let promptTemplate: string;
    if (mode === 'quick') {
      promptTemplate = JOURNAL_QUICK_ANALYSIS_PROMPT;
    } else if (mode === 'deep') {
      promptTemplate = JOURNAL_DEEP_ANALYSIS_PROMPT;
    } else {
      // For 'auto' mode, select based on emotion score
      promptTemplate = emotionScore > Number(process.env.DEFAULT_THRESHOLD || 30) 
        ? JOURNAL_DEEP_ANALYSIS_PROMPT 
        : JOURNAL_QUICK_ANALYSIS_PROMPT;
    }
    
    // Add journal text to prompt
    const prompt = promptTemplate + `\n\nJournal Entry: ${journalText}`;

    // Call OpenAI API for analysis
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: "You are a psychology journal analysis system. Analyze the journal entry and respond with JSON only." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 1000,
    });

    const analysisText = response.choices[0].message.content;
    
    // Parse the JSON response
    let result;
    try {
      result = JSON.parse(analysisText || "{}");
    } catch (e) {
      console.error("Error parsing OpenAI response:", e);
      return {
        success: false,
        error: "Failed to parse analysis results",
        message: "There was an error processing your journal entry. Please try again."
      };
    }

    return {
      success: true,
      result,
      mode: mode === 'auto' ? (emotionScore > Number(process.env.DEFAULT_THRESHOLD || 30) ? 'deep' : 'quick') : mode,
      emotionScore,
      messages: [
        { role: "system", content: "You are a psychology journal analysis system." },
        { role: "user", content: prompt },
        { role: "assistant", content: analysisText || "" }
      ]
    };
  } catch (error: any) {
    console.error("Error analyzing journal entry:", error);
    return {
      success: false,
      error: error.message || "Unknown error",
      message: "Failed to analyze journal entry. Please try again later."
    };
  }
};

/**
 * Generate a weekly summary from multiple journal entries
 * 
 * @param journalEntries - Array of journal entries from the past week
 * @returns Summary insights as JSON
 */
export const generateWeeklySummary = async (journalEntries: Array<{date: string, text: string}>) => {
  try {
    // Check if API key is available
    if (!process.env.OPENAI_API_KEY) {
      console.warn("OpenAI API key not available. Skipping weekly summary.");
      return {
        success: false,
        message: "AI summary unavailable. Please check API configuration."
      };
    }

    // Format the journal entries for the prompt
    const formattedEntries = journalEntries.map(entry => 
      `Date: ${entry.date}\n${entry.text}\n---\n`
    ).join("\n");

    // Add journal entries to the prompt
    const prompt = `${WEEKLY_SUMMARY_PROMPT}\n\nJournal Entries:\n${formattedEntries}`;

    // Call OpenAI API for summary
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: "You are a psychology journal analysis system creating weekly summaries. Respond with JSON only." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 1000,
    });

    const summaryText = response.choices[0].message.content;
    
    // Parse the JSON response
    let result;
    try {
      result = JSON.parse(summaryText || "{}");
    } catch (e) {
      console.error("Error parsing OpenAI weekly summary response:", e);
      return {
        success: false,
        error: "Failed to parse summary results",
        message: "There was an error generating your weekly summary. Please try again."
      };
    }

    return {
      success: true,
      result,
      entryCount: journalEntries.length,
      dateRange: {
        start: journalEntries[0]?.date,
        end: journalEntries[journalEntries.length - 1]?.date
      }
    };
  } catch (error: any) {
    console.error("Error generating weekly summary:", error);
    return {
      success: false,
      error: error.message || "Unknown error",
      message: "Failed to generate weekly summary. Please try again later."
    };
  }
};

/**
 * Generate an image based on journal content
 * 
 * @param journalText - The journal text to visualize
 * @param style - Desired art style
 * @returns URL to the generated image
 */
export const generateJournalImage = async (journalText: string, style: string = 'abstract watercolor') => {
  try {
    // Check if API key is available
    if (!process.env.OPENAI_API_KEY) {
      console.warn("OpenAI API key not available. Skipping image generation.");
      return {
        success: false,
        message: "AI image generation unavailable. Please check API configuration."
      };
    }

    // Extract key elements from journal text
    const extractionResponse = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { 
          role: "system", 
          content: "Extract the emotional essence from this journal entry. Respond in JSON format with: primary_emotion (1-2 words), key_theme (1-3 words), setting_desc (brief location/context), color_mood (color palette that fits the mood)." 
        },
        { role: "user", content: journalText }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 150,
    });
    
    // Parse the extraction response
    let extraction;
    try {
      extraction = JSON.parse(extractionResponse.choices[0].message.content || "{}");
    } catch (e) {
      console.error("Error parsing extraction response:", e);
      extraction = {
        primary_emotion: "contemplative",
        key_theme: "reflection",
        setting_desc: "inner landscape",
        color_mood: "cool blues and purples"
      };
    }

    // Create the image generation prompt
    const imagePrompt = JOURNAL_IMAGE_PROMPT
      .replace('{style}', style)
      .replace('{text}', `This journal entry expresses feelings of ${extraction.primary_emotion || "reflection"} 
      about ${extraction.key_theme || "personal experiences"}. 
      The setting is ${extraction.setting_desc || "an inner landscape"}.
      Use a color palette of ${extraction.color_mood || "gentle pastels"}.`);

    // Generate image using DALL-E
    const imageResponse = await openai.images.generate({
      model: "dall-e-3",
      prompt: imagePrompt,
      n: 1,
      size: "1024x1024",
      quality: "standard",
    });

    return {
      success: true,
      url: imageResponse.data[0].url,
      style,
      prompt: imagePrompt,
      elements: extraction
    };
  } catch (error: any) {
    console.error("Error generating journal image:", error);
    return {
      success: false,
      error: error.message || "Unknown error",
      message: "Failed to generate image. Please try again later."
    };
  }
};