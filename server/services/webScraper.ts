import axios from 'axios';
import { parse } from 'node-html-parser';

/**
 * Simple web scraper service that fetches content from external URLs
 */
export async function fetchWebContent(url: string) {
  try {
    // Don't attempt to fetch from example domains
    if (url.includes('example.com')) {
      return {
        success: false,
        error: 'Cannot fetch from example domains',
        content: null,
        title: null
      };
    }

    // Fetch the HTML content
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mindelix Resource Fetcher/1.0',
        'Accept': 'text/html'
      },
      timeout: 10000 // 10 seconds timeout
    });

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
      '[role="main"]'
    ];

    let mainContent = null;
    for (const selector of contentContainers) {
      const element = html.querySelector(selector);
      if (element) {
        mainContent = element.innerHTML;
        break;
      }
    }

    // If no main content container is found, use the body
    if (!mainContent) {
      // Filter out unwanted elements like navigation, headers, footers
      const unwantedElements = [
        'header', 'footer', 'nav', '.navigation', '.menu', '.sidebar', '.footer', 
        '.header', '#header', '#footer', '#nav', '.nav', '.comments', '#comments',
        'script', 'style', 'iframe'
      ];
      
      const bodyEl = html.querySelector('body');
      if (bodyEl) {
        // Remove unwanted elements
        unwantedElements.forEach(selector => {
          const elements = bodyEl.querySelectorAll(selector);
          elements.forEach((el: any) => el.remove());
        });
        
        mainContent = bodyEl.innerHTML;
      }
    }

    // Extract title
    const titleEl = html.querySelector('title');
    const title = titleEl ? titleEl.text : null;

    return {
      success: true,
      content: mainContent || response.data,
      title: title,
      error: null
    };
  } catch (error) {
    console.error(`Error fetching web content from ${url}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      content: null,
      title: null
    };
  }
}