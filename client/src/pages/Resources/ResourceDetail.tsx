import { useState, useEffect, useCallback } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { 
  ArrowLeft, 
  Book, 
  Calendar, 
  ExternalLink,
  Bookmark,
  Share,
  FileType,
  Download,
  RefreshCw,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';

// Create a union type to handle both types of resources
interface TopicResource {
  id: number;
  title: string;
  source: string;
  publishedAt: string;
  summary: string;
  typeTag: string;
  content: string;
  originalUrl: string;
  fetchedAt: string;
}

interface GeneralResource {
  id: number;
  title: string;
  description: string;
  type: string;
  url?: string;
  coverImage?: string;
  author?: string;
  tags?: string[];
  category?: string;
  createdAt: string;
}

type Resource = TopicResource | GeneralResource;

// Helper type guard to determine the resource type
const isTopicResource = (res: Resource | null | undefined): res is TopicResource => {
  if (!res) return false;
  return 'content' in res && 'summary' in res && 'typeTag' in res;
};

export default function ResourceDetail() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const resourceId = params.id ? parseInt(params.id, 10) : null;
  const [isSaved, setIsSaved] = useState(false);
  
  // States for fetched content
  const [fetchedContent, setFetchedContent] = useState<string | null>(null);
  const [isFetchingContent, setIsFetchingContent] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  
  // Extract source from query params to determine API endpoint and back button destination
  const searchParams = new URLSearchParams(window.location.search);
  const source = searchParams.get('source') || 'topics';
  
  // Query the resource with the source parameter
  const { data: resource, isLoading } = useQuery<Resource>({
    queryKey: [`/api/resources/${resourceId}`, source],
    queryFn: async () => {
      const url = `/api/resources/${resourceId}${source ? `?source=${source}` : ''}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch resource');
      }
      
      return await response.json();
    },
    enabled: !!resourceId,
  });
  
  // Determine if the resource is a topic resource
  const isTopic = isTopicResource(resource);
  
  // Function to fetch content from external URL
  const fetchExternalContent = useCallback(async () => {
    if (!resource || isTopic || !('url' in resource) || !resource.url || resource.url.includes('example.com')) {
      console.log('Cannot fetch content: invalid resource or URL');
      setFetchError('No valid URL available to fetch content');
      return;
    }
    
    try {
      setIsFetchingContent(true);
      setFetchError(null);
      
      // Get the URL and prepare it for the API call
      const resourceUrl = resource.url;
      const encodedUrl = encodeURIComponent(resourceUrl);
      console.log('Fetching content from URL:', resourceUrl);
      
      // Call our API endpoint that does the scraping with improved error handling
      const response = await fetch(`/api/resources/fetch-content?url=${encodedUrl}`, {
        method: 'GET',
        credentials: 'include', // Use include instead of same-origin for consistency
        headers: {
          'Accept': 'application/json'
        }
      });
      
      // Handle non-200 responses
      if (!response.ok) {
        let errorMessage = `Failed to fetch content (${response.status} ${response.statusText})`;
        
        // Try to extract more detailed error information
        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          }
          if (errorData.error) {
            errorMessage += `: ${errorData.error}`;
          }
          console.log('Server returned error:', errorData);
        } catch (e) {
          console.error('Could not parse error response:', e);
        }
        
        throw new Error(errorMessage);
      }
      
      // Parse the successful response
      const data = await response.json();
      const contentLength = data.content?.length || 0;
      console.log(`Received content (${contentLength} characters) with title: "${data.title || 'No title'}"`);
      
      if (data.content && contentLength > 0) {
        // Store the fetched content in state
        setFetchedContent(data.content);
        
        // Automatically scroll to the fetched content
        setTimeout(() => {
          const contentElement = document.getElementById('fetched-content');
          if (contentElement) {
            contentElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 100);
        
        // Notify the user
        toast({
          title: 'Content fetched successfully',
          description: `External content retrieved from ${new URL(resourceUrl).hostname}`,
        });
      } else {
        console.log('Server returned empty content');
        setFetchError('No meaningful content could be extracted from this URL');
      }
    } catch (error) {
      // Detailed error logging and handling
      console.error('Error fetching external content:', error);
      
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'An unexpected error occurred while fetching content';
      
      setFetchError(errorMessage);
      
      toast({
        title: 'Failed to fetch content',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsFetchingContent(false);
    }
  }, [resource, isTopic, toast]);
  
  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  // Check if the resource is already saved
  useEffect(() => {
    if (!resourceId) return;
    
    async function checkSavedStatus() {
      try {
        const response = await fetch(`/api/user/interactions/resource/${resourceId}`, {
          credentials: 'include'
        });
        
        if (response.ok) {
          const data = await response.json();
          setIsSaved(data.isSaved);
        }
      } catch (error) {
        console.error('Error checking saved status:', error);
      }
    }
    
    checkSavedStatus();
  }, [resourceId]);
  
  // Automatically fetch content when viewing a general resource with an external URL
  useEffect(() => {
    if (!resource || isTopic) return;
    
    if ('url' in resource && resource.url && !resource.url.includes('example.com')) {
      console.log('Attempting to fetch content from:', resource.url);
      fetchExternalContent();
    }
  }, [resource, isTopic, fetchExternalContent]);
  
  // Handle save/bookmark interaction
  const handleSave = async () => {
    try {
      const response = await fetch('/api/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          contentType: 'resource',
          contentId: resourceId,
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to save resource');
      }
      
      const data = await response.json();
      setIsSaved(data.isSaved);
      
      toast({
        title: data.isSaved ? 'Saved to your bookmarks' : 'Removed from your bookmarks',
        description: data.isSaved 
          ? 'This resource has been saved to your bookmarks' 
          : 'This resource has been removed from your bookmarks',
      });
    } catch (error) {
      console.error('Error saving resource:', error);
      toast({
        title: 'Failed to save resource',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        variant: 'destructive',
      });
    }
  };
  
  // Handle share interaction
  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: resource?.title || 'Shared resource',
          text: isTopic 
            ? (resource as TopicResource).summary 
            : (resource as GeneralResource).description,
          url: window.location.href,
        });
        
        return;
      }
      
      // Fallback for browsers that don't support native sharing
      navigator.clipboard.writeText(window.location.href);
      
      toast({
        title: 'Link copied to clipboard',
        description: 'The link to this resource has been copied to your clipboard',
      });
    } catch (error) {
      console.error('Error sharing resource:', error);
      toast({
        title: 'Failed to share resource',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        variant: 'destructive',
      });
    }
  };
  
  if (isLoading || !resource) {
    return (
      <div className="container py-8 max-w-4xl mx-auto">
        <div className="flex items-center space-x-2 mb-6">
          <Button variant="ghost" size="sm" onClick={() => setLocation('/resources')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Resources
          </Button>
        </div>
        
        <div className="space-y-6">
          <Skeleton className="h-10 w-3/4" />
          <div className="flex space-x-4">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-6 w-32" />
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container py-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setLocation(source === 'saved' ? '/resources/saved' : '/resources')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to {source === 'saved' ? 'Saved Resources' : 'Resources'}
        </Button>
        
        <div className="flex space-x-2">
          <Button 
            variant="default" 
            size="sm" 
            onClick={handleSave}
            className={isSaved 
              ? "bg-primary text-white hover:bg-primary/90" 
              : "bg-primary/20 text-primary hover:bg-primary/30 border-primary/30"
            }
          >
            <Bookmark className="h-4 w-4 mr-2" fill={isSaved ? "currentColor" : "none"} />
            {isSaved ? "Saved" : "Save"}
          </Button>
          <Button variant="ghost" size="sm" onClick={handleShare}>
            <Share className="h-4 w-4 mr-2" />
            Share
          </Button>
        </div>
      </div>
      
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-3">{resource.title}</h1>
          
          {/* Metadata Section */}
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-6">
            {/* Type Badge */}
            <Badge variant="outline">
              <Book className="h-4 w-4 mr-1" />
              {isTopic ? resource.typeTag : resource.type}
            </Badge>
            
            {/* Source/Author */}
            {isTopic && resource.source && (
              <span className="flex items-center">
                {resource.source}
              </span>
            )}
            
            {!isTopic && resource.author && (
              <span className="flex items-center">
                {resource.author}
              </span>
            )}
            
            {/* Date */}
            {isTopic && resource.publishedAt && (
              <span className="flex items-center">
                <span className="mx-2">·</span>
                <Calendar className="h-3 w-3 mr-1" />
                {format(new Date(resource.publishedAt), 'MMMM d, yyyy')}
              </span>
            )}
            
            {!isTopic && resource.createdAt && (
              <span className="flex items-center">
                <span className="mx-2">·</span>
                <Calendar className="h-3 w-3 mr-1" />
                {format(new Date(resource.createdAt), 'MMMM d, yyyy')}
              </span>
            )}
          </div>
          
          {/* Summary section */}
          <div className="mb-6 bg-muted/20 p-5 rounded-lg border">
            <h3 className="text-lg font-medium mb-2">Summary</h3>
            <p className="text-muted-foreground">
              {isTopic ? resource.summary : resource.description}
            </p>
          </div>
          
          {/* Main content - Only for Topic Resources */}
          {isTopic && (
            <div className="prose dark:prose-invert max-w-none bg-white dark:bg-gray-950 p-6 rounded-lg border">
              <h2 className="text-xl font-semibold mb-4">Article Content</h2>
              {/* Format the content to better handle scientific articles */}
              <div 
                className="scientific-content"
                dangerouslySetInnerHTML={{ 
                  __html: resource.content
                    .split('\n').join('<br />')  // Add line breaks where needed
                    .replace(
                      /(Abstract:|Introduction:|Methods:|Results:|Discussion:|Conclusion:)/g, 
                      '<h3 class="font-bold text-lg mt-6 mb-2">$1</h3>'
                    ) 
                }} 
              />
            </div>
          )}
          
          {/* Display content for non-topic resources */}
          {!isTopic && (
            <div className="bg-white dark:bg-gray-950 p-6 rounded-lg border">
              {/* Resource Description Section */}
              <div className="mb-6">
                <h3 className="text-lg font-medium mb-3">Resource Summary</h3>
                <div className="prose dark:prose-invert max-w-none">
                  <p className="text-muted-foreground whitespace-pre-line">{resource.description}</p>
                </div>
              </div>
              
              {/* External content display */}
              {!isTopic && resource.url && !resource.url.includes('example.com') && (
                <div className="mt-6">
                  <h3 className="text-lg font-medium mb-3">Full Content</h3>
                  
                  {/* Loading state */}
                  {isFetchingContent && (
                    <div className="flex justify-center items-center py-8">
                      <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  )}
                  
                  {/* Error message */}
                  {fetchError && (
                    <Alert variant="destructive" className="mb-4">
                      <AlertDescription className="flex flex-col gap-2">
                        <div>
                          <span className="font-semibold">External content unavailable:</span> {fetchError}
                        </div>
                        <div className="text-sm">
                          Many websites restrict automated content access. Please use the "Access Original Source" button below to visit the website directly.
                        </div>
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  {/* Fetched content display */}
                  {fetchedContent && (
                    <div 
                      id="fetched-content" 
                      className="overflow-auto prose dark:prose-invert max-w-none border-t pt-4"
                    >
                      <div dangerouslySetInnerHTML={{ __html: fetchedContent }} />
                    </div>
                  )}
                </div>
              )}
              
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center">
                  <FileType className="h-5 w-5 mr-2 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {resource.url && !resource.url.includes('example.com') 
                      ? 'External resource - access original source for full content' 
                      : 'Resource summary available for download'}
                  </span>
                </div>
                
                {resource.url && (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      if (resource.url && !resource.url.includes('example.com')) {
                        window.open(resource.url, '_blank');
                      } else {
                        // Create a text file with the description and download it
                        const blob = new Blob([
                          resource.title + '\n\n' + 
                          'Author: ' + (resource.author || 'Unknown') + '\n' +
                          'Category: ' + (resource.category || 'Uncategorized') + '\n' +
                          'Type: ' + resource.type + '\n\n' +
                          resource.description
                        ], {type: 'text/plain'});
                        
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = resource.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.txt';
                        document.body.appendChild(a);
                        a.click();
                        window.URL.revokeObjectURL(url);
                        document.body.removeChild(a);
                        
                        toast({
                          title: 'Content downloaded',
                          description: 'The content has been downloaded as a text file.',
                        });
                      }
                    }}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    {resource.url && !resource.url.includes('example.com') ? 'Access Original Source' : 'Download Content'}
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
        
        {/* Source Link Section */}
        <div className="flex flex-col pt-6 border-t">
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground italic">
              {((isTopic && resource.originalUrl && resource.originalUrl.includes('example.com')) ||
               (!isTopic && resource.url && resource.url.includes('example.com'))) && 
                "Note: This is a sample resource in our demonstration database. You can download the content as a text file."}
            </p>
            <Button 
              variant="outline"
              onClick={() => {
                // For Topic Resources
                if (isTopic) {
                  if (resource.originalUrl && !resource.originalUrl.includes('example.com')) {
                    window.open(resource.originalUrl, '_blank');
                  } else {
                    // Create a text file with the content and download it
                    const blob = new Blob([
                      resource.title + '\n\n' + 
                      'Source: ' + resource.source + '\n' +
                      'Date: ' + new Date(resource.publishedAt).toLocaleDateString() + '\n\n' +
                      // Extract text from HTML content
                      resource.content.replace(/<[^>]*>/g, '') 
                    ], {type: 'text/plain'});
                    
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = resource.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.txt';
                    document.body.appendChild(a);
                    a.click();
                    window.URL.revokeObjectURL(url);
                    document.body.removeChild(a);
                    
                    toast({
                      title: 'Content downloaded',
                      description: 'The content has been downloaded as a text file.',
                    });
                  }
                } 
                // For General Resources
                else {
                  if (resource.url && !resource.url.includes('example.com')) {
                    window.open(resource.url, '_blank');
                  } else {
                    // Create a text file with the description and download it
                    const blob = new Blob([
                      resource.title + '\n\n' + 
                      'Author: ' + (resource.author || 'Unknown') + '\n' +
                      'Category: ' + (resource.category || 'Uncategorized') + '\n' +
                      'Type: ' + resource.type + '\n\n' +
                      resource.description
                    ], {type: 'text/plain'});
                    
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = resource.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.txt';
                    document.body.appendChild(a);
                    a.click();
                    window.URL.revokeObjectURL(url);
                    document.body.removeChild(a);
                    
                    toast({
                      title: 'Content downloaded',
                      description: 'The content has been downloaded as a text file.',
                    });
                  }
                }
              }}
            >
              <Download className="h-4 w-4 mr-2" />
              Download as Text
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}