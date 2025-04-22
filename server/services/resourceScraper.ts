import cron from 'node-cron';
import Parser from 'rss-parser';
import axios from 'axios';
import { db } from '../db';
import { resourceTopics, type ResourceTopic } from '@shared/schema';
import OpenAI from 'openai';
import { eq } from 'drizzle-orm';

const parser = new Parser();
// Initialize OpenAI - the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Trusted neuropsychology sources
const SCRAPER_SOURCES = [
  "https://pubmed.ncbi.nlm.nih.gov/rss/search/1kmhSfkPQ8Z_2p6uO_xpHg5h7HiXiIhZ9onYF2dlXhbefQUMwU/?limit=100&utm_campaign=pubmed-2&fc=20220518082527",
  "https://connect.biorxiv.org/relate/feed/181",
  "https://www.apa.org/feed/science",
  "https://sfn.org/rss-publications-news",
  "https://blogs.scientificamerican.com/mind-guest-blog/feed/"
];

type RawFeedItem = {
  title: string;
  link: string;
  pubDate?: string;
  creator?: string;
  content?: string;
  contentSnippet?: string;
  origin?: {
    title?: string;
  };
  isoDate?: string;
};

// Function to fetch top resource topics - this is the function imported by routes.ts
export async function fetchTopResourceTopics(): Promise<ResourceTopic[]> {
  try {
    // First check if we have data in the database
    const existingTopics = await db.select().from(resourceTopics).limit(10);
    
    // If no topics exist or there are fewer than expected, trigger a resource update
    if (existingTopics.length < 5) {
      console.log('Insufficient resource topics found, fetching new ones...');
      return await updateResources();
    }
    
    return existingTopics;
  } catch (error) {
    console.error('Error fetching top resource topics:', error);
    // If we have an error, try to update resources
    return await updateResources();
  }
}

// Function to get a resource topic by ID - imported by routes.ts
export async function getResourceTopicById(id: number): Promise<ResourceTopic | undefined> {
  try {
    const [topic] = await db.select().from(resourceTopics).where(eq(resourceTopics.id, id));
    return topic;
  } catch (error) {
    console.error(`Error fetching resource topic by ID ${id}:`, error);
    return undefined;
  }
}

// Function to get resource topics by type - imported by routes.ts
export async function getResourceTopicsByType(type: string): Promise<ResourceTopic[]> {
  try {
    return await db.select().from(resourceTopics).where(eq(resourceTopics.typeTag, type));
  } catch (error) {
    console.error(`Error fetching resource topics by type ${type}:`, error);
    return [];
  }
}

export async function scrapeSources(): Promise<RawFeedItem[]> {
  console.log('Starting to fetch resources from RSS feeds...');
  let rawItems: RawFeedItem[] = [];
  
  for (const feedUrl of SCRAPER_SOURCES) {
    try {
      console.log(`Fetching from ${feedUrl}...`);
      const feed = await parser.parseURL(feedUrl);
      console.log(`Retrieved ${feed.items.length} items from ${feedUrl}`);
      feed.items.forEach(item => rawItems.push(item as RawFeedItem));
    } catch (error) {
      console.error(`Error fetching feed ${feedUrl}:`, error);
    }
  }
  
  // Filter duplicates by link
  const unique = [...new Map(rawItems.map(item => [item.link, item])).values()];
  console.log(`After filtering duplicates, found ${unique.length} unique items`);
  return unique;
}

/**
 * Process the RSS feed items with or without OpenAI enrichment
 */
export async function processItems(items: RawFeedItem[]) {
  console.log('Processing items...');
  
  // Clean titles and remove duplicates first
  const cleanedItems = items.map(item => ({
    ...item,
    title: cleanText(item.title),
    contentSnippet: item.contentSnippet ? cleanText(item.contentSnippet) : undefined
  }));
  
  // Add basic processing without OpenAI to ensure we have results even if AI fails
  const basicProcessed = cleanedItems.map(item => ({
    title: item.title,
    source: item.creator || item.origin?.title || getSourceFromUrl(item.link) || 'Scientific Source',
    publishedAt: new Date(item.pubDate || item.isoDate || new Date()).toISOString(),
    summary: truncateText(item.contentSnippet || 'No summary available', 120),
    typeTag: detectTypeFromTitle(item.title),
    content: processContent(item.content || item.contentSnippet || ''),
    originalUrl: item.link,
    fetchedAt: new Date().toISOString(),
  }));
  
  // Sort by date (newest first) and get top 10
  const sorted = [...basicProcessed].sort((a, b) => 
    new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  const top10 = sorted.slice(0, 10);
  
  // Try to enrich with OpenAI if available
  let enriched = [...top10];
  
  if (process.env.OPENAI_API_KEY) {
    try {
      console.log('Attempting to enrich resources with OpenAI...');
      // Process one at a time to avoid rate limits
      for (let i = 0; i < top10.length; i++) {
        const item = top10[i];
        
        try {
          // Create a prompt that extracts a summary and tags the content
          const prompt = `
            Analyze this neuropsychology article title and snippet. Provide:
            1. A concise summary (40 words max)
            2. A single tag categorizing the content as one of: Research, Theory, News, Review, Technology, Clinical
            
            Format your response as JSON with keys "summary" and "typeTag".
            
            Title: ${item.title}
            Snippet: ${item.summary}
          `;
          
          // Use a more cost-effective model and add a delay between requests
          const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo", // Use a cheaper model to avoid rate limits
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" },
            max_tokens: 150
          });
          
          if (response.choices && response.choices[0]?.message?.content) {
            const result = JSON.parse(response.choices[0].message.content);
            
            // Update the processed item with AI-enhanced data
            enriched[i] = {
              ...item,
              summary: result.summary || item.summary,
              typeTag: result.typeTag || item.typeTag
            };
            
            console.log(`Successfully enriched resource ${i+1}/${top10.length}: ${item.title}`);
          }
          
          // Add a small delay between requests to avoid rate limits
          if (i < top10.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        } catch (aiError) {
          console.warn(`Could not enrich item ${i+1} with OpenAI:`, aiError.message);
          // Keep the original processed item
        }
      }
    } catch (error) {
      console.error('Error enriching resources with OpenAI:', error);
      console.log('Continuing with basic processed resources...');
    }
  } else {
    console.log('OPENAI_API_KEY not available. Using basic processed resources.');
  }
  
  return enriched;
}

