import { db } from "../db";
import { 
  journals,
  journalAnalyses,
  journalImages,
  weeklySummaries
} from "../../shared/schema";
import { analyzeJournalEntry, generateJournalImage, generateWeeklySummary } from "./openai";
import { and, eq, gte, lte, desc } from "drizzle-orm";
import { startOfWeek, endOfWeek, subDays, format } from "date-fns";

/**
 * Analyze a journal entry and save the analysis to the database
 * 
 * @param journalId - The ID of the journal entry to analyze
 * @param userId - The ID of the user who owns the journal
 * @param mode - Analysis mode: 'auto', 'quick', or 'deep'
 * @returns The analysis result
 */
export const analyzeAndSaveJournal = async (
  journalId: number,
  userId: number,
  mode: 'auto' | 'quick' | 'deep' = 'auto'
) => {
  try {
    // Get the journal entry
    const [journal] = await db
      .select()
      .from(journals)
      .where(and(eq(journals.id, journalId), eq(journals.userId, userId)));
    
    if (!journal) {
      return {
        success: false,
        message: "Journal entry not found or you don't have permission to access it."
      };
    }

    // Check if analysis already exists
    const existingAnalyses = await db
      .select()
      .from(journalAnalyses)
      .where(and(
        eq(journalAnalyses.journalId, journalId),
        eq(journalAnalyses.analysisType, mode === 'auto' ? 'standard' : mode)
      ));
    
    if (existingAnalyses.length > 0) {
      return {
        success: true,
        result: existingAnalyses[0].analysisData,
        existing: true,
        id: existingAnalyses[0].id
      };
    }

    // Analyze the journal entry
    const analysis = await analyzeJournalEntry(journal.content, mode);
    
    if (!analysis.success) {
      return analysis;
    }

    // Prepare the data for database storage
    // Ensure it's valid JSON by stringifying and parsing if needed
    const analysisDataToStore = typeof analysis.result === 'string' 
      ? JSON.parse(analysis.result) 
      : analysis.result;
    
    // Save the analysis to the database
    const [savedAnalysis] = await db
      .insert(journalAnalyses)
      .values({
        journalId,
        userId,
        analysisType: mode === 'auto' ? (analysis.mode || 'standard') : mode,
        analysisData: analysisDataToStore,
        createdAt: new Date()
      })
      .returning();

    return {
      success: true,
      result: analysis.result,
      id: savedAnalysis.id
    };
  } catch (error: any) {
    console.error("Error in analyzeAndSaveJournal:", error);
    return {
      success: false,
      error: error.message || "Unknown error",
      message: "Failed to analyze and save journal. Please try again later."
    };
  }
};

/**
 * Get all analyses for a journal entry
 * 
 * @param journalId - The ID of the journal entry
 * @param userId - The ID of the user who owns the journal
 * @returns Array of analyses for the journal
 */
export const getJournalAnalyses = async (journalId: number, userId: number) => {
  try {
    // Check if the journal belongs to the user
    const [journal] = await db
      .select()
      .from(journals)
      .where(and(eq(journals.id, journalId), eq(journals.userId, userId)));
    
    if (!journal) {
      return {
        success: false,
        message: "Journal entry not found or you don't have permission to access it."
      };
    }

    // Get all analyses for the journal
    const analyses = await db
      .select()
      .from(journalAnalyses)
      .where(eq(journalAnalyses.journalId, journalId))
      .orderBy(journalAnalyses.createdAt);

    return {
      success: true,
      analyses: analyses.map(analysis => ({
        id: analysis.id,
        type: analysis.analysisType,
        data: analysis.analysisData,
        createdAt: analysis.createdAt
      }))
    };
  } catch (error: any) {
    console.error("Error in getJournalAnalyses:", error);
    return {
      success: false,
      error: error.message || "Unknown error",
      message: "Failed to get journal analyses. Please try again later."
    };
  }
};

/**
 * Generate an image for a journal entry and save it to the database
 * 
 * @param journalId - The ID of the journal entry
 * @param userId - The ID of the user who owns the journal
 * @param style - The art style for the image
 * @returns The generated image URL
 */
export const generateAndSaveJournalImage = async (
  journalId: number,
  userId: number,
  style: string = 'abstract watercolor'
) => {
  try {
    // Get the journal entry
    const [journal] = await db
      .select()
      .from(journals)
      .where(and(eq(journals.id, journalId), eq(journals.userId, userId)));
    
    if (!journal) {
      return {
        success: false,
        message: "Journal entry not found or you don't have permission to access it."
      };
    }

    // Generate the image
    const imageResult = await generateJournalImage(journal.content, style);
    
    if (!imageResult.success) {
      return imageResult;
    }

    // Save the image to the database
    const [savedImage] = await db
      .insert(journalImages)
      .values({
        journalId,
        userId,
        imageUrl: imageResult.url || '',
        imageStyle: style,
        imagePrompt: imageResult.prompt || '',
        createdAt: new Date()
      })
      .returning();

    return {
      success: true,
      imageUrl: imageResult.url,
      imageId: savedImage.id
    };
  } catch (error: any) {
    console.error("Error in generateAndSaveJournalImage:", error);
    return {
      success: false,
      error: error.message || "Unknown error",
      message: "Failed to generate and save journal image. Please try again later."
    };
  }
};

