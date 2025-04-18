import { pgTable, text, serial, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User model
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name"),
  avatar: text("avatar"),
  bio: text("bio"),
  role: text("role").default("user"), // "user", "moderator", "admin", "expert"
  preferences: json("preferences").default({}),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true
});

// Journal model
export const journals = pgTable("journals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  tags: text("tags").array(),
  visibility: text("visibility").default("public"), // "public", "private", "followers"
  views: integer("views").default(0),
  likes: integer("likes").default(0),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertJournalSchema = createInsertSchema(journals).omit({
  id: true,
  userId: true,
  views: true,
  likes: true,
  createdAt: true
}).extend({
  likes: z.number().optional()
});

// Question model
export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  tags: text("tags").array(),
  category: text("category"),
  views: integer("views").default(0),
  upvotes: integer("upvotes").default(0),
  downvotes: integer("downvotes").default(0),
  status: text("status").default("open"), // "open", "closed", "solved"
  isAnonymous: boolean("is_anonymous").default(false),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
  userId: true,
  views: true,
  upvotes: true,
  downvotes: true,
  createdAt: true
}).extend({
  likes: z.number().optional()
});

// Answer model
export const answers = pgTable("answers", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").notNull(),
  userId: integer("user_id").notNull(),
  content: text("content").notNull(),
  upvotes: integer("upvotes").default(0),
  downvotes: integer("downvotes").default(0),
  isAccepted: boolean("is_accepted").default(false),
  isExpertAnswer: boolean("is_expert_answer").default(false),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertAnswerSchema = createInsertSchema(answers).omit({
  id: true,
  userId: true,
  upvotes: true,
  downvotes: true,
  isAccepted: true,
  createdAt: true
});

// Article model
export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  coverImage: text("cover_image"),
  tags: text("tags").array(),
  category: text("category"),
  type: text("type").default("article"), // "article", "case_study", "research_summary"
  views: integer("views").default(0),
  likes: integer("likes").default(0),
  visibility: text("visibility").default("public"), // "public", "private", "followers"
  createdAt: timestamp("created_at").defaultNow()
});

export const insertArticleSchema = createInsertSchema(articles).omit({
  id: true,
  userId: true,
  views: true,
  likes: true,
  createdAt: true
}).extend({
  likes: z.number().optional()
});

// Community model
export const communities = pgTable("communities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description").notNull(),
  avatar: text("avatar"),
  coverImage: text("cover_image"),
  category: text("category"),
  tags: text("tags").array(),
  creatorId: integer("creator_id").notNull(),
  membersCount: integer("members_count").default(0),
  likes: integer("likes").default(0),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertCommunitySchema = createInsertSchema(communities).omit({
  id: true,
  creatorId: true,
  membersCount: true,
  createdAt: true
}).extend({
  likes: z.number().optional()
});

// Resource model
export const resources = pgTable("resources", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // "book", "article", "video", "podcast", "website", "tool"
  url: text("url"),
  coverImage: text("cover_image"),
  author: text("author"),
  contributorId: integer("contributor_id").notNull(),
  tags: text("tags").array(),
  category: text("category"),
  difficulty: text("difficulty"), // "beginner", "intermediate", "advanced"
  language: text("language"),
  views: integer("views").default(0),
  likes: integer("likes").default(0),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
  contributorId: true,
  views: true,
  likes: true,
  createdAt: true
}).extend({
  likes: z.number().optional()
});

// Comment model
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  content: text("content").notNull(),
  targetType: text("target_type").notNull(), // "journal", "question", "answer", "article", "resource"
  targetId: integer("target_id").notNull(),
  parentId: integer("parent_id"), // For nested comments
  upvotes: integer("upvotes").default(0),
  downvotes: integer("downvotes").default(0),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  userId: true,
  upvotes: true,
  downvotes: true,
  createdAt: true
});

// Define types for easier use
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Journal = typeof journals.$inferSelect;
export type InsertJournal = z.infer<typeof insertJournalSchema>;

export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;

export type Answer = typeof answers.$inferSelect;
export type InsertAnswer = z.infer<typeof insertAnswerSchema>;

export type Article = typeof articles.$inferSelect;
export type InsertArticle = z.infer<typeof insertArticleSchema>;

export type Community = typeof communities.$inferSelect;
export type InsertCommunity = z.infer<typeof insertCommunitySchema>;

export type Resource = typeof resources.$inferSelect;
export type InsertResource = z.infer<typeof insertResourceSchema>;

export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;

// User Interactions (Likes and Saves)
export const userInteractions = pgTable("user_interactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  contentType: text("content_type").notNull(), // 'article', 'journal', 'question', 'resource', 'community'
  contentId: integer("content_id").notNull(),
  interactionType: text("interaction_type").notNull(), // 'like', 'save'
  createdAt: timestamp("created_at").defaultNow()
});

export const insertUserInteractionSchema = createInsertSchema(userInteractions).omit({
  id: true,
  createdAt: true
});

export type UserInteraction = typeof userInteractions.$inferSelect;
export type InsertUserInteraction = z.infer<typeof insertUserInteractionSchema>;
