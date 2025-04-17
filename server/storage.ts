import {
  User, InsertUser, users,
  Journal, InsertJournal, journals,
  Question, InsertQuestion, questions,
  Answer, InsertAnswer, answers,
  Article, InsertArticle, articles,
  Community, InsertCommunity, communities,
  Resource, InsertResource, resources,
  Comment, InsertComment, comments
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

export interface IStorage {
  // Session store
  sessionStore: session.Store;
  
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined>;
  
  // Journal operations
  getJournals(limit?: number, offset?: number): Promise<Journal[]>;
  getJournalById(id: number): Promise<Journal | undefined>;
  getUserJournals(userId: number): Promise<Journal[]>;
  createJournal(journal: InsertJournal & { userId: number }): Promise<Journal>;
  updateJournal(id: number, journal: Partial<InsertJournal>): Promise<Journal | undefined>;
  deleteJournal(id: number): Promise<boolean>;
  
  // Question operations
  getQuestions(limit?: number, offset?: number): Promise<Question[]>;
  getQuestionById(id: number): Promise<Question | undefined>;
  getUserQuestions(userId: number): Promise<Question[]>;
  createQuestion(question: InsertQuestion & { userId: number }): Promise<Question>;
  updateQuestion(id: number, question: Partial<InsertQuestion>): Promise<Question | undefined>;
  deleteQuestion(id: number): Promise<boolean>;
  
  // Answer operations
  getAnswersByQuestionId(questionId: number): Promise<Answer[]>;
  createAnswer(answer: InsertAnswer & { userId: number }): Promise<Answer>;
  updateAnswer(id: number, answer: Partial<InsertAnswer>): Promise<Answer | undefined>;
  deleteAnswer(id: number): Promise<boolean>;
  
  // Article operations
  getArticles(limit?: number, offset?: number): Promise<Article[]>;
  getArticleById(id: number): Promise<Article | undefined>;
  getUserArticles(userId: number): Promise<Article[]>;
  createArticle(article: InsertArticle & { userId: number }): Promise<Article>;
  updateArticle(id: number, article: Partial<InsertArticle>): Promise<Article | undefined>;
  deleteArticle(id: number): Promise<boolean>;
  
  // Community operations
  getCommunities(limit?: number, offset?: number): Promise<Community[]>;
  getCommunityById(id: number): Promise<Community | undefined>;
  createCommunity(community: InsertCommunity & { creatorId: number }): Promise<Community>;
  updateCommunity(id: number, community: Partial<InsertCommunity>): Promise<Community | undefined>;
  deleteCommunity(id: number): Promise<boolean>;
  
  // Resource operations
  getResources(limit?: number, offset?: number): Promise<Resource[]>;
  getResourceById(id: number): Promise<Resource | undefined>;
  createResource(resource: InsertResource & { contributorId: number }): Promise<Resource>;
  updateResource(id: number, resource: Partial<InsertResource>): Promise<Resource | undefined>;
  deleteResource(id: number): Promise<boolean>;
  
  // Comment operations
  getCommentsByTarget(targetType: string, targetId: number): Promise<Comment[]>;
  createComment(comment: InsertComment & { userId: number }): Promise<Comment>;
  updateComment(id: number, comment: Partial<InsertComment>): Promise<Comment | undefined>;
  deleteComment(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  sessionStore: session.Store;
  
  private users: Map<number, User>;
  private journals: Map<number, Journal>;
  private questions: Map<number, Question>;
  private answers: Map<number, Answer>;
  private articles: Map<number, Article>;
  private communities: Map<number, Community>;
  private resources: Map<number, Resource>;
  private comments: Map<number, Comment>;
  
  private userId: number;
  private journalId: number;
  private questionId: number;
  private answerId: number;
  private articleId: number;
  private communityId: number;
  private resourceId: number;
  private commentId: number;
  
  constructor() {
    // Initialize the session store
    const MemoryStore = createMemoryStore(session);
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000 // Prune expired sessions every 24h
    });
    
    this.users = new Map();
    this.journals = new Map();
    this.questions = new Map();
    this.answers = new Map();
    this.articles = new Map();
    this.communities = new Map();
    this.resources = new Map();
    this.comments = new Map();
    
    this.userId = 1;
    this.journalId = 1;
    this.questionId = 1;
    this.answerId = 1;
    this.articleId = 1;
    this.communityId = 1;
    this.resourceId = 1;
    this.commentId = 1;
    
    // Initialize with sample data
    this.seedData();
  }
  
  // Helper method to seed initial data
  private seedData() {
    // Create sample admin user
    const adminUser: InsertUser = {
      username: "admin",
      email: "admin@psychexchange.com",
      password: "password", // In a real app, this would be hashed
      fullName: "Admin User",
      role: "admin"
    };
    this.createUser(adminUser);
    
    // More seed data could be added here
  }
  
  /* User Operations */
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase()
    );
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase()
    );
  }
  
  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userId++;
    const now = new Date();
    
    const user: User = {
      ...insertUser,
      id,
      createdAt: now
    };
    
    this.users.set(id, user);
    return user;
  }
  
  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = {
      ...user,
      ...userData
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }
  
  /* Journal Operations */
  async getJournals(limit: number = 10, offset: number = 0): Promise<Journal[]> {
    return Array.from(this.journals.values())
      .filter(journal => journal.visibility === "public")
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(offset, offset + limit);
  }
  
  async getJournalById(id: number): Promise<Journal | undefined> {
    return this.journals.get(id);
  }
  
  async getUserJournals(userId: number): Promise<Journal[]> {
    return Array.from(this.journals.values())
      .filter(journal => journal.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async createJournal(journalData: InsertJournal & { userId: number }): Promise<Journal> {
    const id = this.journalId++;
    const now = new Date();
    
    const journal: Journal = {
      ...journalData,
      id,
      views: 0,
      likes: 0,
      createdAt: now
    };
    
    this.journals.set(id, journal);
    return journal;
  }
  
  async updateJournal(id: number, journalData: Partial<InsertJournal>): Promise<Journal | undefined> {
    const journal = this.journals.get(id);
    if (!journal) return undefined;
    
    const updatedJournal = {
      ...journal,
      ...journalData
    };
    
    this.journals.set(id, updatedJournal);
    return updatedJournal;
  }
  
  async deleteJournal(id: number): Promise<boolean> {
    return this.journals.delete(id);
  }
  
  /* Question Operations */
  async getQuestions(limit: number = 10, offset: number = 0): Promise<Question[]> {
    return Array.from(this.questions.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(offset, offset + limit);
  }
  
  async getQuestionById(id: number): Promise<Question | undefined> {
    return this.questions.get(id);
  }
  
  async getUserQuestions(userId: number): Promise<Question[]> {
    return Array.from(this.questions.values())
      .filter(question => question.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async createQuestion(questionData: InsertQuestion & { userId: number }): Promise<Question> {
    const id = this.questionId++;
    const now = new Date();
    
    const question: Question = {
      ...questionData,
      id,
      views: 0,
      upvotes: 0,
      downvotes: 0,
      createdAt: now
    };
    
    this.questions.set(id, question);
    return question;
  }
  
  async updateQuestion(id: number, questionData: Partial<InsertQuestion>): Promise<Question | undefined> {
    const question = this.questions.get(id);
    if (!question) return undefined;
    
    const updatedQuestion = {
      ...question,
      ...questionData
    };
    
    this.questions.set(id, updatedQuestion);
    return updatedQuestion;
  }
  
  async deleteQuestion(id: number): Promise<boolean> {
    return this.questions.delete(id);
  }
  
  /* Answer Operations */
  async getAnswersByQuestionId(questionId: number): Promise<Answer[]> {
    return Array.from(this.answers.values())
      .filter(answer => answer.questionId === questionId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async createAnswer(answerData: InsertAnswer & { userId: number }): Promise<Answer> {
    const id = this.answerId++;
    const now = new Date();
    
    const answer: Answer = {
      ...answerData,
      id,
      upvotes: 0,
      downvotes: 0,
      isAccepted: false,
      isExpertAnswer: false,
      createdAt: now
    };
    
    this.answers.set(id, answer);
    return answer;
  }
  
  async updateAnswer(id: number, answerData: Partial<InsertAnswer>): Promise<Answer | undefined> {
    const answer = this.answers.get(id);
    if (!answer) return undefined;
    
    const updatedAnswer = {
      ...answer,
      ...answerData
    };
    
    this.answers.set(id, updatedAnswer);
    return updatedAnswer;
  }
  
  async deleteAnswer(id: number): Promise<boolean> {
    return this.answers.delete(id);
  }
  
  /* Article Operations */
  async getArticles(limit: number = 10, offset: number = 0): Promise<Article[]> {
    return Array.from(this.articles.values())
      .filter(article => article.visibility === "public")
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(offset, offset + limit);
  }
  
  async getArticleById(id: number): Promise<Article | undefined> {
    return this.articles.get(id);
  }
  
  async getUserArticles(userId: number): Promise<Article[]> {
    return Array.from(this.articles.values())
      .filter(article => article.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async createArticle(articleData: InsertArticle & { userId: number }): Promise<Article> {
    const id = this.articleId++;
    const now = new Date();
    
    const article: Article = {
      ...articleData,
      id,
      views: 0,
      likes: 0,
      createdAt: now
    };
    
    this.articles.set(id, article);
    return article;
  }
  
  async updateArticle(id: number, articleData: Partial<InsertArticle>): Promise<Article | undefined> {
    const article = this.articles.get(id);
    if (!article) return undefined;
    
    const updatedArticle = {
      ...article,
      ...articleData
    };
    
    this.articles.set(id, updatedArticle);
    return updatedArticle;
  }
  
  async deleteArticle(id: number): Promise<boolean> {
    return this.articles.delete(id);
  }
  
  /* Community Operations */
  async getCommunities(limit: number = 10, offset: number = 0): Promise<Community[]> {
    return Array.from(this.communities.values())
      .sort((a, b) => b.membersCount - a.membersCount)
      .slice(offset, offset + limit);
  }
  
  async getCommunityById(id: number): Promise<Community | undefined> {
    return this.communities.get(id);
  }
  
  async createCommunity(communityData: InsertCommunity & { creatorId: number }): Promise<Community> {
    const id = this.communityId++;
    const now = new Date();
    
    const community: Community = {
      ...communityData,
      id,
      creatorId: communityData.creatorId,
      membersCount: 1,
      createdAt: now
    };
    
    this.communities.set(id, community);
    return community;
  }
  
  async updateCommunity(id: number, communityData: Partial<InsertCommunity>): Promise<Community | undefined> {
    const community = this.communities.get(id);
    if (!community) return undefined;
    
    const updatedCommunity = {
      ...community,
      ...communityData
    };
    
    this.communities.set(id, updatedCommunity);
    return updatedCommunity;
  }
  
  async deleteCommunity(id: number): Promise<boolean> {
    return this.communities.delete(id);
  }
  
  /* Resource Operations */
  async getResources(limit: number = 10, offset: number = 0): Promise<Resource[]> {
    return Array.from(this.resources.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(offset, offset + limit);
  }
  
  async getResourceById(id: number): Promise<Resource | undefined> {
    return this.resources.get(id);
  }
  
  async createResource(resourceData: InsertResource & { contributorId: number }): Promise<Resource> {
    const id = this.resourceId++;
    const now = new Date();
    
    const resource: Resource = {
      ...resourceData,
      id,
      contributorId: resourceData.contributorId,
      views: 0,
      likes: 0,
      createdAt: now
    };
    
    this.resources.set(id, resource);
    return resource;
  }
  
  async updateResource(id: number, resourceData: Partial<InsertResource>): Promise<Resource | undefined> {
    const resource = this.resources.get(id);
    if (!resource) return undefined;
    
    const updatedResource = {
      ...resource,
      ...resourceData
    };
    
    this.resources.set(id, updatedResource);
    return updatedResource;
  }
  
  async deleteResource(id: number): Promise<boolean> {
    return this.resources.delete(id);
  }
  
  /* Comment Operations */
  async getCommentsByTarget(targetType: string, targetId: number): Promise<Comment[]> {
    return Array.from(this.comments.values())
      .filter(comment => comment.targetType === targetType && comment.targetId === targetId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }
  
  async createComment(commentData: InsertComment & { userId: number }): Promise<Comment> {
    const id = this.commentId++;
    const now = new Date();
    
    const comment: Comment = {
      ...commentData,
      id,
      upvotes: 0,
      downvotes: 0,
      createdAt: now
    };
    
    this.comments.set(id, comment);
    return comment;
  }
  
  async updateComment(id: number, commentData: Partial<InsertComment>): Promise<Comment | undefined> {
    const comment = this.comments.get(id);
    if (!comment) return undefined;
    
    const updatedComment = {
      ...comment,
      ...commentData
    };
    
    this.comments.set(id, updatedComment);
    return updatedComment;
  }
  
  async deleteComment(id: number): Promise<boolean> {
    return this.comments.delete(id);
  }
}

export const storage = new MemStorage();