/**
 * Get all images for a journal entry
 * 
 * @param journalId - The ID of the journal entry
 * @param userId - The ID of the user who owns the journal
 * @returns Array of images for the journal
 */
export const getJournalImages = async (journalId: number, userId: number) => {
  try {
    // Check if the journal belongs to the user
    const [journal] = await db
      .select()
      .from(journals)
      .where(and(eq(journals.id, journalId), eq(journals.userId, userId)));
    
    if (!journal) {
      return {
        success: false,
        message: "Journal entry not found or you don't have permission to access it."
      };
    }

    // Get all images for the journal
    const images = await db
      .select()
      .from(journalImages)
      .where(eq(journalImages.journalId, journalId))
      .orderBy(journalImages.createdAt);

    return {
      success: true,
      images: images.map(image => ({
        id: image.id,
        url: image.imageUrl,
        style: image.imageStyle,
        createdAt: image.createdAt
      }))
    };
  } catch (error: any) {
    console.error("Error in getJournalImages:", error);
    return {
      success: false,
      error: error.message || "Unknown error",
      message: "Failed to get journal images. Please try again later."
    };
  }
};

/**
 * Generate a weekly summary of journal entries
 * 
 * @param userId - The ID of the user
 * @param weekStartDate - The start date of the week (optional)
 * @returns The weekly summary
 */
export const generateAndSaveWeeklySummary = async (
  userId: number,
  weekStartDate?: Date
) => {
  try {
    // Determine the week range
    const startDate = weekStartDate 
      ? startOfWeek(weekStartDate) 
      : startOfWeek(subDays(new Date(), 7));
    const endDate = endOfWeek(startDate);
    
    // Format dates for display
    const formattedStart = format(startDate, 'yyyy-MM-dd');
    const formattedEnd = format(endDate, 'yyyy-MM-dd');

    // Check if a summary already exists for this week
    const existingSummaries = await db
      .select()
      .from(weeklySummaries)
      .where(and(
        eq(weeklySummaries.userId, userId),
        eq(weeklySummaries.weekStart, formattedStart)
      ));
    
    if (existingSummaries.length > 0) {
      return {
        success: true,
        result: existingSummaries[0].summaryData,
        existing: true,
        id: existingSummaries[0].id,
        weekRange: {
          start: formattedStart,
          end: existingSummaries[0].weekEnd || formattedEnd
        },
        entryCount: existingSummaries[0].entryCount || 0
      };
    }

    // Get all journal entries for the week
    const journalEntries = await db
      .select()
      .from(journals)
      .where(and(
        eq(journals.userId, userId),
        gte(journals.createdAt, startDate),
        lte(journals.createdAt, endDate)
      ))
      .orderBy(journals.createdAt);
    
    if (journalEntries.length === 0) {
      return {
        success: false,
        message: "No journal entries found for the selected week."
      };
    }

    // Format journal entries for the summary
    const formattedEntries = journalEntries.map(entry => ({
      date: format(entry.createdAt || new Date(), 'yyyy-MM-dd'),
      text: entry.content
    }));

    // Generate the weekly summary
    const summaryResult = await generateWeeklySummary(formattedEntries);
    
    if (!summaryResult.success) {
      return summaryResult;
    }

    // Make sure the summary data is properly formatted as JSON
    const summaryDataToStore = typeof summaryResult.result === 'string'
      ? JSON.parse(summaryResult.result)
      : summaryResult.result;

    // Save the summary to the database
    const [savedSummary] = await db
      .insert(weeklySummaries)
      .values({
        userId,
        weekStart: formattedStart,
        weekEnd: formattedEnd,
        summaryData: summaryDataToStore,
        entryCount: journalEntries.length,
        createdAt: new Date()
      })
      .returning();

    return {
      success: true,
      result: summaryResult.result,
      id: savedSummary.id,
      weekRange: {
        start: formattedStart,
        end: formattedEnd
      },
      entryCount: journalEntries.length
    };
  } catch (error: any) {
    console.error("Error in generateAndSaveWeeklySummary:", error);
    return {
      success: false,
      error: error.message || "Unknown error",
      message: "Failed to generate and save weekly summary. Please try again later."
    };
  }
};

/**
 * Get all weekly summaries for a user
 * 
 * @param userId - The ID of the user
 * @param limit - Optional limit on number of results
 * @returns Array of weekly summaries
 */
export const getWeeklySummaries = async (userId: number, limit?: number) => {
  try {
    // Get weekly summaries for the user
    let summaryQuery = db
      .select()
      .from(weeklySummaries)
      .where(eq(weeklySummaries.userId, userId))
      .orderBy(weeklySummaries.weekStart);
    
    // Convert to array and reverse for newest first
    const summaries = await summaryQuery;
    const orderedSummaries = [...summaries].reverse();
    
    // Apply limit if provided
    const limitedSummaries = limit && limit > 0 
      ? orderedSummaries.slice(0, limit) 
      : orderedSummaries;

    return {
      success: true,
      summaries: limitedSummaries.map(summary => ({
        id: summary.id,
        weekStart: summary.weekStart,
        weekEnd: summary.weekEnd,
        data: summary.summaryData,
        entryCount: summary.entryCount,
        createdAt: summary.createdAt
      }))
    };
  } catch (error: any) {
    console.error("Error in getWeeklySummaries:", error);
    return {
      success: false,
      error: error.message || "Unknown error",
      message: "Failed to get weekly summaries. Please try again later."
    };
  }
};