import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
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
  userInteractions,
  psychTests
} from "@shared/schema";
import { z } from "zod";
import { setupAuth } from "./auth";
import { db } from "./db";
import { eq, and, sql } from "drizzle-orm";
import { chatWithAI, generatePsychologicalInsight, ChatMessage } from "./services/openai";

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
      const interactions = await storage.getUserInteractions(userId, contentType);
      
      res.status(200).json(interactions);
    } catch (error) {
      console.error('Error getting user interactions:', error);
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
      const journal = await storage.getJournalById(id);
      
      if (!journal) {
        return res.status(404).json({ message: 'Journal not found' });
      }
      
      res.status(200).json(journal);
    } catch (error) {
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
      
      res.status(200).json(answers);
    } catch (error) {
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
      
      const articles = await storage.getArticles(limit, offset);
      res.status(200).json(articles);
    } catch (error) {
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.get('/api/articles/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const article = await storage.getArticleById(id);
      
      if (!article) {
        return res.status(404).json({ message: 'Article not found' });
      }
      
      res.status(200).json(article);
    } catch (error) {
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
      
      const resources = await storage.getResources(limit, offset);
      res.status(200).json(resources);
    } catch (error) {
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.get('/api/resources/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const resource = await storage.getResourceById(id);
      
      if (!resource) {
        return res.status(404).json({ message: 'Resource not found' });
      }
      
      res.status(200).json(resource);
    } catch (error) {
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
      
      try {
        // Try to load enhanced test definitions from JSON file
        const fs = require('fs');
        const path = require('path');
        const testDefinitionsPath = path.join(process.cwd(), 'server/data/test_definitions.json');
        
        if (fs.existsSync(testDefinitionsPath)) {
          const testDefsRaw = fs.readFileSync(testDefinitionsPath, 'utf8');
          const testDefs = JSON.parse(testDefsRaw);
          
          if (testDefs && testDefs.tests && Array.isArray(testDefs.tests)) {
            // Convert test definitions into PsychTest objects and add to results
            const enhancedTests = testDefs.tests.map((test: any, index: number) => {
              // Find if we have a matching DB test
              const existingTest = dbTests.find(dbTest => 
                dbTest.title.toLowerCase().includes(test.id.replace(/_/g, ' ')) || 
                test.title.toLowerCase().includes(dbTest.title.toLowerCase())
              );
              
              // Set ID based on existing test or new ID range (1000+)
              const id = existingTest ? existingTest.id : 1000 + index;
              
              return {
                id,
                title: test.title,
                description: test.description,
                instructions: test.instructions || "Follow the on-screen instructions to complete this assessment.",
                coverImage: existingTest?.coverImage || null,
                category: test.category || "personality",
                psychologySchool: test.psychologySchool || null,
                timeToComplete: test.timeToComplete || 10,
                difficulty: test.difficulty || "medium",
                tags: test.tags || [],
                createdBy: existingTest?.createdBy || 1, // Default to admin
                isPublished: true,
                popularity: test.popularity || 0,
                createdAt: existingTest?.createdAt || new Date()
              };
            });
            
            // Merge any that weren't duplicates
            const combinedTests = [...dbTests];
            
            for (const enhancedTest of enhancedTests) {
              if (!dbTests.some(dbTest => dbTest.id === enhancedTest.id)) {
                combinedTests.push(enhancedTest);
              }
            }
            
            return res.status(200).json(combinedTests);
          }
        }
      } catch (importError) {
        console.warn('Failed to load enhanced test definitions:', importError);
        // Fall back to database tests only
      }
      
      res.status(200).json(dbTests);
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
      
      // First try to load from enhanced test definitions
      try {
        // Look for a match in the enhanced test definitions
        const fs = require('fs');
        const path = require('path');
        
        const testDefinitionsPath = path.join(process.cwd(), 'server/data/test_definitions.json');
        const testQuestionsPath = path.join(process.cwd(), 'server/data/test_questions.json');
        
        if (fs.existsSync(testDefinitionsPath)) {
          const testDefsRaw = fs.readFileSync(testDefinitionsPath, 'utf8');
          const testDefs = JSON.parse(testDefsRaw);
          
          if (testDefs && testDefs.tests && Array.isArray(testDefs.tests)) {
            // If we don't have a database test or we're requesting a special ID in the 1000+ range
            if (!test || id >= 1000) {
              // This is an enhanced test that doesn't exist in the database
              // Find the test in our definitions by index (id - 1000)
              const enhancedTestIndex = id - 1000;
              
              if (enhancedTestIndex >= 0 && enhancedTestIndex < testDefs.tests.length) {
                const enhancedTestDef = testDefs.tests[enhancedTestIndex];
                
                // Create a test object from the enhanced definition
                const enhancedTest = {
                  id,
                  title: enhancedTestDef.title,
                  description: enhancedTestDef.description,
                  instructions: enhancedTestDef.instructions || "Follow the on-screen instructions to complete this assessment.",
                  coverImage: null,
                  category: enhancedTestDef.category || "personality",
                  psychologySchool: enhancedTestDef.psychologySchool || null,
                  timeToComplete: enhancedTestDef.timeToComplete || 10,
                  difficulty: enhancedTestDef.difficulty || "medium",
                  tags: enhancedTestDef.tags || [],
                  createdBy: 1, // Default to admin
                  isPublished: true,
                  popularity: enhancedTestDef.popularity || 0,
                  createdAt: new Date()
                };
                
                // Try to load questions for this test
                let questions = [];
                let scales = [];
                let allOptions = [];
                
                if (fs.existsSync(testQuestionsPath)) {
                  const testQuestionsRaw = fs.readFileSync(testQuestionsPath, 'utf8');
                  const testQuestions = JSON.parse(testQuestionsRaw);
                  
                  // Get questions for this specific test
                  if (testQuestions && testQuestions[enhancedTestDef.id]) {
                    questions = testQuestions[enhancedTestDef.id].map((q: any, idx: number) => ({
                      id: 1000 + idx,
                      testId: id,
                      text: q.text,
                      type: "multiple_choice",
                      required: true,
                      position: idx + 1,
                      scale: q.scale || null,
                      dimension: q.dimension || null,
                      reversed: q.reversed || false
                    }));
                    
                    // Create standard options for each question
                    if (enhancedTestDef.id === 'phq_9' || enhancedTestDef.id === 'gad_7') {
                      // Clinical tests use 0-3 scale
                      allOptions = questions.flatMap((q: any, idx: number) => [
                        { id: 10000 + (idx * 4), questionId: q.id, text: "Not at all", value: 0, position: 1 },
                        { id: 10001 + (idx * 4), questionId: q.id, text: "Several days", value: 1, position: 2 },
                        { id: 10002 + (idx * 4), questionId: q.id, text: "More than half the days", value: 2, position: 3 },
                        { id: 10003 + (idx * 4), questionId: q.id, text: "Nearly every day", value: 3, position: 4 }
                      ]);
                    } else if (enhancedTestDef.id === 'big_five') {
                      // Big Five uses 1-5 scale
                      allOptions = questions.flatMap((q: any, idx: number) => [
                        { id: 10000 + (idx * 5), questionId: q.id, text: "Strongly disagree", value: 1, position: 1 },
                        { id: 10001 + (idx * 5), questionId: q.id, text: "Disagree", value: 2, position: 2 },
                        { id: 10002 + (idx * 5), questionId: q.id, text: "Neutral", value: 3, position: 3 },
                        { id: 10003 + (idx * 5), questionId: q.id, text: "Agree", value: 4, position: 4 },
                        { id: 10004 + (idx * 5), questionId: q.id, text: "Strongly agree", value: 5, position: 5 }
                      ]);
                    } else if (enhancedTestDef.id === 'mbti') {
                      // MBTI uses binary choice
                      allOptions = questions.flatMap((q: any, idx: number) => [
                        { id: 10000 + (idx * 2), questionId: q.id, text: "Yes", value: 1, position: 1 },
                        { id: 10001 + (idx * 2), questionId: q.id, text: "No", value: 0, position: 2 }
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
                  }
                }
                
                // Create scales from the test definition
                if (enhancedTestDef.scales && Array.isArray(enhancedTestDef.scales)) {
                  scales = enhancedTestDef.scales.map((s: any, idx: number) => ({
                    id: 1000 + idx,
                    testId: id,
                    name: s.name,
                    description: s.description || s.name,
                    minScore: 0,
                    maxScore: s.questions ? s.questions.length * 5 : 100 // Estimate max score
                  }));
                }
                
                return res.status(200).json({
                  ...enhancedTest,
                  questions,
                  options: allOptions,
                  scales,
                  scaleRanges: [] // No specific ranges for enhanced tests yet
                });
              }
            }
          }
        }
      } catch (enhancedError) {
        console.warn('Error loading enhanced test definition:', enhancedError);
        // Continue to standard database lookup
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
      const questions = await storage.getPsychTestQuestions(testId);
      res.status(200).json(questions);
    } catch (error) {
      console.error('Error fetching psychology test questions:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  // Get options for a question
  app.get('/api/psychology-test-questions/:questionId/options', async (req: Request, res: Response) => {
    try {
      const questionId = parseInt(req.params.questionId);
      const options = await storage.getPsychTestOptions(questionId);
      res.status(200).json(options);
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
        
        // Import the test scoring service
        const { processTestResults, generateInterpretation } = await import('./services/testScoringService');
        
        // Process the test results to get scale scores
        const scaleScores = processTestResults(
          testId.toString(), // Convert to string to match test definition IDs
          parsedResponses
        );
        
        if (scaleScores.error) {
          throw new Error(`Error processing results: ${scaleScores.error}`);
        }
        
        // Generate interpretation
        const interpretationSummary = await generateInterpretation(
          testId.toString(),
          scaleScores,
          parsedResponses
        );
        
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
      
      // Chat with AI
      const response = await chatWithAI(messages, testResult);
      
      res.status(200).json({ 
        message: response,
        role: 'assistant'
      });
    } catch (error) {
      console.error('Error in AI chat:', error);
      res.status(500).json({ message: 'An error occurred while processing your request' });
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
      
      // Generate AI insights
      const insights = await generatePsychologicalInsight(
        test.title, 
        testData, 
        testResult.interpretationSummary || ''
      );
      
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

  const httpServer = createServer(app);
  return httpServer;
}
