import { pgTable, text, serial, integer, boolean, timestamp, json, uuid, date } from "drizzle-orm/pg-core";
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

// Resource model (legacy - keeping for database compatibility)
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
  source: text("source").default("general"), // "general" or "neuropsychology"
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

// ResourceTopic model - new implementation for Top 10 Neuropsychology Resources
export const resourceTopics = pgTable("resource_topics", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  source: text("source").notNull(),
  publishedAt: timestamp("published_at").notNull(),
  summary: text("summary").notNull(),
  typeTag: text("type_tag").notNull(), // 'News', 'Discussion', 'Experiment', 'Event'
  content: text("content").notNull(),
  originalUrl: text("original_url").notNull(),
  fetchedAt: timestamp("fetched_at").defaultNow()
});

export const insertResourceTopicSchema = createInsertSchema(resourceTopics).omit({
  id: true,
  fetchedAt: true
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

export type ResourceTopic = typeof resourceTopics.$inferSelect;
export type InsertResourceTopic = z.infer<typeof insertResourceTopicSchema>;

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

// Psychology Tests

// Test model
export const psychTests = pgTable("psych_tests", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  instructions: text("instructions"),
  coverImage: text("cover_image"),
  category: text("category").notNull(), // e.g. "personality", "cognitive", "emotional", "clinical"
  psychologySchool: text("psychology_school"), // e.g. "cognitive", "psychoanalytic", "behavioral", "humanistic"
  timeToComplete: integer("time_to_complete"), // in minutes
  difficulty: text("difficulty").default("medium"), // "easy", "medium", "hard"
  tags: text("tags").array(),
  createdBy: integer("created_by").notNull(), // admin/moderator who created the test
  isPublished: boolean("is_published").default(false),
  popularity: integer("popularity").default(0), // how many times the test has been taken
  createdAt: timestamp("created_at").defaultNow()
});

export const insertPsychTestSchema = createInsertSchema(psychTests).omit({
  id: true,
  createdBy: true,
  popularity: true,
  createdAt: true
});

// Test questions
export const psychTestQuestions = pgTable("psych_test_questions", {
  id: serial("id").primaryKey(),
  testId: integer("test_id").notNull(),
  questionText: text("question_text").notNull(),
  questionType: text("question_type").notNull(), // "multiple_choice", "scale", "true_false", "text"
  questionOrder: integer("question_order").notNull(),
  required: boolean("required").default(true),
  media: text("media"), // URL to image/audio if applicable
  metadata: json("metadata").default({}), // Additional data like explanation, sources, etc.
  createdAt: timestamp("created_at").defaultNow()
});

export const insertPsychTestQuestionSchema = createInsertSchema(psychTestQuestions).omit({
  id: true,
  createdAt: true
});

// Question options (for multiple choice questions)
export const psychTestOptions = pgTable("psych_test_options", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").notNull(),
  optionText: text("option_text").notNull(),
  optionValue: text("option_value").notNull(), // value used for scoring
  optionOrder: integer("option_order").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertPsychTestOptionSchema = createInsertSchema(psychTestOptions).omit({
  id: true,
  createdAt: true
});

// Test scoring scales
export const psychTestScales = pgTable("psych_test_scales", {
  id: serial("id").primaryKey(),
  testId: integer("test_id").notNull(),
  name: text("name").notNull(), // e.g. "Extraversion", "Neuroticism", "Depression"
  description: text("description").notNull(),
  minScore: integer("min_score").notNull(),
  maxScore: integer("max_score").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertPsychTestScaleSchema = createInsertSchema(psychTestScales).omit({
  id: true,
  createdAt: true
});

// Scale interpretation ranges
export const psychTestScaleRanges = pgTable("psych_test_scale_ranges", {
  id: serial("id").primaryKey(),
  scaleId: integer("scale_id").notNull(),
  rangeMin: integer("range_min").notNull(),
  rangeMax: integer("range_max").notNull(),
  label: text("label").notNull(), // e.g. "Low", "Medium", "High"
  interpretation: text("interpretation").notNull(), // Description of what this range means
  createdAt: timestamp("created_at").defaultNow()
});

export const insertPsychTestScaleRangeSchema = createInsertSchema(psychTestScaleRanges).omit({
  id: true,
  createdAt: true
});

// User test results
export const psychTestResults = pgTable("psych_test_results", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  testId: integer("test_id").notNull(),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  duration: integer("duration"), // in seconds
  rawResponses: json("raw_responses").default({}), // JSON of question ID to answer
  scaleScores: json("scale_scores").default({}), // JSON of scale ID to score
  interpretationSummary: text("interpretation_summary"),
  aiInsights: text("ai_insights"), // AI-generated additional insights
  createdAt: timestamp("created_at").defaultNow()
});

export const insertPsychTestResultSchema = createInsertSchema(psychTestResults).omit({
  id: true,
  createdAt: true
});

// Define types for easier use
export type PsychTest = typeof psychTests.$inferSelect;
export type InsertPsychTest = z.infer<typeof insertPsychTestSchema>;

export type PsychTestQuestion = typeof psychTestQuestions.$inferSelect;
export type InsertPsychTestQuestion = z.infer<typeof insertPsychTestQuestionSchema>;

export type PsychTestOption = typeof psychTestOptions.$inferSelect;
export type InsertPsychTestOption = z.infer<typeof insertPsychTestOptionSchema>;

export type PsychTestScale = typeof psychTestScales.$inferSelect;
export type InsertPsychTestScale = z.infer<typeof insertPsychTestScaleSchema>;

export type PsychTestScaleRange = typeof psychTestScaleRanges.$inferSelect;
export type InsertPsychTestScaleRange = z.infer<typeof insertPsychTestScaleRangeSchema>;

export type PsychTestResult = typeof psychTestResults.$inferSelect;
export type InsertPsychTestResult = z.infer<typeof insertPsychTestResultSchema>;

// Journal Analyses - for AI insights on journal entries
export const journalAnalyses = pgTable("journal_analyses", {
  id: serial("id").primaryKey(),
  journalId: integer("journal_id").notNull(),
  userId: integer("user_id").notNull(),
  analysisType: text("analysis_type").notNull(), // 'quick', 'deep', 'standard'
  analysisData: json("analysis_data").notNull(), // Parsed insights JSON 
  createdAt: timestamp("created_at").defaultNow()
});

export const insertJournalAnalysisSchema = createInsertSchema(journalAnalyses).omit({
  id: true,
  createdAt: true
});

// Weekly Summaries - for periodic insights
export const weeklySummaries = pgTable("weekly_summaries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  weekStart: date("week_start").notNull(),
  weekEnd: date("week_end").notNull(),
  summaryData: json("summary_data").notNull(),
  entryCount: integer("entry_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertWeeklySummarySchema = createInsertSchema(weeklySummaries).omit({
  id: true,
  createdAt: true
});

// Journal Images - for AI-generated visualizations
export const journalImages = pgTable("journal_images", {
  id: serial("id").primaryKey(),
  journalId: integer("journal_id").notNull(),
  userId: integer("user_id").notNull(),
  imageUrl: text("image_url").notNull(),
  imageStyle: text("image_style").notNull(),
  imagePrompt: text("image_prompt"),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertJournalImageSchema = createInsertSchema(journalImages).omit({
  id: true,
  createdAt: true
});

// Define types for easier use
export type JournalAnalysis = typeof journalAnalyses.$inferSelect;
export type InsertJournalAnalysis = z.infer<typeof insertJournalAnalysisSchema>;

export type WeeklySummary = typeof weeklySummaries.$inferSelect;
export type InsertWeeklySummary = z.infer<typeof insertWeeklySummarySchema>;

export type JournalImage = typeof journalImages.$inferSelect;
export type InsertJournalImage = z.infer<typeof insertJournalImageSchema>;

// User Activity Tracking
export const userActivities = pgTable("user_activities", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  activityType: text("activity_type").notNull(), // 'login', 'view', 'create', 'comment', 'like', 'save', 'share', 'test_taken'
  targetType: text("target_type"), // 'article', 'journal', 'question', 'resource', 'community', 'test'
  targetId: integer("target_id"),
  metadata: json("metadata").default({}), // Additional data like device info, location, etc.
  createdAt: timestamp("created_at").defaultNow()
});

export const insertUserActivitySchema = createInsertSchema(userActivities).omit({
  id: true,
  createdAt: true
});

export type UserActivity = typeof userActivities.$inferSelect;
export type InsertUserActivity = z.infer<typeof insertUserActivitySchema>;
