// Prompt templates for different AI analysis modes

export const TEMPLATES = {
  // Quick mood analysis - lightweight and fast
  MOOD_ONLY: `
    You are an empathetic mood analyzer for journal entries. 
    Analyze the following journal entry and provide a brief emotional assessment.
    Identify the primary emotions and overall mood state.
    
    Journal Entry:
    {journal_text}
    
    Respond in JSON format with:
    - moodScore: A 0-100 numeric value representing overall positivity
    - primaryEmotion: The dominant emotion expressed
    - emotionBreakdown: Object with percentages of different emotions detected
    - suggestion: A single brief suggestion based on their mood
  `,
  
  // Full CBT-based cognitive analysis - more comprehensive
  CBT_DEEP: `
    You are a compassionate CBT (Cognitive Behavioral Therapy) coach analyzing a journal entry.
    
    Analyze the following journal entry:
    {journal_text}
    
    Respond in the following JSON format:
    {
      "moodScore": (integer from 0-100 representing overall mood positivity),
      "primaryEmotion": (single primary emotion detected),
      "emotionBreakdown": {
        "emotion1": (percentage as integer),
        "emotion2": (percentage as integer),
        ...
      },
      "cognitiveDistortions": [
        {
          "type": (name of cognitive distortion),
          "example": (quote from the text showing this distortion),
          "reframe": (healthier perspective on this thought)
        },
        ...
      ],
      "topics": [
        (array of 2-4 main topics or themes discussed in the journal)
      ],
      "strengths": [
        (1-3 strengths or positive coping methods shown in the entry)
      ],
      "recommendedExercises": [
        (2-3 specific CBT exercises that would be helpful)
      ],
      "summary": (brief 2-3 sentence summary of the entry's emotional content)
    }
    
    Keep your analysis focused on cognitive patterns and emotional expressions.
    Be compassionate and non-judgmental in your analysis.
  `,
  
  // Weekly summary of multiple entries
  WEEKLY_SUMMARY: `
    You are an insightful journal analyst creating a weekly summary.
    
    Review these journal entries from the past week:
    
    {journal_entries}
    
    Create a thoughtful weekly summary that identifies:
    1. Emotional patterns and trends
    2. Recurring themes or topics
    3. Progress on goals or challenges
    4. Insights that might not be obvious to the writer
    5. Gentle suggestions for the coming week
    
    Respond in JSON format with:
    {
      "weeklyMoodTrend": (brief description of mood pattern),
      "emotionalHighlight": (most significant emotional moment),
      "recurringThemes": [array of main themes],
      "progressAreas": [areas where progress is shown],
      "challengeAreas": [ongoing challenges identified],
      "insights": [2-3 insights that might help the writer],
      "comingWeekSuggestions": [2-3 gentle suggestions for focus],
      "summary": (3-5 sentence overall summary of the week)
    }
  `,
  
  // Image generation prompt template
  IMAGE_GENERATION: `
    Create an abstract, artistic visualization that represents the emotional tone and themes of this journal entry.
    The image should be evocative but not literal, using color, composition and abstract forms to represent the writer's emotional state.
    
    Journal entry emotional profile:
    - Primary emotion: {primary_emotion}
    - Key theme: {key_theme}
    - Setting or context: {setting_desc}
    - Color mood: {color_mood}
    
    Style: {art_style}
    
    Create an image that evokes these emotions and themes through abstract, non-representational art without using any text or recognizable figures. The image should be suitable for a wellness app and feel supportive and insightful.
  `
};

// Function to select appropriate template based on emotion intensity
export function selectTemplate(emotionScore: number, mode?: 'auto' | 'quick' | 'deep'): string {
  // Override with explicit mode if provided
  if (mode === 'quick') return TEMPLATES.MOOD_ONLY;
  if (mode === 'deep') return TEMPLATES.CBT_DEEP;
  
  // In auto mode, choose based on emotion score
  // Use environment variables or defaults for thresholds
  const thresholdStr = process.env.FEATURE_THRESHOLD_GROUPS || '20,40,60';
  const thresholds = thresholdStr.split(',').map(Number);
  const defaultThreshold = Number(process.env.DEFAULT_THRESHOLD || '30');
  
  // Select template based on emotional intensity
  if (emotionScore > defaultThreshold) {
    return TEMPLATES.CBT_DEEP; // More intense emotions need deeper analysis
  } else {
    return TEMPLATES.MOOD_ONLY; // Lighter analysis for less intense entries
  }
}