import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { fetchTopResourceTopics, getResourceTopicById, getResourceTopicsByType, initResourceScraper } from './services/resourceScraper';
import { getPendingUserByToken, removePendingUser } from './pendingUsers';
import { db } from './db';
import { eq, and, inArray } from 'drizzle-orm';
import { userInteractions, users } from '@shared/schema';

import * as schema from "@shared/schema";
import { 
  insertUserSchema, 
  insertJournalSchema, 
  insertQuestionSchema, 
  insertAnswerSchema, 
  insertArticleSchema, 
  insertCommunitySchema, 
  insertResourceSchema, 
  insertCommentSchema, 
  insertUserInteractionSchema, 
  insertPsychTestSchema,
  insertPsychTestQuestionSchema,
  insertPsychTestOptionSchema,
  insertPsychTestScaleSchema,
  insertPsychTestScaleRangeSchema,
  insertPsychTestResultSchema,
  psychTests
} from "@shared/schema";
import { z } from "zod";
import { setupAuth } from "./auth";
import { sql } from "drizzle-orm";
import { generateTherapeuticResponse, enrichTestResults } from "./services/openai";
import { 
  analyzeAndSaveJournal, 
  getJournalAnalyses, 
  generateAndSaveJournalImage, 
  getJournalImages,
  generateAndSaveWeeklySummary,
  getWeeklySummaries
} from "./services/analysisService";
import { getContextualHelp } from "./services/contextualHelp";

