import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertJournalSchema, insertQuestionSchema, insertAnswerSchema, insertArticleSchema, insertCommunitySchema, insertResourceSchema, insertCommentSchema } from "@shared/schema";
import { z } from "zod";

// Helper function to validate request body
function validateBody<T extends z.ZodType>(schema: T, body: unknown): z.infer<T> {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new Error(`Invalid request body: ${result.error.message}`);
  }
  return result.data;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup API routes
  
  /*
   * Auth Routes
   */
  app.post('/api/auth/register', async (req: Request, res: Response) => {
    try {
      const userData = validateBody(insertUserSchema, req.body);
      
      // Check if user already exists
      const existingUserByEmail = await storage.getUserByEmail(userData.email);
      if (existingUserByEmail) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      
      const existingUserByUsername = await storage.getUserByUsername(userData.username);
      if (existingUserByUsername) {
        return res.status(400).json({ message: 'Username already taken' });
      }
      
      // In a real app, we would hash the password here
      const user = await storage.createUser(userData);
      
      // Don't return the password
      const { password, ...userWithoutPassword } = user;
      
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'An unexpected error occurred' });
      }
    }
  });
  
  app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
      }
      
      // Check if user exists
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      
      // In a real app, we would compare hashed passwords
      if (user.password !== password) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      
      // Don't return the password
      const { password: _, ...userWithoutPassword } = user;
      
      res.status(200).json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: 'An unexpected error occurred' });
    }
  });
  
  app.get('/api/auth/me', async (req: Request, res: Response) => {
    // In a real app, we would get the user ID from the JWT
    // For now, return a 401 to simulate not being logged in
    res.status(401).json({ message: 'Not authenticated' });
  });
  
  app.post('/api/auth/logout', async (_req: Request, res: Response) => {
    // In a real app, we would invalidate the JWT or session
    res.status(200).json({ message: 'Logged out successfully' });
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
