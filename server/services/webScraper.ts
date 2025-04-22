import axios from 'axios';
import { parse } from 'node-html-parser';

/**
 * Simple web scraper service that fetches content from external URLs
 */
export async function fetchWebContent(url: string) {
  try {
    console.log(`Starting web content fetch from: ${url}`);
    
    // Don't attempt to fetch from example domains
    if (url.includes('example.com')) {
      console.log('Skipping example domain fetch');
      return {
        success: false,
        error: 'Cannot fetch from example domains',
        content: null,
        title: null
      };
    }

    // Validate URL format
    try {
      new URL(url); // This will throw if URL is invalid
    } catch (err) {
      console.error('Invalid URL format:', url);
      return {
        success: false,
        error: 'Invalid URL format',
        content: null,
        title: null
      };
    }

    // Enhance the User-Agent to appear more like a standard browser
    // This helps with sites that block non-browser requests
    console.log('Sending request to:', url);
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36 Mindelix/1.0',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'DNT': '1'
      },
      timeout: 15000, // 15 seconds timeout
      maxRedirects: 5
    });

    console.log(`Request successful, status: ${response.status}, content type: ${response.headers['content-type']}`);

    // Check if we got HTML
    const contentType = response.headers['content-type'] || '';
    if (!contentType.includes('text/html')) {
      console.log(`Non-HTML content type received: ${contentType}`);
      return {
        success: false,
        error: `Received non-HTML content type: ${contentType}`,
        content: null,
        title: null
      };
    }

    // Parse the HTML
    const html = parse(response.data);

    // Extract main content (look for common content containers)
    const contentContainers = [
      'article', 
      'main', 
      '.content', 
      '.post-content', 
      '.article-content', 
      '#content',
      '.entry-content',
      '[role="main"]',
      '.main-content',
      '.post',
      '#post',
      '.article',
      '#article',
      '.page-content',
      '.container'
    ];

    let mainContent = null;
    let usedSelector = null;
    for (const selector of contentContainers) {
      const element = html.querySelector(selector);
      if (element) {
        mainContent = element.innerHTML;
        usedSelector = selector;
        break;
      }
    }
    
    if (usedSelector) {
      console.log(`Found content using selector: ${usedSelector}`);
    }

    // If no main content container is found, use the body
    if (!mainContent) {
      console.log('No specific content container found, using filtered body content');
      
      // Filter out unwanted elements like navigation, headers, footers
      const unwantedElements = [
        'header', 'footer', 'nav', '.navigation', '.menu', '.sidebar', '.footer', 
        '.header', '#header', '#footer', '#nav', '.nav', '.comments', '#comments',
        'script', 'style', 'iframe', '.banner', '.ad', '.ads', '.advertisement', 
        '.cookie-notice', '.cookie-banner', '.popup', '.modal', '.newsletter',
        'noscript', 'meta', 'link', 'aside'
      ];
      
      const bodyEl = html.querySelector('body');
      if (bodyEl) {
        // Remove unwanted elements
        unwantedElements.forEach(selector => {
          const elements = bodyEl.querySelectorAll(selector);
          elements.forEach((el: any) => el.remove());
        });
        
        mainContent = bodyEl.innerHTML;
      } else {
        console.log('No body element found, using raw HTML');
        mainContent = response.data;
      }
    }

    // Extract title
    const titleEl = html.querySelector('title');
    const title = titleEl ? titleEl.text : 'External Content';
    console.log(`Extracted title: ${title}`);

    // Clean content if needed (optional)
    let cleanContent = mainContent;
    if (mainContent) {
      // Remove any script tags that might have been missed
      cleanContent = mainContent.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
      // Remove any style tags
      cleanContent = cleanContent.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
      // Remove any iframes
      cleanContent = cleanContent.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '');
    }

    // Return the scraped content
    return {
      success: true,
      content: cleanContent || 'Content could not be extracted from this page.',
      title: title,
      error: null
    };
  } catch (error) {
    let errorMessage = 'Unknown error occurred';
    
    if (axios.isAxiosError(error)) {
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error(`Server responded with error: ${error.response.status}`, error.response.data);
        errorMessage = `Server responded with status ${error.response.status}`;
      } else if (error.request) {
        // The request was made but no response was received
        console.error('No response received from server:', error.message);
        errorMessage = `No response received: ${error.message}`;
      } else {
        // Something happened in setting up the request
        console.error('Error in request setup:', error.message);
        errorMessage = `Request setup error: ${error.message}`;
      }
    } else if (error instanceof Error) {
      console.error(`Error fetching web content:`, error.message);
      errorMessage = error.message;
    }
    
    console.error(`Failed to fetch content from ${url}:`, errorMessage);
    
    return {
      success: false,
      error: errorMessage,
      content: null,
      title: null
    };
  }
}