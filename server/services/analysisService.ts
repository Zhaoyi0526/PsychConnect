import { db } from "../db";
import { journals, journalAnalyses, journalImages, weeklySummaries } from "@shared/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import { analyzeJournalEntry, generateWeeklySummary, generateJournalImage } from "./openai";
import { startOfWeek, endOfWeek, format, subDays } from "date-fns";

/**
 * Analyze a journal entry and store the results
 */
export async function analyzeJournal(journalId: number, mode: 'auto' | 'quick' | 'deep' = 'auto') {
  try {
    // Get the journal entry
    const [journal] = await db.select().from(journals).where(eq(journals.id, journalId));
    
    if (!journal) {
      throw new Error(`Journal with ID ${journalId} not found`);
    }
    
    // Analyze the journal text
    const analysis = await analyzeJournalEntry(journal.content, mode);
    
    if (!analysis.success) {
      throw new Error(analysis.message || "Analysis failed");
    }
    
    // Store the analysis result
    const [savedAnalysis] = await db.insert(journalAnalyses).values({
      journalId: journal.id,
      messages: analysis.messages,
      result: analysis.result
    }).returning();
    
    return {
      success: true,
      analysis: {
        ...savedAnalysis,
        mode: analysis.mode,
        emotionScore: analysis.emotionScore
      }
    };
  } catch (error: any) {
    console.error("Error analyzing journal:", error);
    return {
      success: false,
      error: error.message || "An unknown error occurred"
    };
  }
}

/**
 * Get all analyses for a journal entry
 */
export async function getJournalAnalyses(journalId: number) {
  try {
    const analyses = await db.select().from(journalAnalyses).where(eq(journalAnalyses.journalId, journalId));
    
    return {
      success: true,
      analyses
    };
  } catch (error: any) {
    console.error("Error fetching journal analyses:", error);
    return {
      success: false,
      error: error.message || "An unknown error occurred"
    };
  }
}

/**
 * Generate an image for a journal entry and store the result
 */
export async function generateEntryImage(journalId: number, style: string) {
  try {
    // Get the journal entry
    const [journal] = await db.select().from(journals).where(eq(journals.id, journalId));
    
    if (!journal) {
      throw new Error(`Journal with ID ${journalId} not found`);
    }
    
    // Generate the image
    const imageResult = await generateJournalImage(journal.content, style);
    
    if (!imageResult.success) {
      throw new Error(imageResult.message || "Image generation failed");
    }
    
    // Store the image
    const [savedImage] = await db.insert(journalImages).values({
      journalId: journal.id,
      url: imageResult.url,
      style
    }).returning();
    
    return {
      success: true,
      image: savedImage,
      details: {
        elements: imageResult.elements,
        prompt: imageResult.prompt
      }
    };
  } catch (error: any) {
    console.error("Error generating journal image:", error);
    return {
      success: false,
      error: error.message || "An unknown error occurred"
    };
  }
}

/**
 * Get all images for a journal entry
 */
export async function getJournalImages(journalId: number) {
  try {
    const images = await db.select().from(journalImages).where(eq(journalImages.journalId, journalId));
    
    return {
      success: true,
      images
    };
  } catch (error: any) {
    console.error("Error fetching journal images:", error);
    return {
      success: false,
      error: error.message || "An unknown error occurred"
    };
  }
}

/**
 * Generate a weekly summary for a user
 */
export async function createWeeklySummary(userId: number) {
  try {
    // Get the date range for the past week
    const today = new Date();
    const weekStart = startOfWeek(today);
    const weekEnd = endOfWeek(today);
    
    // Get all journal entries for the user in the past week
    const userJournals = await db.select().from(journals).where(
      and(
        eq(journals.userId, userId),
        gte(journals.createdAt, weekStart),
        lte(journals.createdAt, weekEnd)
      )
    );
    
    if (userJournals.length === 0) {
      return {
        success: false,
        message: "No journal entries found for the past week"
      };
    }
    
    // Format the journal entries for the summary
    const formattedEntries = userJournals.map(journal => ({
      date: format(new Date(journal.createdAt || ''), 'yyyy-MM-dd'),
      text: journal.content
    }));
    
    // Generate the summary
    const summaryResult = await generateWeeklySummary(formattedEntries);
    
    if (!summaryResult.success) {
      throw new Error(summaryResult.message || "Summary generation failed");
    }
    
    // Store the summary
    const [savedSummary] = await db.insert(weeklySummaries).values({
      userId,
      weekStart: weekStart,
      summary: JSON.stringify(summaryResult.result)
    }).returning();
    
    return {
      success: true,
      summary: savedSummary,
      details: summaryResult
    };
  } catch (error: any) {
    console.error("Error generating weekly summary:", error);
    return {
      success: false,
      error: error.message || "An unknown error occurred"
    };
  }
}

/**
 * Get weekly summaries for a user
 */
export async function getWeeklySummaries(userId: number, limit: number = 4) {
  try {
    const summaries = await db.select()
      .from(weeklySummaries)
      .where(eq(weeklySummaries.userId, userId))
      .orderBy(weeklySummaries.weekStart)
      .limit(limit);
    
    // Parse the summary JSON
    const parsedSummaries = summaries.map(summary => ({
      ...summary,
      summary: JSON.parse(summary.summary)
    }));
    
    return {
      success: true,
      summaries: parsedSummaries
    };
  } catch (error: any) {
    console.error("Error fetching weekly summaries:", error);
    return {
      success: false,
      error: error.message || "An unknown error occurred"
    };
  }
}

/**
 * Get mood trends for a user over a time period
 */
export async function getMoodTrends(userId: number, days: number = 30) {
  try {
    // Get journals from the past X days
    const startDate = subDays(new Date(), days);
    
    const userJournals = await db.select({
      id: journals.id,
      createdAt: journals.createdAt,
    })
    .from(journals)
    .where(
      and(
        eq(journals.userId, userId),
        gte(journals.createdAt, startDate)
      )
    )
    .orderBy(journals.createdAt);
    
    // Get the analyses for these journals
    const journalIds = userJournals.map(j => j.id);
    if (journalIds.length === 0) {
      return {
        success: true,
        trends: [],
        message: "No journal entries found in the specified time period"
      };
    }
    
    // Get all analyses for these journals
    const analyses = await db.select({
      journalId: journalAnalyses.journalId,
      result: journalAnalyses.result,
      createdAt: journalAnalyses.createdAt
    })
    .from(journalAnalyses)
    .where(journalAnalyses.journalId.in(journalIds));
    
    // Match journals with their analyses and extract mood scores
    const journalMap = new Map(userJournals.map(j => [j.id, j]));
    const trends = analyses.map(analysis => {
      const journal = journalMap.get(analysis.journalId);
      const result = typeof analysis.result === 'string' 
        ? JSON.parse(analysis.result) 
        : analysis.result;
      
      return {
        date: journal?.createdAt ? format(new Date(journal.createdAt), 'yyyy-MM-dd') : '',
        moodScore: result.moodScore || 50,
        primaryEmotion: result.primaryEmotion || 'neutral'
      };
    }).filter(t => t.date); // Filter out entries without valid dates
    
    return {
      success: true,
      trends: trends,
      journalCount: userJournals.length,
      analysisCount: analyses.length
    };
  } catch (error: any) {
    console.error("Error fetching mood trends:", error);
    return {
      success: false,
      error: error.message || "An unknown error occurred"
    };
  }
}