// Helper function to clean up text
function cleanText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\n+/g, ' ')  // Replace multiple newlines with space
    .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
    .trim();
}

// Helper function to truncate text to a specified length
function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

// Extract a source name from a URL
function getSourceFromUrl(url: string): string | null {
  try {
    const hostname = new URL(url).hostname;
    const parts = hostname.split('.');
    if (parts.length >= 2) {
      // Return the main domain name, e.g. "nature" from "www.nature.com"
      return parts[parts.length - 2].charAt(0).toUpperCase() + parts[parts.length - 2].slice(1);
    }
    return hostname;
  } catch (e) {
    return null;
  }
}

// Detect type tag from title heuristics
function detectTypeFromTitle(title: string): string {
  const lowerTitle = title.toLowerCase();
  
  if (lowerTitle.includes('review') || lowerTitle.includes('overview') || lowerTitle.includes('perspective')) {
    return 'Review';
  } else if (lowerTitle.includes('study') || lowerTitle.includes('analysis') || lowerTitle.includes('trial') || 
     lowerTitle.includes('effect') || lowerTitle.includes('impact')) {
    return 'Research';
  } else if (lowerTitle.includes('theory') || lowerTitle.includes('framework') || lowerTitle.includes('model')) {
    return 'Theory';
  } else if (lowerTitle.includes('new') || lowerTitle.includes('update') || lowerTitle.includes('latest')) {
    return 'News';
  } else if (lowerTitle.includes('technology') || lowerTitle.includes('device') || lowerTitle.includes('tool')) {
    return 'Technology';
  } else if (lowerTitle.includes('treatment') || lowerTitle.includes('patient') || lowerTitle.includes('therapy')) {
    return 'Clinical';
  }
  
  // Default tag
  return 'Research';
}

// Helper function to process and clean content
function processContent(content: string): string {
  // Convert plain text to basic HTML if needed
  if (!content.includes('<')) {
    content = `<p>${content.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>')}</p>`;
  }
  
  // Clean up the HTML - remove scripts, ensure links open in new tabs
  content = content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<a\s+(?:[^>]*?\s+)?href=/gi, '<a target="_blank" rel="noopener noreferrer" href=');
  
  return content;
}

export async function updateResources() {
  console.log('Starting resource update process...');
  try {
    const raw = await scrapeSources();
    const top10 = await processItems(raw);
    
    // Save to database - first clear existing topics
    await db.delete(resourceTopics);
    console.log('Cleared existing resource topics');
    
    // Then insert the new ones
    for (const resource of top10) {
      await db.insert(resourceTopics).values({
        title: resource.title,
        source: resource.source,
        publishedAt: new Date(resource.publishedAt),
        summary: resource.summary,
        typeTag: resource.typeTag,
        content: resource.content,
        originalUrl: resource.originalUrl,
        fetchedAt: new Date()
      });
    }
    
    console.log('Successfully updated resources:', top10.map(e => e.title));
    
    // Fetch the inserted resources
    const insertedResources = await db.select().from(resourceTopics);
    return insertedResources;
  } catch (error) {
    console.error('Error updating resources:', error);
    throw error;
  }
}

// Schedule weekly update (Monday at midnight)
export function scheduleUpdates() {
  const schedule = process.env.CRON_SCHEDULE || '0 0 * * 1'; // Default: Monday at midnight
  console.log(`Scheduling resource updates with cron pattern: ${schedule}`);
  
  cron.schedule(schedule, () => {
    console.log('Running scheduled resource update...');
    updateResources().catch(error => {
      console.error('Scheduled update failed:', error);
    });
  });
}

// Function to initialize the resource scraper
export function initResourceScraper() {
  // Schedule updates
  scheduleUpdates();
  
  // Run immediately on startup if in development or if forced
  if (process.env.NODE_ENV === 'development' || process.env.FORCE_RESOURCE_UPDATE === 'true') {
    console.log('Development environment detected, running initial resource update...');
    setTimeout(() => {
      updateResources().catch(error => {
        console.error('Initial update failed:', error);
      });
    }, 5000); // Slight delay to allow server to start
  }
  
  return { updateResources, scheduleUpdates };
}