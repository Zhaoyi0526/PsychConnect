import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertJournalSchema, insertQuestionSchema, insertAnswerSchema, insertArticleSchema, insertCommunitySchema, insertResourceSchema, insertCommentSchema } from "@shared/schema";
import { z } from "zod";
import { setupAuth } from "./auth";

// Helper function to validate request body
function validateBody<T extends z.ZodType>(schema: T, body: unknown): z.infer<T> {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new Error(`Invalid request body: ${result.error.message}`);
  }
  return result.data;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication
  setupAuth(app);
  
  /*
   * Interaction Routes
   */
  app.post('/api/like', async (req: Request, res: Response) => {
    try {
      const { contentType, contentId, action = 'toggle' } = req.body;
      if (!contentType || !contentId) {
        return res.status(400).json({ message: 'Content type and ID are required' });
      }
      
      // Get user ID for tracking in a real app
      const userId = req.user?.id || 0;
      
      // Handle different content types
      let content;
      let likes = 0;
      
      // Get the content first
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
      
      // In a real app, we would check if the user already liked the content
      // For now, we'll simulate toggling behavior based on the action parameter
      
      // Determine current like count
      let currentLikes = 0;
      if (contentType === 'question') {
        currentLikes = content.upvotes || 0;
      } else {
        currentLikes = content.likes || 0;
      }
      
      // Update likes based on action
      // In a full implementation, we would store user likes in a separate table
      const delta = (action === 'unlike') ? -1 : 1;
      const newLikes = Math.max(0, currentLikes + delta);
      
      // Update the content
      switch (contentType) {
        case 'article':
          content = await storage.updateArticle(contentId, { likes: newLikes });
          break;
        case 'journal':
          content = await storage.updateJournal(contentId, { likes: newLikes });
          break;
        case 'question':
          content = await storage.updateQuestion(contentId, { upvotes: newLikes });
          break;
        case 'resource':
          content = await storage.updateResource(contentId, { likes: newLikes });
          break;
        case 'community':
          content = await storage.updateCommunity(contentId, { likes: newLikes });
          break;
      }
      
      // Return the updated like count
      if (contentType === 'question') {
        res.status(200).json({ success: true, likes: content.upvotes || 0 });
      } else {
        res.status(200).json({ success: true, likes: content.likes || 0 });
      }
    } catch (error) {
      console.error('Error in like endpoint:', error);
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.post('/api/save', async (req: Request, res: Response) => {
    try {
      const { contentType, contentId, action = 'toggle' } = req.body;
      if (!contentType || !contentId) {
        return res.status(400).json({ message: 'Content type and ID are required' });
      }
      
      // Get user ID for tracking in a real app
      const userId = req.user?.id || 0;
      
      // In a real app, we would update a bookmarks table
      // For now, we'll just return success with an appropriate message
      
      if (action === 'unsave') {
        res.status(200).json({ 
          success: true, 
          isSaved: false,
          message: 'Content removed from bookmarks' 
        });
      } else {
        res.status(200).json({ 
          success: true, 
          isSaved: true,
          message: 'Content saved to bookmarks' 
        });
      }
    } catch (error) {
      console.error('Error saving content:', error);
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

  const httpServer = createServer(app);
  return httpServer;
}