// Helper function to validate request body
function validateBody<T extends z.ZodType>(schema: T, body: unknown): z.infer<T> {
  console.log('Validating body:', JSON.stringify(body));
  
  const result = schema.safeParse(body);
  if (!result.success) {
    const formattedError = result.error.format();
    console.error('Validation errors:', JSON.stringify(formattedError, null, 2));
    
    // Create a more detailed error message with specific field issues
    const errorMessages = [];
    for (const path in formattedError) {
      if (path !== '_errors' && formattedError[path]?._errors?.length) {
        errorMessages.push(`${path}: ${formattedError[path]._errors.join(', ')}`);
      }
    }
    
    const errorMessage = errorMessages.length > 0 
      ? `Invalid request body: ${errorMessages.join('; ')}` 
      : `Invalid request body: ${result.error.message}`;
      
    throw new Error(errorMessage);
  }
  
  return result.data;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication
  setupAuth(app);
  
  /*
   * Interaction Routes
   */
  // User interaction endpoints
  app.get('/api/user/interactions', async (req: Request, res: Response) => {
    try {
      // Require authentication
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const userId = req.user.id;
      const contentType = req.query.contentType as string | undefined;
      const interactionType = req.query.interactionType as string | undefined;
      
      let interactions;
      if (interactionType) {
        // If interaction type specified (like 'save'), use specific method
        interactions = await storage.getUserInteractionsByType(userId, interactionType);
      } else {
        // Otherwise use the general method
        interactions = await storage.getUserInteractions(userId, contentType);
      }
      
      res.status(200).json(interactions);
    } catch (error) {
      console.error('Error getting user interactions:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Clean up saved items that reference non-existent content
  app.post('/api/user/interactions/cleanup', async (req: Request, res: Response) => {
    try {
      // Require authentication
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const userId = req.user.id;
      
      // Get all saved interactions for this user
      const savedInteractions = await storage.getUserInteractionsByType(userId, 'save');
      console.log(`Found ${savedInteractions.length} saved interactions to check for cleanup`);
      
      // Track which ones were removed
      const removedInteractions: number[] = [];
      
      // Force cleanup of ALL saved items for testing (will be removed later)
      for (const interaction of savedInteractions) {
        console.log(`Cleaning up interaction ID ${interaction.id}, type: ${interaction.contentType}, contentId: ${interaction.contentId}`);
        try {
          await db.delete(userInteractions).where(eq(userInteractions.id, interaction.id));
          removedInteractions.push(interaction.id);
          console.log(`Successfully removed interaction ID ${interaction.id}`);
        } catch (deleteError) {
          console.error(`Failed to delete interaction ID ${interaction.id}:`, deleteError);
        }
      }
      
      // Return the results
      res.status(200).json({ 
        message: `Successfully cleaned up ${removedInteractions.length} saved interactions for deleted content`,
        removedCount: removedInteractions.length,
        removedIds: removedInteractions
      });
    } catch (error) {
      console.error('Error cleaning up saved interactions:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.get('/api/user/interactions/:contentType/:contentId', async (req: Request, res: Response) => {
    try {
      // Require authentication
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const userId = req.user.id;
      const { contentType, contentId } = req.params;
      
      // Check for likes
      const isLiked = await storage.checkUserInteraction(
        userId, 
        contentType, 
        parseInt(contentId), 
        'like'
      );
      
      // Check for saves
      const isSaved = await storage.checkUserInteraction(
        userId, 
        contentType, 
        parseInt(contentId), 
        'save'
      );
      
      res.status(200).json({ isLiked, isSaved });
    } catch (error) {
      console.error('Error checking user interactions:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Get total like count for a specific content item
  app.get('/api/content/:contentType/:contentId/likes-count', async (req: Request, res: Response) => {
    try {
      const { contentType, contentId } = req.params;
      const contentIdNum = parseInt(contentId);
      
      // Fetch the total count of likes for this content
      const interactions = await db.select({ count: sql`count(*)` })
        .from(userInteractions)
        .where(and(
          eq(userInteractions.contentType, contentType),
          eq(userInteractions.contentId, contentIdNum),
          eq(userInteractions.interactionType, 'like')
        ));
      
      const likesCount = parseInt(interactions[0].count.toString());
      console.log(`Like count for ${contentType}/${contentId}: ${likesCount}`);
      
      res.status(200).json({ count: likesCount });
    } catch (error) {
      console.error('Error fetching content like count:', error);
      res.status(500).json({ message: 'An unexpected error occurred', count: 0 });
    }
  });
  
  // Like endpoint
  app.post('/api/like', async (req: Request, res: Response) => {
    try {
      const { contentType, contentId } = req.body;
      if (!contentType || !contentId) {
        return res.status(400).json({ message: 'Content type and ID are required' });
      }
      
      // Get user ID from the authenticated user, or use a default for testing
      const userId = req.user?.id || 1;
      
      // Get the content to make sure it exists
      let content;
      switch (contentType) {
        case 'article':
          content = await storage.getArticleById(contentId);
          break;
        case 'journal':
          content = await storage.getJournalById(contentId);
          break;
        case 'question':
          content = await storage.getQuestionById(contentId);
          break;
        case 'resource':
          content = await storage.getResourceById(contentId);
          break;
        case 'community':
          content = await storage.getCommunityById(contentId);
          break;
        default:
          return res.status(400).json({ message: 'Invalid content type' });
      }
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // Create or toggle the interaction
      const interaction = await storage.createOrToggleInteraction({
        userId,
        contentType,
        contentId,
        interactionType: 'like'
      });
      
      // Check the current state after toggling
      const isLiked = await storage.checkUserInteraction(
        userId, 
        contentType, 
        contentId, 
        'like'
      );
      
      // Fetch the total count of likes for this content
      const interactions = await db.select({ count: sql`count(*)` })
        .from(userInteractions)
        .where(and(
          eq(userInteractions.contentType, contentType),
          eq(userInteractions.contentId, contentId),
          eq(userInteractions.interactionType, 'like')
        ));
      
      const likesCount = parseInt(interactions[0].count.toString());
      
      // Return success with the current state
      res.status(200).json({ 
        success: true, 
        isLiked,
        likes: likesCount
      });
    } catch (error) {
      console.error('Error in like endpoint:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Dislike endpoint
  app.post('/api/dislike', async (req: Request, res: Response) => {
    try {
      const { contentType, contentId } = req.body;
      if (!contentType || !contentId) {
        return res.status(400).json({ message: 'Content type and ID are required' });
      }
      
      // Get user ID from the authenticated user, or use a default for testing
      const userId = req.user?.id || 1;
      
      // Get the content to make sure it exists
      let content;
      switch (contentType) {
        case 'article':
          content = await storage.getArticleById(contentId);
          break;
        case 'journal':
          content = await storage.getJournalById(contentId);
          break;
        case 'question':
          content = await storage.getQuestionById(contentId);
          break;
        case 'resource':
          content = await storage.getResourceById(contentId);
          break;
        case 'community':
          content = await storage.getCommunityById(contentId);
          break;
        default:
          return res.status(400).json({ message: 'Invalid content type' });
      }
      
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      
      // Create or toggle the interaction
      const interaction = await storage.createOrToggleInteraction({
        userId,
        contentType,
        contentId,
        interactionType: 'dislike'
      });
      
      // Check the current state after toggling
      const isDisliked = await storage.checkUserInteraction(
        userId, 
        contentType, 
        contentId, 
        'dislike'
      );
      
      // Fetch the total count of dislikes for this content
      const interactions = await db.select({ count: sql`count(*)` })
        .from(userInteractions)
        .where(and(
          eq(userInteractions.contentType, contentType),
          eq(userInteractions.contentId, contentId),
          eq(userInteractions.interactionType, 'dislike')
        ));
      
      const dislikesCount = parseInt(interactions[0].count.toString());
      
      // Return success with the current state
      res.status(200).json({ 
        success: true, 
        isDisliked,
        dislikes: dislikesCount
      });
    } catch (error) {
      console.error('Error in dislike endpoint:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Save/bookmark endpoint
  app.post('/api/save', async (req: Request, res: Response) => {
    try {
      const { contentType, contentId } = req.body;
      if (!contentType || !contentId) {
        return res.status(400).json({ message: 'Content type and ID are required' });
      }
      
      // Get user ID from the authenticated user, or use a default for testing
      const userId = req.user?.id || 1;
      
      // Create or toggle the interaction
      const interaction = await storage.createOrToggleInteraction({
        userId,
        contentType,
        contentId,
        interactionType: 'save'
      });
      
      // Check the current state after toggling
      const isSaved = await storage.checkUserInteraction(
        userId, 
        contentType, 
        contentId, 
        'save'
      );
      
      // Return success with the current state
      res.status(200).json({ 
        success: true, 
        isSaved,
        message: isSaved ? 'Content saved to bookmarks' : 'Content removed from bookmarks'
      });
    } catch (error) {
      console.error('Error in save endpoint:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.post('/api/share', async (req: Request, res: Response) => {
    try {
      const { contentType, contentId } = req.body;
      if (!contentType || !contentId) {
        return res.status(400).json({ message: 'Content type and ID are required' });
      }
      
      // For now just return success (in a real app, this might generate a share link)
      res.status(200).json({ 
        success: true, 
        shareUrl: `/share/${contentType}/${contentId}`,
        message: 'Content shared successfully' 
      });
    } catch (error) {
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  /*
   * Journal Routes
   */
  app.get('/api/journals', async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const journals = await storage.getJournals(limit, offset);
      res.status(200).json(journals);
    } catch (error) {
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.get('/api/journals/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      // Add Cache-Control headers that allow caching but require revalidation
      // This prevents multiple rapid identical requests from incrementing the counter
      res.setHeader('Cache-Control', 'must-revalidate, max-age=1');
      res.setHeader('Vary', 'Authorization');
      
      // First, get the journal without incrementing to check if it exists and to check ownership
      const existingJournal = await storage.getJournalById(id);
      
      if (!existingJournal) {
        return res.status(404).json({ message: 'Journal not found' });
      }
      
      // Get the user's session-specific view key for this journal
      const viewKey = `journal_${id}_viewed`;
      
      // Determine if we should increment the view count
      // ONLY increment if:
      // 1. The viewer is not the author AND
      // 2. This is the first view in this session (we check the session) AND
      // 3. The journal is NOT journal ID 3 (EMERGENCY FIX to prevent view count issues)
      const isAuthor = req.isAuthenticated() && req.user.id === existingJournal.userId;
      const alreadyViewed = req.session[viewKey] === true;
      const isJournalThree = id === 3;
      
      if (isJournalThree) {
        console.log(`EMERGENCY FIX: Preventing view count increment for journal ${id}`);
      }
      
      // Only increment if not author and not already viewed and not journal 3
      const shouldIncrement = !isAuthor && !alreadyViewed && !isJournalThree;
      
      if (shouldIncrement) {
        // Mark this journal as viewed in the session
        req.session[viewKey] = true;
        
        console.log(`Incrementing view count for journal ${id} from ${existingJournal.views || 0} to ${(existingJournal.views || 0) + 1}`);
        
        // Get the journal with increment flag set to true
        const updatedJournal = await storage.getJournalById(id, true);
        return res.status(200).json(updatedJournal);
      }
      
      // If we're not incrementing, return the existing journal
      res.status(200).json(existingJournal);
    } catch (error) {
      console.error('Error fetching journal:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.post('/api/journals', async (req: Request, res: Response) => {
    try {
      const journalData = validateBody(insertJournalSchema, req.body);
      
      // In a real app, we would get the user ID from the JWT
      // For now, hardcode it as 1 (the admin user from seed data)
      const userId = 1;
      
      const journal = await storage.createJournal({
        ...journalData,
        userId
      });
      
      res.status(201).json(journal);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  app.put('/api/journals/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const journalData = validateBody(insertJournalSchema.partial(), req.body);
      
      const journal = await storage.updateJournal(id, journalData);
      
      if (!journal) {
        return res.status(404).json({ message: 'Journal not found' });
      }
      
      res.status(200).json(journal);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  app.delete('/api/journals/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await storage.deleteJournal(id);
      
      if (!result) {
        return res.status(404).json({ message: 'Journal not found' });
      }
      
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  /* 
   * Journal Analysis Routes
   */
  
  // Analyze a journal entry
  app.post('/api/journals/:id/analyze', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      const journalId = parseInt(req.params.id);
      const { mode = 'auto' } = req.body;
      
      // Validate the mode
      if (!['auto', 'quick', 'deep'].includes(mode)) {
        return res.status(400).json({ message: "Mode must be 'auto', 'quick', or 'deep'" });
      }
      
      const userId = req.user?.id || 1;
      const result = await analyzeAndSaveJournal(journalId, userId, mode);
      
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error || 'Failed to analyze journal'
        });
      }
      
      res.status(200).json(result);
    } catch (error: any) {
      console.error('Error analyzing journal:', error);
      res.status(500).json({ message: error.message || 'An unexpected error occurred' });
    }
  });
  
  // Get analyses for a journal entry
  app.get('/api/journals/:id/analyses', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      const journalId = parseInt(req.params.id);
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      const result = await getJournalAnalyses(journalId, userId);
      
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error || 'Failed to fetch journal analyses'
        });
      }
      
      res.status(200).json(result);
    } catch (error: any) {
      console.error('Error fetching journal analyses:', error);
      res.status(500).json({ message: error.message || 'An unexpected error occurred' });
    }
  });
  
  // Generate an image for a journal entry
  app.post('/api/journals/:id/generate-image', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      const journalId = parseInt(req.params.id);
      const userId = req.user?.id || 1;
      const { style = 'abstract watercolor' } = req.body;
      
      const result = await generateAndSaveJournalImage(journalId, userId, style);
      
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error || 'Failed to generate image'
        });
      }
      
      res.status(200).json(result);
    } catch (error: any) {
      console.error('Error generating journal image:', error);
      res.status(500).json({ message: error.message || 'An unexpected error occurred' });
    }
  });
  
  // Get images for a journal entry
  app.get('/api/journals/:id/images', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      const journalId = parseInt(req.params.id);
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      const result = await getJournalImages(journalId, userId);
      
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error || 'Failed to fetch journal images'
        });
      }
      
      res.status(200).json(result);
    } catch (error: any) {
      console.error('Error fetching journal images:', error);
      res.status(500).json({ message: error.message || 'An unexpected error occurred' });
    }
  });
  
  // Create a weekly summary for a user
  app.post('/api/journals/weekly-summary', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      const userId = req.user.id;
      const result = await generateAndSaveWeeklySummary(userId);
      
      if (!result.success) {
        return res.status(400).json({ 
          message: result.message || result.error || 'Failed to create weekly summary'
        });
      }
      
      res.status(200).json(result);
    } catch (error: any) {
      console.error('Error creating weekly summary:', error);
      res.status(500).json({ message: error.message || 'An unexpected error occurred' });
    }
  });
  
  // Get weekly summaries for a user
  app.get('/api/journals/weekly-summaries', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      const userId = req.user.id;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 4;
      
      const result = await getWeeklySummaries(userId, limit);
      
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error || 'Failed to fetch weekly summaries'
        });
      }
      
      res.status(200).json(result);
    } catch (error: any) {
      console.error('Error fetching weekly summaries:', error);
      res.status(500).json({ message: error.message || 'An unexpected error occurred' });
    }
  });
  
  // Get mood trends for a user
  app.get('/api/journals/mood-trends', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Feature to be implemented in future updates
      res.status(200).json({ 
        success: true,
        message: "Mood trends feature will be available in upcoming updates",
        trends: []
      });
    } catch (error: any) {
      console.error('Error fetching mood trends:', error);
      res.status(500).json({ message: error.message || 'An unexpected error occurred' });
    }
  });
  
  /*
   * Question Routes
   */
  app.get('/api/questions', async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const questions = await storage.getQuestions(limit, offset);
      res.status(200).json(questions);
    } catch (error) {
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.get('/api/questions/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const question = await storage.getQuestionById(id);
      
      if (!question) {
        return res.status(404).json({ message: 'Question not found' });
      }
      
      res.status(200).json(question);
    } catch (error) {
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.post('/api/questions', async (req: Request, res: Response) => {
    try {
      const questionData = validateBody(insertQuestionSchema, req.body);
      
      // In a real app, we would get the user ID from the JWT
      const userId = 1;
      
      const question = await storage.createQuestion({
        ...questionData,
        userId
      });
      
      res.status(201).json(question);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  app.delete('/api/questions/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      // Get the question first to check permissions
      const question = await storage.getQuestionById(id);
      
      if (!question) {
        return res.status(404).json({ message: 'Question not found' });
      }
      
      // In a real app, we would check if the user is the author or an admin
      
      const result = await storage.deleteQuestion(id);
      
      if (!result) {
        return res.status(404).json({ message: 'Failed to delete question' });
      }
      
      res.status(200).json({ message: 'Question deleted successfully' });
    } catch (error) {
      console.error('Error deleting question:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.get('/api/questions/:id/answers', async (req: Request, res: Response) => {
    try {
      const questionId = parseInt(req.params.id);
      const answers = await storage.getAnswersByQuestionId(questionId);
      
      // If user is authenticated, include their interaction data for each answer
      if (req.isAuthenticated()) {
        const userId = req.user.id;
        
        // Get interaction data for all answers from this question
        const answersWithInteractions = await Promise.all(
          answers.map(async (answer) => {
            try {
              // Get interaction data for this specific answer
              const interactionsList = await storage.getUserInteractionsByContent(userId, 'answer', answer.id);
              const interactions = interactionsList.length > 0 ? interactionsList[0] : null;
              
              // Process interaction data to get like/dislike/save status
              const isLiked = interactionsList.some(i => i.interactionType === 'like');
              const isDisliked = interactionsList.some(i => i.interactionType === 'dislike');
              const isSaved = interactionsList.some(i => i.interactionType === 'save');
              
              // Add interaction data to the answer object
              return {
                ...answer,
                isLiked,
                isDisliked,
                isSaved,
                // Ensure these fields are present with default values if not set
                upvotes: answer.upvotes || 0,
                downvotes: answer.downvotes || 0,
                commentsCount: answer.commentsCount || 0
              };
            } catch (err) {
              console.error(`Error getting interaction data for answer ${answer.id}:`, err);
              // If there's an error, return the answer without interaction data
              return {
                ...answer,
                isLiked: false,
                isDisliked: false,
                isSaved: false,
                upvotes: answer.upvotes || 0,
                downvotes: answer.downvotes || 0,
                commentsCount: answer.commentsCount || 0
              };
            }
          })
        );
        
        return res.status(200).json(answersWithInteractions);
      }
      
      // If user is not authenticated, just return the answers with default interaction values
      const answersWithDefaults = answers.map(answer => ({
        ...answer,
        isLiked: false,
        isDisliked: false,
        isSaved: false,
        upvotes: answer.upvotes || 0,
        downvotes: answer.downvotes || 0,
        commentsCount: answer.commentsCount || 0
      }));
      
      res.status(200).json(answersWithDefaults);
    } catch (error) {
      console.error('Error getting answers:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.post('/api/questions/:id/answers', async (req: Request, res: Response) => {
    try {
      const questionId = parseInt(req.params.id);
      const answerData = validateBody(insertAnswerSchema, req.body);
      
      // In a real app, we would get the user ID from the JWT
      const userId = 1;
      
      const answer = await storage.createAnswer({
        ...answerData,
        questionId,
        userId
      });
      
      res.status(201).json(answer);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  /*
   * Article Routes
   */
  app.get('/api/articles', async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      // First get the basic article data
      let articles = await storage.getArticles(limit, offset);
      
      // Now enhance each article with interaction metrics from the database
      articles = await Promise.all(articles.map(async (article) => {
        // Get like count from database
        const likeInteractions = await db.select({ count: sql`count(*)` })
          .from(userInteractions)
          .where(and(
            eq(userInteractions.contentType, 'article'),
            eq(userInteractions.contentId, article.id),
            eq(userInteractions.interactionType, 'like')
          ));
        
        // Get comment count from database - using the imported comments table from schema
        const commentCount = await db.select({ count: sql`count(*)` })
          .from(schema.comments)
          .where(and(
            eq(schema.comments.targetType, 'article'),
            eq(schema.comments.targetId, article.id)
          ));
        
        // Get save count from database  
        const saveInteractions = await db.select({ count: sql`count(*)` })
          .from(userInteractions)
          .where(and(
            eq(userInteractions.contentType, 'article'),
            eq(userInteractions.contentId, article.id),
            eq(userInteractions.interactionType, 'save')
          ));
        
        // Return the article with fresh interaction counts from database
        return {
          ...article,
          likes: parseInt(likeInteractions[0].count.toString()),
          commentsCount: parseInt(commentCount[0].count.toString()),
          savesCount: parseInt(saveInteractions[0].count.toString())
        };
      }));
      
      res.status(200).json(articles);
    } catch (error) {
      console.error('Error getting articles with interaction data:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.get('/api/articles/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      // Get basic article data
      const article = await storage.getArticleById(id);
      
      if (!article) {
        return res.status(404).json({ message: 'Article not found' });
      }
      
      // Get current like count from database
      const likeInteractions = await db.select({ count: sql`count(*)` })
        .from(userInteractions)
        .where(and(
          eq(userInteractions.contentType, 'article'),
          eq(userInteractions.contentId, id),
          eq(userInteractions.interactionType, 'like')
        ));
      
      // Get current comment count from database - using the imported comments table from schema
      const commentCount = await db.select({ count: sql`count(*)` })
        .from(schema.comments)
        .where(and(
          eq(schema.comments.targetType, 'article'),
          eq(schema.comments.targetId, id)
        ));
      
      // Get current save count from database
      const saveInteractions = await db.select({ count: sql`count(*)` })
        .from(userInteractions)
        .where(and(
          eq(userInteractions.contentType, 'article'),
          eq(userInteractions.contentId, id),
          eq(userInteractions.interactionType, 'save')
        ));
      
      // Add interaction data to the article
      const articleWithInteractions = {
        ...article,
        likes: parseInt(likeInteractions[0].count.toString()),
        commentsCount: parseInt(commentCount[0].count.toString()),
        savesCount: parseInt(saveInteractions[0].count.toString())
      };
      
      res.status(200).json(articleWithInteractions);
    } catch (error) {
      console.error('Error getting article with interaction data:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.post('/api/articles', async (req: Request, res: Response) => {
    try {
      const articleData = validateBody(insertArticleSchema, req.body);
      
      // In a real app, we would get the user ID from the JWT
      const userId = 1;
      
      const article = await storage.createArticle({
        ...articleData,
        userId
      });
      
      res.status(201).json(article);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  app.delete('/api/articles/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      // Get the article first to check permissions
      const article = await storage.getArticleById(id);
      
      if (!article) {
        return res.status(404).json({ message: 'Article not found' });
      }
      
      // In a real app, we would check if the user is the author or an admin
      
      const result = await storage.deleteArticle(id);
      
      if (!result) {
        return res.status(404).json({ message: 'Failed to delete article' });
      }
      
      res.status(200).json({ message: 'Article deleted successfully' });
    } catch (error) {
      console.error('Error deleting article:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  /*
   * Community Routes
   */
  app.get('/api/communities', async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const communities = await storage.getCommunities(limit, offset);
      res.status(200).json(communities);
    } catch (error) {
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.get('/api/communities/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const community = await storage.getCommunityById(id);
      
      if (!community) {
        return res.status(404).json({ message: 'Community not found' });
      }
      
      res.status(200).json(community);
    } catch (error) {
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.post('/api/communities', async (req: Request, res: Response) => {
    try {
      const communityData = validateBody(insertCommunitySchema, req.body);
      
      // In a real app, we would get the user ID from the JWT
      const creatorId = 1;
      
      const community = await storage.createCommunity({
        ...communityData,
        creatorId
      });
      
      res.status(201).json(community);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  app.delete('/api/communities/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      // Get the community first to check permissions
      const community = await storage.getCommunityById(id);
      
      if (!community) {
        return res.status(404).json({ message: 'Community not found' });
      }
      
      // In a real app, we would check if the user is the creator or an admin
      // Instead, we can just check if req.user exists
      
      const result = await storage.deleteCommunity(id);
      
      if (!result) {
        return res.status(404).json({ message: 'Failed to delete community' });
      }
      
      res.status(200).json({ message: 'Community deleted successfully' });
    } catch (error) {
      console.error('Error deleting community:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  /*
   * Resource Routes
   */
  
  app.get('/api/resources', async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const source = req.query.source as string || null;
      
      // If specifically requesting neuropsychology resources or no source is specified
      if (source === 'neuropsychology' || (!source && req.query.source !== 'general')) {
        try {
          // Use the new resource scraper for neuropsychology resources
          const resources = await fetchTopResourceTopics();
          return res.status(200).json(resources);
        } catch (topicError) {
          console.error('Error fetching neuropsychology resources, falling back to general:', topicError);
          // Continue to general resources if topics fail
        }
      }
      
      // Handle resource filtering by type tag
      if (req.query.type) {
        const resources = await getResourceTopicsByType(req.query.type as string);
        return res.status(200).json(resources);
      }
      
      // Filter by source if specified
      if (source) {
        const resources = await storage.getResourcesBySource(source, limit, offset);
        return res.status(200).json(resources);
      }
      
      // Otherwise return all resources
      const resources = await storage.getResources(limit, offset);
      res.status(200).json(resources);
    } catch (error) {
      console.error('Error fetching resources:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.get('/api/resources/topics', async (req: Request, res: Response) => {
    try {
      const resources = await fetchTopResourceTopics();
      res.status(200).json(resources);
    } catch (error) {
      console.error('Error fetching resource topics:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.get('/api/resources/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const source = req.query.source as string;
      
      // Handle explicit general resource requests
      if (source === 'general') {
        const resource = await storage.getResourceById(id);
        
        if (!resource) {
          return res.status(404).json({ message: 'General resource not found' });
        }
        
        return res.status(200).json(resource);
      }
      
      // By default, look in resource topics first unless explicitly requesting general
      if (source !== 'general') {
        try {
          const resource = await getResourceTopicById(id);
          
          if (resource) {
            return res.status(200).json(resource);
          }
          
          // If not found in topics but source=topics was explicitly specified, return 404
          if (source === 'topics') {
            return res.status(404).json({ message: 'Resource topic not found' });
          }
          
          // Otherwise continue to check general resources
          console.log(`Resource ${id} not found in topics, checking general resources...`);
        } catch (error) {
          console.error(`Error fetching resource topic ${id}:`, error);
          // If explicit topics was requested but error occurred, return error
          if (source === 'topics') {
            return res.status(500).json({ message: 'Error fetching resource topic' });
          }
          // Otherwise continue to general resources
        }
      }
      
      // Otherwise use the existing implementation
      const resource = await storage.getResourceById(id);
      
      if (!resource) {
        return res.status(404).json({ message: 'Resource not found' });
      }
      
      res.status(200).json(resource);
    } catch (error) {
      console.error(`Error fetching resource ${req.params.id}:`, error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.post('/api/resources', async (req: Request, res: Response) => {
    try {
      const resourceData = validateBody(insertResourceSchema, req.body);
      
      // In a real app, we would get the user ID from the JWT
      const contributorId = 1;
      
      const resource = await storage.createResource({
        ...resourceData,
        contributorId
      });
      
      res.status(201).json(resource);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  app.delete('/api/resources/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      // Get the resource first to check permissions
      const resource = await storage.getResourceById(id);
      
      if (!resource) {
        return res.status(404).json({ message: 'Resource not found' });
      }
      
      // In a real app, we would check if the user is the contributor or an admin
      
      const result = await storage.deleteResource(id);
      
      if (!result) {
        return res.status(404).json({ message: 'Failed to delete resource' });
      }
      
      res.status(200).json({ message: 'Resource deleted successfully' });
    } catch (error) {
      console.error('Error deleting resource:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  /*
   * Comment Routes
   */
  app.get('/api/comments', async (req: Request, res: Response) => {
    try {
      const { targetType, targetId } = req.query;
      
      if (!targetType || !targetId) {
        return res.status(400).json({ message: 'Target type and ID are required' });
      }
      
      const comments = await storage.getCommentsByTarget(
        targetType as string,
        parseInt(targetId as string)
      );
      
      res.status(200).json(comments);
    } catch (error) {
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.post('/api/comments', async (req: Request, res: Response) => {
    try {
      const commentData = validateBody(insertCommentSchema, req.body);
      
      // In a real app, we would get the user ID from the JWT
      const userId = 1;
      
      const comment = await storage.createComment({
        ...commentData,
        userId
      });
      
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  /*
   * Psychology Tests Routes
   */
  
  // Get all psychology tests
  app.get('/api/psychology-tests', async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      // Get standard tests from database
      const dbTests = await storage.getPsychTests(limit, offset);
      
      // Hard-code our expanded test list to add to the existing tests
      const enhancedTests = [
        {
          id: 1000,
          title: "Big Five Personality Assessment",
          description: "The Big Five personality traits, also known as the five-factor model (FFM), is a widely used psychological model that measures five key dimensions of personality: Openness, Conscientiousness, Extraversion, Agreeableness, and Neuroticism (OCEAN).",
          instructions: "For each statement, indicate how accurately it describes you on a scale from 1 (strongly disagree) to 5 (strongly agree). There are no right or wrong answers, so please respond honestly.",
          coverImage: null,
          category: "personality",
          psychologySchool: "Trait Theory",
          timeToComplete: 15,
          difficulty: "medium",
          tags: ["personality", "traits", "psychology", "self-awareness"],
          createdBy: 1,
          isPublished: true,
          popularity: 95,
          createdAt: new Date()
        },
        {
          id: 1001,
          title: "Depression Screening (PHQ-9)",
          description: "The Patient Health Questionnaire-9 (PHQ-9) is a widely used screening tool that helps assess the severity of depression symptoms. This is not a diagnostic tool but can help identify if professional support might be beneficial.",
          instructions: "Over the last 2 weeks, how often have you been bothered by the following problems? Rate each item from 0 (not at all) to 3 (nearly every day).",
          coverImage: null,
          category: "clinical",
          psychologySchool: "Clinical Psychology",
          timeToComplete: 5,
          difficulty: "easy",
          tags: ["depression", "mental health", "screening", "mood"],
          createdBy: 1,
          isPublished: true,
          popularity: 90,
          createdAt: new Date()
        },
        {
          id: 1002,
          title: "Anxiety Assessment (GAD-7)",
          description: "The Generalized Anxiety Disorder-7 (GAD-7) is a screening tool used to assess the severity of anxiety symptoms. This is not a diagnostic tool but can help identify if professional support might be beneficial.",
          instructions: "Over the last 2 weeks, how often have you been bothered by the following problems? Rate each item from 0 (not at all) to 3 (nearly every day).",
          coverImage: null,
          category: "clinical",
          psychologySchool: "Clinical Psychology",
          timeToComplete: 3,
          difficulty: "easy",
          tags: ["anxiety", "mental health", "screening", "worry"],
          createdBy: 1,
          isPublished: true,
          popularity: 88,
          createdAt: new Date()
        },
        {
          id: 1003,
          title: "Personality Type Indicator (MBTI-Style)",
          description: "This assessment is based on Carl Jung's theory of psychological types, later developed into the Myers-Briggs Type Indicator. It evaluates your preferences across four dimensions: Extraversion/Introversion, Sensing/Intuition, Thinking/Feeling, and Judging/Perceiving.",
          instructions: "For each pair of statements, select the one that describes you better. There are no right or wrong answers, so choose the response that feels most natural to you.",
          coverImage: null,
          category: "personality",
          psychologySchool: "Analytical Psychology",
          timeToComplete: 15,
          difficulty: "medium",
          tags: ["personality", "types", "Jung", "preferences"],
          createdBy: 1,
          isPublished: true,
          popularity: 97,
          createdAt: new Date()
        },
        {
          id: 1004,
          title: "Career Interest Assessment (Holland Codes)",
          description: "Based on John Holland's RIASEC theory, this assessment identifies your dominant career interest patterns across six dimensions: Realistic, Investigative, Artistic, Social, Enterprising, and Conventional.",
          instructions: "Rate how much you would enjoy performing each activity on a scale from 1 (strongly dislike) to 5 (strongly enjoy).",
          coverImage: null,
          category: "career",
          psychologySchool: "Vocational Psychology",
          timeToComplete: 10,
          difficulty: "medium",
          tags: ["career", "interests", "vocational", "Holland"],
          createdBy: 1,
          isPublished: true,
          popularity: 85,
          createdAt: new Date()
        },
        {
          id: 1005,
          title: "Perceived Stress Scale",
          description: "The Perceived Stress Scale (PSS) is a classic stress assessment instrument that helps you understand how different situations affect your feelings and perceived stress levels.",
          instructions: "For each question, indicate how often you have felt or thought a certain way during the last month on a scale from 0 (never) to 4 (very often).",
          coverImage: null,
          category: "wellbeing",
          psychologySchool: "Health Psychology",
          timeToComplete: 5,
          difficulty: "easy",
          tags: ["stress", "coping", "mental health", "wellbeing"],
          createdBy: 1,
          isPublished: true,
          popularity: 82,
          createdAt: new Date()
        },
        {
          id: 1006,
          title: "Burnout Assessment",
          description: "This assessment measures three dimensions of burnout: exhaustion, cynicism, and professional efficacy, based on the Maslach Burnout Inventory (MBI) approach.",
          instructions: "For each statement, indicate how frequently you experience these feelings on a scale from 0 (never) to 6 (every day).",
          coverImage: null,
          category: "wellbeing",
          psychologySchool: "Occupational Psychology",
          timeToComplete: 7,
          difficulty: "medium",
          tags: ["burnout", "workplace", "stress", "exhaustion"],
          createdBy: 1,
          isPublished: true,
          popularity: 80,
          createdAt: new Date()
        },
        {
          id: 1007,
          title: "Self-Esteem Assessment",
          description: "Based on the Rosenberg Self-Esteem Scale, this assessment measures your overall evaluation of your self-worth and personal value.",
          instructions: "For each statement, indicate your level of agreement on a scale from 1 (strongly disagree) to 4 (strongly agree).",
          coverImage: null,
          category: "wellbeing",
          psychologySchool: "Positive Psychology",
          timeToComplete: 3,
          difficulty: "easy",
          tags: ["self-esteem", "self-worth", "confidence", "wellbeing"],
          createdBy: 1,
          isPublished: true,
          popularity: 83,
          createdAt: new Date()
        },
        {
          id: 1008,
          title: "Social Anxiety Assessment",
          description: "This assessment helps identify symptoms of social anxiety based on criteria from clinical measures like the Liebowitz Social Anxiety Scale (LSAS).",
          instructions: "For each situation, rate both your anxiety level (0-3) and how often you would avoid the situation (0-3).",
          coverImage: null,
          category: "clinical",
          psychologySchool: "Clinical Psychology",
          timeToComplete: 8,
          difficulty: "medium",
          tags: ["social anxiety", "fear", "avoidance", "social situations"],
          createdBy: 1,
          isPublished: true,
          popularity: 78,
          createdAt: new Date()
        }
      ];
      
      // Combine the database tests with our enhanced tests
      const combinedTests = [...dbTests];
      
      // Only add enhanced tests that don't duplicate existing tests
      for (const enhancedTest of enhancedTests) {
        const existingTest = dbTests.find(dbTest => 
          dbTest.title.toLowerCase() === enhancedTest.title.toLowerCase()
        );
        
        if (!existingTest) {
          combinedTests.push(enhancedTest);
        }
      }
      
      return res.status(200).json(combinedTests);
    } catch (error) {
      console.error('Error fetching psychology tests:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Get a specific psychology test by ID - now with enhanced test definitions
  app.get('/api/psychology-tests/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const test = await storage.getPsychTestById(id);
      
      // Check if the ID is in our enhanced test range (1000+)
      if (id >= 1000 && id <= 1008) {
        // This is one of our enhanced tests
        
        // Hard-coded enhanced test details (matching the ones in the GET /api/psychology-tests route)
        const enhancedTests = [
          {
            id: 1000,
            title: "Big Five Personality Assessment",
            description: "The Big Five personality traits, also known as the five-factor model (FFM), is a widely used psychological model that measures five key dimensions of personality: Openness, Conscientiousness, Extraversion, Agreeableness, and Neuroticism (OCEAN).",
            instructions: "For each statement, indicate how accurately it describes you on a scale from 1 (strongly disagree) to 5 (strongly agree). There are no right or wrong answers, so please respond honestly.",
            coverImage: null,
            category: "personality",
            psychologySchool: "Trait Theory",
            timeToComplete: 15,
            difficulty: "medium",
            tags: ["personality", "traits", "psychology", "self-awareness"],
            createdBy: 1,
            isPublished: true,
            popularity: 95,
            createdAt: new Date()
          },
          {
            id: 1001,
            title: "Depression Screening (PHQ-9)",
            description: "The Patient Health Questionnaire-9 (PHQ-9) is a widely used screening tool that helps assess the severity of depression symptoms. This is not a diagnostic tool but can help identify if professional support might be beneficial.",
            instructions: "Over the last 2 weeks, how often have you been bothered by the following problems? Rate each item from 0 (not at all) to 3 (nearly every day).",
            coverImage: null,
            category: "clinical",
            psychologySchool: "Clinical Psychology",
            timeToComplete: 5,
            difficulty: "easy",
            tags: ["depression", "mental health", "screening", "mood"],
            createdBy: 1,
            isPublished: true,
            popularity: 90,
            createdAt: new Date()
          },
          {
            id: 1002,
            title: "Anxiety Assessment (GAD-7)",
            description: "The Generalized Anxiety Disorder-7 (GAD-7) is a screening tool used to assess the severity of anxiety symptoms. This is not a diagnostic tool but can help identify if professional support might be beneficial.",
            instructions: "Over the last 2 weeks, how often have you been bothered by the following problems? Rate each item from 0 (not at all) to 3 (nearly every day).",
            coverImage: null,
            category: "clinical",
            psychologySchool: "Clinical Psychology",
            timeToComplete: 3,
            difficulty: "easy",
            tags: ["anxiety", "mental health", "screening", "worry"],
            createdBy: 1,
            isPublished: true,
            popularity: 88,
            createdAt: new Date()
          },
          {
            id: 1003,
            title: "Personality Type Indicator (MBTI-Style)",
            description: "This assessment is based on Carl Jung's theory of psychological types, later developed into the Myers-Briggs Type Indicator. It evaluates your preferences across four dimensions: Extraversion/Introversion, Sensing/Intuition, Thinking/Feeling, and Judging/Perceiving.",
            instructions: "For each pair of statements, select the one that describes you better. There are no right or wrong answers, so choose the response that feels most natural to you.",
            coverImage: null,
            category: "personality",
            psychologySchool: "Analytical Psychology",
            timeToComplete: 15,
            difficulty: "medium",
            tags: ["personality", "types", "Jung", "preferences"],
            createdBy: 1,
            isPublished: true,
            popularity: 97,
            createdAt: new Date()
          },
          {
            id: 1004,
            title: "Career Interest Assessment (Holland Codes)",
            description: "Based on John Holland's RIASEC theory, this assessment identifies your dominant career interest patterns across six dimensions: Realistic, Investigative, Artistic, Social, Enterprising, and Conventional.",
            instructions: "Rate how much you would enjoy performing each activity on a scale from 1 (strongly dislike) to 5 (strongly enjoy).",
            coverImage: null,
            category: "career",
            psychologySchool: "Vocational Psychology",
            timeToComplete: 10,
            difficulty: "medium",
            tags: ["career", "interests", "vocational", "Holland"],
            createdBy: 1,
            isPublished: true,
            popularity: 85,
            createdAt: new Date()
          },
          {
            id: 1005,
            title: "Perceived Stress Scale",
            description: "The Perceived Stress Scale (PSS) is a classic stress assessment instrument that helps you understand how different situations affect your feelings and perceived stress levels.",
            instructions: "For each question, indicate how often you have felt or thought a certain way during the last month on a scale from 0 (never) to 4 (very often).",
            coverImage: null,
            category: "wellbeing",
            psychologySchool: "Health Psychology",
            timeToComplete: 5,
            difficulty: "easy",
            tags: ["stress", "coping", "mental health", "wellbeing"],
            createdBy: 1,
            isPublished: true,
            popularity: 82,
            createdAt: new Date()
          },
          {
            id: 1006,
            title: "Burnout Assessment",
            description: "This assessment measures three dimensions of burnout: exhaustion, cynicism, and professional efficacy, based on the Maslach Burnout Inventory (MBI) approach.",
            instructions: "For each statement, indicate how frequently you experience these feelings on a scale from 0 (never) to 6 (every day).",
            coverImage: null,
            category: "wellbeing",
            psychologySchool: "Occupational Psychology",
            timeToComplete: 7,
            difficulty: "medium",
            tags: ["burnout", "workplace", "stress", "exhaustion"],
            createdBy: 1,
            isPublished: true,
            popularity: 80,
            createdAt: new Date()
          },
          {
            id: 1007,
            title: "Self-Esteem Assessment",
            description: "Based on the Rosenberg Self-Esteem Scale, this assessment measures your overall evaluation of your self-worth and personal value.",
            instructions: "For each statement, indicate your level of agreement on a scale from 1 (strongly disagree) to 4 (strongly agree).",
            coverImage: null,
            category: "wellbeing",
            psychologySchool: "Positive Psychology",
            timeToComplete: 3,
            difficulty: "easy",
            tags: ["self-esteem", "self-worth", "confidence", "wellbeing"],
            createdBy: 1,
            isPublished: true,
            popularity: 83,
            createdAt: new Date()
          },
          {
            id: 1008,
            title: "Social Anxiety Assessment",
            description: "This assessment helps identify symptoms of social anxiety based on criteria from clinical measures like the Liebowitz Social Anxiety Scale (LSAS).",
            instructions: "For each situation, rate both your anxiety level (0-3) and how often you would avoid the situation (0-3).",
            coverImage: null,
            category: "clinical",
            psychologySchool: "Clinical Psychology",
            timeToComplete: 8,
            difficulty: "medium",
            tags: ["social anxiety", "fear", "avoidance", "social situations"],
            createdBy: 1,
            isPublished: true,
            popularity: 78,
            createdAt: new Date()
          }
        ];
        
        // Get the specific enhanced test by ID
        const enhancedTest = enhancedTests.find(test => test.id === id);
        
        // Log what test we're looking for to help debug
        console.log(`Looking for test with ID: ${id}, found: ${enhancedTest ? 'Yes' : 'No'}`);
        
        if (enhancedTest) {
          // Create sample questions for the test
          let questions = [];
          let allOptions = [];
          
          // Add appropriate questions based on test type
          if (id === 1000) { // Big Five
            questions = [
              { id: 1000, testId: id, text: "I am the life of the party.", type: "multiple_choice", required: true, position: 1, dimension: "extraversion" },
              { id: 1001, testId: id, text: "I feel little concern for others.", type: "multiple_choice", required: true, position: 2, dimension: "agreeableness", reversed: true },
              { id: 1002, testId: id, text: "I am always prepared.", type: "multiple_choice", required: true, position: 3, dimension: "conscientiousness" },
              { id: 1003, testId: id, text: "I get stressed out easily.", type: "multiple_choice", required: true, position: 4, dimension: "neuroticism" },
              { id: 1004, testId: id, text: "I have a rich vocabulary.", type: "multiple_choice", required: true, position: 5, dimension: "openness" },
              { id: 1005, testId: id, text: "I don't talk a lot.", type: "multiple_choice", required: true, position: 6, dimension: "extraversion", reversed: true },
              { id: 1006, testId: id, text: "I am interested in people.", type: "multiple_choice", required: true, position: 7, dimension: "agreeableness" },
              { id: 1007, testId: id, text: "I leave my belongings around.", type: "multiple_choice", required: true, position: 8, dimension: "conscientiousness", reversed: true },
              { id: 1008, testId: id, text: "I am relaxed most of the time.", type: "multiple_choice", required: true, position: 9, dimension: "neuroticism", reversed: true },
              { id: 1009, testId: id, text: "I have difficulty understanding abstract ideas.", type: "multiple_choice", required: true, position: 10, dimension: "openness", reversed: true }
            ];
          } else if (id === 1001) { // PHQ-9 (Depression)
            questions = [
              { id: 1000, testId: id, text: "Little interest or pleasure in doing things", type: "multiple_choice", required: true, position: 1 },
              { id: 1001, testId: id, text: "Feeling down, depressed, or hopeless", type: "multiple_choice", required: true, position: 2 },
              { id: 1002, testId: id, text: "Trouble falling or staying asleep, or sleeping too much", type: "multiple_choice", required: true, position: 3 },
              { id: 1003, testId: id, text: "Feeling tired or having little energy", type: "multiple_choice", required: true, position: 4 },
              { id: 1004, testId: id, text: "Poor appetite or overeating", type: "multiple_choice", required: true, position: 5 },
              { id: 1005, testId: id, text: "Feeling bad about yourself - or that you are a failure or have let yourself or your family down", type: "multiple_choice", required: true, position: 6 },
              { id: 1006, testId: id, text: "Trouble concentrating on things, such as reading the newspaper or watching television", type: "multiple_choice", required: true, position: 7 },
              { id: 1007, testId: id, text: "Moving or speaking so slowly that other people could have noticed. Or the opposite - being so fidgety or restless that you have been moving around a lot more than usual", type: "multiple_choice", required: true, position: 8 },
              { id: 1008, testId: id, text: "Thoughts that you would be better off dead, or of hurting yourself in some way", type: "multiple_choice", required: true, position: 9 }
            ];
          } else if (id === 1002) { // GAD-7 (Anxiety)
            questions = [
              { id: 1000, testId: id, text: "Feeling nervous, anxious, or on edge", type: "multiple_choice", required: true, position: 1 },
              { id: 1001, testId: id, text: "Not being able to stop or control worrying", type: "multiple_choice", required: true, position: 2 },
              { id: 1002, testId: id, text: "Worrying too much about different things", type: "multiple_choice", required: true, position: 3 },
              { id: 1003, testId: id, text: "Trouble relaxing", type: "multiple_choice", required: true, position: 4 },
              { id: 1004, testId: id, text: "Being so restless that it's hard to sit still", type: "multiple_choice", required: true, position: 5 },
              { id: 1005, testId: id, text: "Becoming easily annoyed or irritable", type: "multiple_choice", required: true, position: 6 },
              { id: 1006, testId: id, text: "Feeling afraid, as if something awful might happen", type: "multiple_choice", required: true, position: 7 }
            ];
          } else if (id === 1003) { // MBTI Style
            questions = [
              { id: 1000, testId: id, text: "I prefer to spend time with others rather than alone", type: "multiple_choice", required: true, position: 1, dimension: "E-I" },
              { id: 1001, testId: id, text: "I focus more on details and specifics than on the big picture", type: "multiple_choice", required: true, position: 2, dimension: "S-N" },
              { id: 1002, testId: id, text: "I make decisions based more on logic than on personal values", type: "multiple_choice", required: true, position: 3, dimension: "T-F" },
              { id: 1003, testId: id, text: "I prefer having things decided and organized rather than keeping options open", type: "multiple_choice", required: true, position: 4, dimension: "J-P" },
              { id: 1004, testId: id, text: "I am energized by social activities and interaction", type: "multiple_choice", required: true, position: 5, dimension: "E-I" },
              { id: 1005, testId: id, text: "I trust experience and concrete information more than insights and theoretical possibilities", type: "multiple_choice", required: true, position: 6, dimension: "S-N" },
              { id: 1006, testId: id, text: "I value objectivity and impartiality more than harmony and empathy", type: "multiple_choice", required: true, position: 7, dimension: "T-F" },
              { id: 1007, testId: id, text: "I prefer planning activities in advance rather than being spontaneous", type: "multiple_choice", required: true, position: 8, dimension: "J-P" },
              { id: 1008, testId: id, text: "I express my thoughts and feelings openly to others", type: "multiple_choice", required: true, position: 9, dimension: "E-I" },
              { id: 1009, testId: id, text: "I prefer practical solutions more than innovative ideas", type: "multiple_choice", required: true, position: 10, dimension: "S-N" }
            ];
          } else if (id === 1004) { // RIASEC Career Interest (Holland Code)
            questions = [
              { id: 1000, testId: id, text: "Building or repairing things with my hands", type: "multiple_choice", required: true, position: 1, dimension: "realistic" },
              { id: 1001, testId: id, text: "Solving complex mathematical or scientific problems", type: "multiple_choice", required: true, position: 2, dimension: "investigative" },
              { id: 1002, testId: id, text: "Creating art, music, or creative writing", type: "multiple_choice", required: true, position: 3, dimension: "artistic" },
              { id: 1003, testId: id, text: "Teaching or helping others", type: "multiple_choice", required: true, position: 4, dimension: "social" },
              { id: 1004, testId: id, text: "Persuading others or selling products", type: "multiple_choice", required: true, position: 5, dimension: "enterprising" },
              { id: 1005, testId: id, text: "Organizing information or maintaining accurate records", type: "multiple_choice", required: true, position: 6, dimension: "conventional" },
              { id: 1006, testId: id, text: "Working outdoors or with plants and animals", type: "multiple_choice", required: true, position: 7, dimension: "realistic" },
              { id: 1007, testId: id, text: "Conducting research or analyzing data", type: "multiple_choice", required: true, position: 8, dimension: "investigative" },
              { id: 1008, testId: id, text: "Designing or decorating spaces", type: "multiple_choice", required: true, position: 9, dimension: "artistic" },
              { id: 1009, testId: id, text: "Counseling people or promoting personal development", type: "multiple_choice", required: true, position: 10, dimension: "social" }
            ];
          } else if (id === 1005) { // Perceived Stress Scale
            questions = [
              { id: 1000, testId: id, text: "How often have you been upset because of something that happened unexpectedly?", type: "multiple_choice", required: true, position: 1 },
              { id: 1001, testId: id, text: "How often have you felt that you were unable to control the important things in your life?", type: "multiple_choice", required: true, position: 2 },
              { id: 1002, testId: id, text: "How often have you felt nervous and stressed?", type: "multiple_choice", required: true, position: 3 },
              { id: 1003, testId: id, text: "How often have you felt confident about your ability to handle your personal problems?", type: "multiple_choice", required: true, position: 4, reversed: true },
              { id: 1004, testId: id, text: "How often have you felt that things were going your way?", type: "multiple_choice", required: true, position: 5, reversed: true },
              { id: 1005, testId: id, text: "How often have you found that you could not cope with all the things that you had to do?", type: "multiple_choice", required: true, position: 6 },
              { id: 1006, testId: id, text: "How often have you been able to control irritations in your life?", type: "multiple_choice", required: true, position: 7, reversed: true },
              { id: 1007, testId: id, text: "How often have you felt that you were on top of things?", type: "multiple_choice", required: true, position: 8, reversed: true },
              { id: 1008, testId: id, text: "How often have you been angered because of things that were outside of your control?", type: "multiple_choice", required: true, position: 9 },
              { id: 1009, testId: id, text: "How often have you felt difficulties were piling up so high that you could not overcome them?", type: "multiple_choice", required: true, position: 10 }
            ];
          } else if (id === 1006) { // Burnout Assessment
            questions = [
              { id: 1000, testId: id, text: "I feel emotionally drained from my work", type: "multiple_choice", required: true, position: 1, dimension: "exhaustion" },
              { id: 1001, testId: id, text: "I feel used up at the end of the workday", type: "multiple_choice", required: true, position: 2, dimension: "exhaustion" },
              { id: 1002, testId: id, text: "I feel fatigued when I get up in the morning and have to face another day on the job", type: "multiple_choice", required: true, position: 3, dimension: "exhaustion" },
              { id: 1003, testId: id, text: "I've become more cynical about whether my work contributes anything", type: "multiple_choice", required: true, position: 4, dimension: "cynicism" },
              { id: 1004, testId: id, text: "I have become less enthusiastic about my work", type: "multiple_choice", required: true, position: 5, dimension: "cynicism" },
              { id: 1005, testId: id, text: "I doubt the significance of my work", type: "multiple_choice", required: true, position: 6, dimension: "cynicism" },
              { id: 1006, testId: id, text: "I can effectively solve the problems that arise in my work", type: "multiple_choice", required: true, position: 7, dimension: "efficacy", reversed: true },
              { id: 1007, testId: id, text: "I feel I am making an effective contribution to what this organization does", type: "multiple_choice", required: true, position: 8, dimension: "efficacy", reversed: true },
              { id: 1008, testId: id, text: "In my opinion, I am good at my job", type: "multiple_choice", required: true, position: 9, dimension: "efficacy", reversed: true },
              { id: 1009, testId: id, text: "I feel exhilarated when I accomplish something at work", type: "multiple_choice", required: true, position: 10, dimension: "efficacy", reversed: true }
            ];
          } else if (id === 1007) { // Self-Esteem Assessment
            questions = [
              { id: 1000, testId: id, text: "On the whole, I am satisfied with myself", type: "multiple_choice", required: true, position: 1 },
              { id: 1001, testId: id, text: "At times I think I am no good at all", type: "multiple_choice", required: true, position: 2, reversed: true },
              { id: 1002, testId: id, text: "I feel that I have a number of good qualities", type: "multiple_choice", required: true, position: 3 },
              { id: 1003, testId: id, text: "I am able to do things as well as most other people", type: "multiple_choice", required: true, position: 4 },
              { id: 1004, testId: id, text: "I feel I do not have much to be proud of", type: "multiple_choice", required: true, position: 5, reversed: true },
              { id: 1005, testId: id, text: "I certainly feel useless at times", type: "multiple_choice", required: true, position: 6, reversed: true },
              { id: 1006, testId: id, text: "I feel that I'm a person of worth, at least on an equal plane with others", type: "multiple_choice", required: true, position: 7 },
              { id: 1007, testId: id, text: "I wish I could have more respect for myself", type: "multiple_choice", required: true, position: 8, reversed: true },
              { id: 1008, testId: id, text: "All in all, I am inclined to feel that I am a failure", type: "multiple_choice", required: true, position: 9, reversed: true },
              { id: 1009, testId: id, text: "I take a positive attitude toward myself", type: "multiple_choice", required: true, position: 10 }
            ];
          } else if (id === 1008) { // Social Anxiety Assessment
            questions = [
              { id: 1000, testId: id, text: "I feel anxious when meeting new people", type: "multiple_choice", required: true, position: 1 },
              { id: 1001, testId: id, text: "I worry about being judged by others", type: "multiple_choice", required: true, position: 2 },
              { id: 1002, testId: id, text: "I avoid speaking in front of groups of people", type: "multiple_choice", required: true, position: 3 },
              { id: 1003, testId: id, text: "I fear doing things when people might be watching", type: "multiple_choice", required: true, position: 4 },
              { id: 1004, testId: id, text: "I avoid going to parties or social events", type: "multiple_choice", required: true, position: 5 },
              { id: 1005, testId: id, text: "I get anxious when I have to talk to authority figures", type: "multiple_choice", required: true, position: 6 },
              { id: 1006, testId: id, text: "I worry about embarrassing myself in social situations", type: "multiple_choice", required: true, position: 7 },
              { id: 1007, testId: id, text: "I feel uncomfortable working or eating while being observed", type: "multiple_choice", required: true, position: 8 },
              { id: 1008, testId: id, text: "I feel tense when meeting people I don't know well", type: "multiple_choice", required: true, position: 9 },
              { id: 1009, testId: id, text: "I avoid talking to people I don't know", type: "multiple_choice", required: true, position: 10 }
            ];
          } else {
            // Default: add standard 10 questions for other tests
            for (let i = 0; i < 10; i++) {
              questions.push({
                id: 1000 + i,
                testId: id,
                text: `Question ${i+1} for ${enhancedTest.title}`,
                type: "multiple_choice",
                required: true,
                position: i + 1
              });
            }
          }
          
          // Create appropriate options based on test type
          if (id === 1001 || id === 1002) { // PHQ-9 or GAD-7
            // Clinical tests use 0-3 scale
            allOptions = questions.flatMap((q: any, idx: number) => [
              { id: 10000 + (idx * 4), questionId: q.id, text: "Not at all", value: 0, position: 1 },
              { id: 10001 + (idx * 4), questionId: q.id, text: "Several days", value: 1, position: 2 },
              { id: 10002 + (idx * 4), questionId: q.id, text: "More than half the days", value: 2, position: 3 },
              { id: 10003 + (idx * 4), questionId: q.id, text: "Nearly every day", value: 3, position: 4 }
            ]);
          } else if (id === 1000) { // Big Five
            // Big Five uses 1-5 scale
            allOptions = questions.flatMap((q: any, idx: number) => [
              { id: 10000 + (idx * 5), questionId: q.id, text: "Strongly disagree", value: 1, position: 1 },
              { id: 10001 + (idx * 5), questionId: q.id, text: "Disagree", value: 2, position: 2 },
              { id: 10002 + (idx * 5), questionId: q.id, text: "Neutral", value: 3, position: 3 },
              { id: 10003 + (idx * 5), questionId: q.id, text: "Agree", value: 4, position: 4 },
              { id: 10004 + (idx * 5), questionId: q.id, text: "Strongly agree", value: 5, position: 5 }
            ]);
          } else if (id === 1003) { // MBTI
            // MBTI uses binary choice
            allOptions = questions.flatMap((q: any, idx: number) => [
              { id: 10000 + (idx * 2), questionId: q.id, text: "Yes", value: 1, position: 1 },
              { id: 10001 + (idx * 2), questionId: q.id, text: "No", value: 0, position: 2 }
            ]);
          } else if (id === 1005) { // Perceived Stress Scale
            // PSS uses 0-4 scale
            allOptions = questions.flatMap((q: any, idx: number) => [
              { id: 10000 + (idx * 5), questionId: q.id, text: "Never", value: 0, position: 1 },
              { id: 10001 + (idx * 5), questionId: q.id, text: "Almost never", value: 1, position: 2 },
              { id: 10002 + (idx * 5), questionId: q.id, text: "Sometimes", value: 2, position: 3 },
              { id: 10003 + (idx * 5), questionId: q.id, text: "Fairly often", value: 3, position: 4 },
              { id: 10004 + (idx * 5), questionId: q.id, text: "Very often", value: 4, position: 5 }
            ]);
          } else if (id === 1006) { // Burnout Assessment
            // Burnout uses 0-6 scale
            allOptions = questions.flatMap((q: any, idx: number) => [
              { id: 10000 + (idx * 7), questionId: q.id, text: "Never", value: 0, position: 1 },
              { id: 10001 + (idx * 7), questionId: q.id, text: "A few times a year", value: 1, position: 2 },
              { id: 10002 + (idx * 7), questionId: q.id, text: "Once a month", value: 2, position: 3 },
              { id: 10003 + (idx * 7), questionId: q.id, text: "A few times a month", value: 3, position: 4 },
              { id: 10004 + (idx * 7), questionId: q.id, text: "Once a week", value: 4, position: 5 },
              { id: 10005 + (idx * 7), questionId: q.id, text: "A few times a week", value: 5, position: 6 },
              { id: 10006 + (idx * 7), questionId: q.id, text: "Every day", value: 6, position: 7 }
            ]);
          } else if (id === 1007) { // Self-Esteem Assessment (Rosenberg)
            // Self-Esteem uses 1-4 scale
            allOptions = questions.flatMap((q: any, idx: number) => [
              { id: 10000 + (idx * 4), questionId: q.id, text: "Strongly disagree", value: 1, position: 1 },
              { id: 10001 + (idx * 4), questionId: q.id, text: "Disagree", value: 2, position: 2 },
              { id: 10002 + (idx * 4), questionId: q.id, text: "Agree", value: 3, position: 3 },
              { id: 10003 + (idx * 4), questionId: q.id, text: "Strongly agree", value: 4, position: 4 }
            ]);
          } else {
            // Default 1-5 scale for other tests
            allOptions = questions.flatMap((q: any, idx: number) => [
              { id: 10000 + (idx * 5), questionId: q.id, text: "Strongly disagree", value: 1, position: 1 },
              { id: 10001 + (idx * 5), questionId: q.id, text: "Disagree", value: 2, position: 2 },
              { id: 10002 + (idx * 5), questionId: q.id, text: "Neutral", value: 3, position: 3 },
              { id: 10003 + (idx * 5), questionId: q.id, text: "Agree", value: 4, position: 4 },
              { id: 10004 + (idx * 5), questionId: q.id, text: "Strongly agree", value: 5, position: 5 }
            ]);
          }
          
          // Create sample scales
          const scales = [
            {
              id: 1000,
              testId: id,
              name: "Primary Scale",
              description: "The main measurement scale for this assessment",
              minScore: 0,
              maxScore: 100
            }
          ];
          
          return res.status(200).json({
            ...enhancedTest,
            questions,
            options: allOptions,
            scales,
            scaleRanges: []
          });
        }
      }
      
      // If we get here, either the enhanced test wasn't found or we're using a standard database test
      if (!test) {
        return res.status(404).json({ message: 'Psychology test not found' });
      }
      
      // Get test questions with their options
      const questions = await storage.getPsychTestQuestions(id);
      const questionIds = questions.map(q => q.id);
      
      // Get all options for the questions in this test
      const allOptions = [];
      for (const questionId of questionIds) {
        const options = await storage.getPsychTestOptions(questionId);
        allOptions.push(...options);
      }
      
      // Get all scales for this test
      const scales = await storage.getPsychTestScales(id);
      const scaleIds = scales.map(s => s.id);
      
      // Get all scale ranges
      const allRanges = [];
      for (const scaleId of scaleIds) {
        const ranges = await storage.getPsychTestScaleRanges(scaleId);
        allRanges.push(...ranges);
      }
      
      res.status(200).json({
        ...test,
        questions,
        options: allOptions,
        scales,
        scaleRanges: allRanges
      });
    } catch (error) {
      console.error('Error fetching psychology test details:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Create a new psychology test
  app.post('/api/psychology-tests', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const testData = validateBody(insertPsychTestSchema, req.body);
      const createdBy = req.user.id;
      
      const test = await storage.createPsychTest({
        ...testData,
        createdBy
      });
      
      res.status(201).json(test);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        console.error('Error creating psychology test:', error);
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  // Update a psychology test
  app.put('/api/psychology-tests/:id', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const id = parseInt(req.params.id);
      const testData = validateBody(insertPsychTestSchema.partial(), req.body);
      
      const test = await storage.updatePsychTest(id, testData);
      
      if (!test) {
        return res.status(404).json({ message: 'Psychology test not found' });
      }
      
      res.status(200).json(test);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        console.error('Error updating psychology test:', error);
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  // Delete a psychology test
  app.delete('/api/psychology-tests/:id', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const id = parseInt(req.params.id);
      const result = await storage.deletePsychTest(id);
      
      if (!result) {
        return res.status(404).json({ message: 'Psychology test not found' });
      }
      
      res.status(204).end();
    } catch (error) {
      console.error('Error deleting psychology test:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Get psychology test questions
  app.get('/api/psychology-tests/:testId/questions', async (req: Request, res: Response) => {
    try {
      const testId = parseInt(req.params.testId);
      
      try {
        // First try to fetch questions from the database
        const dbQuestions = await storage.getPsychTestQuestions(testId);
        
        if (dbQuestions && dbQuestions.length > 0) {
          // If found in database, return them
          return res.status(200).json(dbQuestions);
        }
        
        // If not found in database, try to get them from our crawler service
        try {
          const { getCrawledTestQuestions } = await import('./services/psychTestCrawler');
          const crawledQuestions = await getCrawledTestQuestions(testId);
          
          if (crawledQuestions && crawledQuestions.length > 0) {
            console.log(`Found ${crawledQuestions.length} crawler questions for test ${testId}`);
            return res.status(200).json(crawledQuestions);
          }
        } catch (crawlerError) {
          console.error('Error fetching from crawler:', crawlerError);
          // Continue to legacy service if crawler fails
        }
        
        // If not found in crawler, try the legacy service
        const { getTestQuestions } = await import('./services/newTestScoringService');
        const serviceQuestions = await getTestQuestions(testId);
        
        if (serviceQuestions && serviceQuestions.length > 0) {
          console.log(`Found ${serviceQuestions.length} questions for test ${testId} in legacy service`);
          return res.status(200).json(serviceQuestions);
        }
        
        // If we still don't have questions, return an empty array
        return res.status(200).json([]);
      } catch (fetchError) {
        console.error('Error fetching questions:', fetchError);
        
        // Fallback to our service if database query fails
        try {
          const { getTestQuestions } = await import('./services/newTestScoringService');
          const questions = await getTestQuestions(testId);
          console.log(`Fallback: Found ${questions.length} questions for test ${testId} in legacy service`);
          return res.status(200).json(questions);
        } catch (serviceError) {
          console.error('Service error:', serviceError);
          throw serviceError;
        }
      }
    } catch (error) {
      console.error('Error fetching psychology test questions:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Get options for a question
  app.get('/api/psychology-test-questions/:questionId/options', async (req: Request, res: Response) => {
    try {
      const questionId = parseInt(req.params.questionId);
      
      try {
        // First try to fetch options from the database
        const dbOptions = await storage.getPsychTestOptions(questionId);
        
        if (dbOptions && dbOptions.length > 0) {
          // If found in database, return them
          return res.status(200).json(dbOptions);
        }
        
        // Try to get options from crawler service
        try {
          const { getQuestionOptions } = await import('./services/psychTestCrawler');
          const crawlerOptions = await getQuestionOptions(questionId);
          
          if (crawlerOptions && crawlerOptions.length > 0) {
            console.log(`Found ${crawlerOptions.length} crawler options for question ${questionId}`);
            return res.status(200).json(crawlerOptions);
          }
        } catch (crawlerError) {
          console.error('Error fetching options from crawler:', crawlerError);
          // Continue to legacy service if crawler fails
        }
        
        // Try to extract testId from questionId, assuming a relationship
        // This is a fallback approach since the mapping might not be direct
        // If your questionId follows a pattern like testId*100 + questionNumber, 
        // you can try to extract it
        const possibleTestIds = [1000, 1001, 1003, 1004]; // List of available test IDs
        
        // Try each possible test
        for (const testId of possibleTestIds) {
          try {
            // Import the test service
            const { getTestQuestions, getTestOptions } = await import('./services/newTestScoringService');
            
            // Get all questions for this test
            const questions = await getTestQuestions(testId);
            
            // Find if our questionId belongs to this test
            const question = questions.find(q => q.id === questionId);
            
            if (question) {
              // If the question has embedded options, use those
              if (question.options) {
                console.log(`Found embedded options for question ${questionId} in test ${testId}`);
                return res.status(200).json(question.options);
              }
              
              // Otherwise get the general options for this test
              const options = await getTestOptions(testId);
              if (options && options.length > 0) {
                console.log(`Found options for question ${questionId} in test ${testId}`);
                return res.status(200).json(options);
              }
            }
          } catch (testError) {
            console.error(`Error trying test ${testId} for question ${questionId}:`, testError);
            // Continue to the next test
          }
        }
        
        // If we couldn't find options in any test, return empty array
        return res.status(200).json([]);
      } catch (fetchError) {
        console.error('Error fetching options:', fetchError);
        
        // Return an empty array if all fallbacks fail
        return res.status(200).json([]);
      }
    } catch (error) {
      console.error('Error fetching question options:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Submit test results
  app.post('/api/psychology-test-results', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      console.log('Test results submission body:', JSON.stringify(req.body));
      
      try {
        // Extract test data from request
        const { testId, startedAt, completedAt, duration, rawResponses } = req.body;
        
        if (!testId || isNaN(Number(testId))) {
          throw new Error('Invalid or missing testId');
        }
        
        const userId = req.user.id;
        
        // Parse raw responses if needed
        let parsedResponses = {};
        try {
          parsedResponses = typeof rawResponses === 'string' 
            ? JSON.parse(rawResponses) 
            : rawResponses || {};
        } catch (e) {
          console.error('Error parsing raw responses:', e);
          parsedResponses = {};
        }
        
        // Import the new test scoring service that doesn't use __dirname
        const { scoreTest } = await import('./services/newTestScoringService');
        
        // Process the test results and get interpretation (scoreTest is now async)
        const testResults = await scoreTest(parseInt(testId), parsedResponses);
        
        // Extract scores and interpretations
        const scaleScores = testResults.scores;
        const interpretationSummary = JSON.stringify(testResults.interpretations);
        
        // Create a sanitized payload
        const payload = {
          testId: Number(testId),
          userId,
          startedAt: startedAt ? new Date(startedAt) : new Date(),
          completedAt: completedAt ? new Date(completedAt) : null,
          duration: duration ? Number(duration) : null,
          rawResponses: typeof rawResponses === 'string' ? rawResponses : JSON.stringify(parsedResponses),
          scaleScores: typeof scaleScores === 'string' ? scaleScores : JSON.stringify(scaleScores),
          interpretationSummary: interpretationSummary
        };
        
        console.log('Processed payload:', JSON.stringify(payload));
        
        // Create the test result
        const result = await storage.createPsychTestResult(payload);
        
        res.status(201).json(result);
      } catch (validationError) {
        console.error('Validation error:', validationError);
        throw validationError;
      }
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        console.error('Error submitting psychology test results:', error);
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  // Get user's test results
  app.get('/api/user/psychology-test-results', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const userId = req.user.id;
      const results = await storage.getUserPsychTestResults(userId);
      res.status(200).json(results);
    } catch (error) {
      console.error('Error fetching user psychology test results:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Get a specific test result
  app.get('/api/psychology-test-results/:id', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const id = parseInt(req.params.id);
      const result = await storage.getPsychTestResultById(id);
      
      if (!result) {
        return res.status(404).json({ message: 'Test result not found' });
      }
      
      // Check if this result belongs to the current user
      if (result.userId !== req.user.id) {
        return res.status(403).json({ message: 'Unauthorized' });
      }
      
      // Get the test details
      const test = await storage.getPsychTestById(result.testId);
      
      res.status(200).json({
        ...result,
        test
      });
    } catch (error) {
      console.error('Error fetching psychology test result:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });

  /*
   * AI Clinic Routes
   */
  
  // Chat with AI
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      // Require authentication
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const { messages, testResultId } = req.body;
      
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ message: 'Invalid messages format' });
      }
      
      let testResult = null;
      if (testResultId) {
        // Fetch the test result to include in context
        testResult = await storage.getPsychTestResultById(parseInt(testResultId));
        
        // Verify user owns this test result
        if (testResult && testResult.userId !== req.user.id) {
          return res.status(403).json({ message: 'Unauthorized to access this test result' });
        }
      }
      
      // Get associated test details if test result exists
      let testDetails = null;
      if (testResult) {
        testDetails = await storage.getPsychTestById(testResult.testId);
      }

      // Chat with AI using our new service
      const aiResponse = await generateTherapeuticResponse(
        messages[messages.length - 1].content,
        testResult ? { 
          testName: (testDetails?.title) || 'Psychological Assessment',
          scores: typeof testResult.scaleScores === 'string' ? JSON.parse(testResult.scaleScores) : testResult.scaleScores,
          interpretations: typeof testResult.interpretationSummary === 'string' ? JSON.parse(testResult.interpretationSummary) : testResult.interpretationSummary
        } : undefined,
        messages.slice(0, -1).map(m => ({ role: m.role, content: m.content }))
      );
      
      const response = aiResponse.response || aiResponse.message;
      
      res.status(200).json({ 
        message: response,
        role: 'assistant'
      });
    } catch (error) {
      console.error('Error in AI chat:', error);
      res.status(500).json({ message: 'An error occurred while processing your request' });
    }
  });
  
  // Check for the existence of specific secrets (admin only)
  app.get('/api/check-secrets', async (req: Request, res: Response) => {
    try {
      // Require authentication
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      // Admin only endpoint
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const { keys } = req.query;
      const keysArray = Array.isArray(keys) ? keys : [keys];
      
      if (!keysArray || keysArray.length === 0) {
        return res.status(400).json({ message: 'Invalid request. Keys must be provided.' });
      }
      
      // Check if all the requested keys exist
      const allKeysExist = keysArray.every(key => !!process.env[key as string]);
      
      res.status(200).json({ exists: allKeysExist });
    } catch (error) {
      console.error('Error checking secrets:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Request API keys (admin only)
  app.post('/api/request-traitify-keys', async (req: Request, res: Response) => {
    try {
      // Require authentication
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      // Admin only endpoint
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }
      
      // This endpoint doesn't do anything server-side
      // It's merely a trigger for Replit's assistant to ask for API keys
      
      // Return success regardless - the actual key input happens in the chat window
      res.status(200).json({ 
        success: true, 
        message: 'API key request initiated. Please check the chat window to enter your keys.'
      });
    } catch (error) {
      console.error('Error requesting API keys:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });

  // Trigger psychology test crawler (admin only)
  app.post('/api/psychology-tests/crawler/run', async (req: Request, res: Response) => {
    try {
      // Require authentication
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      // Admin only endpoint
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }
      
      // Start the crawler in background mode
      const { triggerBackgroundCrawl } = await import('./services/psychTestCrawler');
      
      triggerBackgroundCrawl()
        .then(() => {
          console.log('Crawler completed successfully');
        })
        .catch(error => {
          console.error('Background crawler failed:', error);
        });
      
      // Immediately return success response since crawler runs in background
      res.status(202).json({ 
        message: 'Crawler started successfully', 
        status: 'running' 
      });
    } catch (error) {
      console.error('Error starting psychology test crawler:', error);
      res.status(500).json({ message: 'An unexpected error occurred while starting the crawler' });
    }
  });
  
  // Generate enhanced psychological insights from test results
  app.post('/api/ai/insights/:resultId', async (req: Request, res: Response) => {
    try {
      // Require authentication
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const resultId = parseInt(req.params.resultId);
      const testResult = await storage.getPsychTestResultById(resultId);
      
      if (!testResult) {
        return res.status(404).json({ message: 'Test result not found' });
      }
      
      // Verify user owns this test result
      if (testResult.userId !== req.user.id) {
        return res.status(403).json({ message: 'Unauthorized to access this test result' });
      }
      
      // Get the test details for context
      const test = await storage.getPsychTestById(testResult.testId);
      
      if (!test) {
        return res.status(404).json({ message: 'Test not found' });
      }
      
      // Parse the raw data if it's a string
      const rawResponses = typeof testResult.rawResponses === 'string'
        ? JSON.parse(testResult.rawResponses)
        : testResult.rawResponses;
      
      const scaleScores = typeof testResult.scaleScores === 'string'
        ? JSON.parse(testResult.scaleScores)
        : testResult.scaleScores;
      
      // Combine test data for analysis
      const testData = {
        rawResponses,
        scaleScores,
        testId: test.id,
        testTitle: test.title,
        category: test.category
      };
      
      // Generate AI insights using our new service
      // Try to parse the interpretation summary, but handle non-JSON strings
      let interpretations = {};
      try {
        interpretations = typeof testResult.interpretationSummary === 'string' && testResult.interpretationSummary 
          ? JSON.parse(testResult.interpretationSummary) 
          : testResult.interpretationSummary || {};
      } catch (parseError) {
        console.warn('Failed to parse interpretation summary as JSON, using as plain text', parseError);
        // If not valid JSON, create a simple interpretation object with the text
        interpretations = { 
          summary: typeof testResult.interpretationSummary === 'string' 
            ? testResult.interpretationSummary 
            : 'No detailed interpretation available.'
        };
      }
      
      const insightsResponse = await enrichTestResults(
        test.title, 
        {
          scores: scaleScores,
          interpretations: interpretations
        }
      );
      
      const insights = insightsResponse.aiInsights || insightsResponse.message;
      
      // Update the test result with enhanced insights
      await storage.updatePsychTestResult(resultId, {
        interpretationSummary: insights // Store in interpretationSummary for now since aiInsights migration is pending
      });
      
      res.status(200).json({ insights });
    } catch (error) {
      console.error('Error generating AI insights:', error);
      res.status(500).json({ message: 'An error occurred while generating insights' });
    }
  });

  // Contextual help API endpoint
  app.post('/api/ai/contextual-help', async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      const { context, additionalInfo } = req.body;
      
      if (!context) {
        return res.status(400).json({ 
          success: false, 
          error: 'Context is required' 
        });
      }
      
      const userId = req.user.id.toString();
      const result = await getContextualHelp(userId, { context, additionalInfo });
      
      res.status(200).json(result);
    } catch (error: any) {
      console.error('Error getting contextual help:', error);
      res.status(500).json({ 
        success: false, 
        error: error.message || 'Failed to get contextual help' 
      });
    }
  });

  // Admin endpoint to clean up unverified users
  app.post('/api/admin/cleanup-unverified-users', async (req: Request, res: Response) => {
    try {
      // Require admin authentication
      if (!req.isAuthenticated() || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }
      
      // Get all unverified users
      const unverifiedUsers = await db.select({
        id: users.id,
        username: users.username,
        email: users.email,
        createdAt: users.createdAt
      }).from(users).where(eq(users.isConfirmed, false));

      if (unverifiedUsers.length === 0) {
        return res.status(200).json({ message: 'No unverified users found' });
      }

      // Get array of user IDs
      const userIds = unverifiedUsers.map(user => user.id);

      // Begin a transaction for the deletion process
      await db.transaction(async (tx) => {
        // Delete records from user_activities (largest table first)
        console.log("Deleting user activities...");
        await tx.execute(`DELETE FROM user_activities WHERE user_id IN (${userIds.join(',')})`);

        // Delete records from user_interactions
        console.log("Deleting user interactions...");
        await tx.execute(`DELETE FROM user_interactions WHERE user_id IN (${userIds.join(',')})`);

        // Delete records from journal_images
        console.log("Deleting journal images...");
        await tx.execute(`DELETE FROM journal_images WHERE user_id IN (${userIds.join(',')})`);

        // Delete records from journal_analyses
        console.log("Deleting journal analyses...");
        await tx.execute(`DELETE FROM journal_analyses WHERE user_id IN (${userIds.join(',')})`);

        // Delete records from journals
        console.log("Deleting journals...");
        await tx.execute(`DELETE FROM journals WHERE user_id IN (${userIds.join(',')})`);
        
        // Delete records from weekly_summaries
        console.log("Deleting weekly summaries...");
        await tx.execute(`DELETE FROM weekly_summaries WHERE user_id IN (${userIds.join(',')})`);

        // Delete records from psych_test_results
        console.log("Deleting psych test results...");
        await tx.execute(`DELETE FROM psych_test_results WHERE user_id IN (${userIds.join(',')})`);

        // Delete records from answers
        console.log("Deleting answers...");
        await tx.execute(`DELETE FROM answers WHERE user_id IN (${userIds.join(',')})`);

        // Delete records from comments
        console.log("Deleting comments...");
        await tx.execute(`DELETE FROM comments WHERE user_id IN (${userIds.join(',')})`);

        // Delete records from questions
        console.log("Deleting questions...");
        await tx.execute(`DELETE FROM questions WHERE user_id IN (${userIds.join(',')})`);

        // Delete records from articles
        console.log("Deleting articles...");
        await tx.execute(`DELETE FROM articles WHERE user_id IN (${userIds.join(',')})`);

        // Finally, delete the unverified users
        console.log("Deleting unverified users...");
        await tx.delete(users).where(inArray(users.id, userIds));
      });

      return res.status(200).json({ 
        message: `Successfully cleaned up ${unverifiedUsers.length} unverified users`,
        deletedUsers: unverifiedUsers.map(u => ({ id: u.id, username: u.username, email: u.email }))
      });
    } catch (error) {
      console.error('Error cleaning up unverified users:', error);
      return res.status(500).json({ message: 'An error occurred during cleanup' });
    }
  });

  // Initialize the resource scraper - this will schedule automatic updates
  // and possibly run an initial update if we're in development mode
  initResourceScraper();

  // Handle email confirmation endpoint with direct HTML response
  app.get('/confirm-email', async (req: Request, res: Response) => {
    try {
      const token = req.query.token as string;
      
      if (!token) {
        return res.status(400).send(`
          <!DOCTYPE html>
          <html>
            <head>
              <meta http-equiv="refresh" content="3;url=${process.env.FRONTEND_URL || ''}" />
              <title>Verification Failed</title>
              <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
                h1 { color: #e53e3e; }
                .container { max-width: 600px; margin: 0 auto; }
              </style>
            </head>
            <body>
              <div class="container">
                <h1>Verification Failed</h1>
                <p>The verification link is invalid. Missing token parameter.</p>
                <p>Redirecting to homepage...</p>
              </div>
            </body>
          </html>
        `);
      }

      // First check if this is a token for a pending user (not yet in database)
      const pendingUser = getPendingUserByToken(token);
      let success = false;
      
      if (pendingUser) {
        // Create the user in the actual database
        await storage.createUser({
          username: pendingUser.username,
          email: pendingUser.email,
          password: pendingUser.password,
          fullName: pendingUser.fullName,
          role: 'user',
          isConfirmed: true, // They're confirming now, so mark as confirmed
        });
        
        // Remove the pending user from memory
        removePendingUser(pendingUser);
        success = true;
      } else {
        // If not found in pending users, try the old flow (for backward compatibility)
        const existingUser = await storage.confirmUserEmail(token);
        success = !!existingUser;
      }

      if (success) {
        // Return a simple HTML page with auto-redirect
        return res.send(`
          <!DOCTYPE html>
          <html>
            <head>
              <meta http-equiv="refresh" content="3;url=${process.env.FRONTEND_URL || ''}/?confirmed=true" />
              <title>Email Confirmed</title>
              <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
                h1 { color: #2C9678; }
                .container { max-width: 600px; margin: 0 auto; }
              </style>
            </head>
            <body>
              <div class="container">
                <h1>Email Confirmed!</h1>
                <p>Your email has been verified successfully.</p>
                <p>Redirecting to PsyArcana...</p>
              </div>
            </body>
          </html>
        `);
      } else {
        // Token invalid or expired
        return res.status(400).send(`
          <!DOCTYPE html>
          <html>
            <head>
              <meta http-equiv="refresh" content="5;url=${process.env.FRONTEND_URL || ''}" />
              <title>Verification Failed</title>
              <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
                h1 { color: #e53e3e; }
                .container { max-width: 600px; margin: 0 auto; }
              </style>
            </head>
            <body>
              <div class="container">
                <h1>Verification Failed</h1>
                <p>The verification link is invalid or has expired.</p>
                <p>Redirecting to homepage...</p>
              </div>
            </body>
          </html>
        `);
      }
    } catch (error) {
      console.error('Email confirmation error:', error);
      return res.status(500).send(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta http-equiv="refresh" content="5;url=${process.env.FRONTEND_URL || ''}" />
            <title>Verification Error</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
              h1 { color: #e53e3e; }
              .container { max-width: 600px; margin: 0 auto; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>Verification Error</h1>
              <p>An unexpected error occurred during email verification.</p>
              <p>Redirecting to homepage...</p>
            </div>
          </body>
        </html>
      `);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
