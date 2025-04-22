import { useState, useEffect } from 'react';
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
  
  // Query the resource with the source parameter
  const { data: resource, isLoading } = useQuery<Resource>({
    queryKey: [`/api/resources/${resourceId}`, source],
    queryFn: async () => {
      const url = `/api/resources/${resourceId}${source ? `?source=${source}` : ''}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch resource');
      }
      
      return response.json();
    },
    enabled: !!resourceId,
  });

  const handleShare = () => {
    // Get the current URL
    const url = window.location.href;
    
    // Copy to clipboard
    navigator.clipboard.writeText(url).then(() => {
      toast({
        title: 'Link copied to clipboard',
        description: 'You can now share this resource with others',
      });
    }).catch(err => {
      toast({
        title: 'Failed to copy link',
        description: 'Please try again',
        variant: 'destructive',
      });
    });
  };

  const handleSave = async () => {
    try {
      if (!resourceId) return;
      
      // Optimistic UI update
      setIsSaved(!isSaved);
      
      // Make the API request
      const response = await fetch('/api/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          contentType: 'resource',
          contentId: resourceId
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to save resource');
      }
      
      const data = await response.json();
      
      // Set the actual state based on server response
      setIsSaved(data.isSaved);
      
      // Notify any other components that saved items have changed
      import('@/lib/events').then(({ notifySavedItemsChanged }) => {
        notifySavedItemsChanged();
      });
      
      const actionText = data.isSaved ? 'saved' : 'removed';
      const description = data.isSaved 
        ? `"${resource?.title || 'Resource'}" has been added to your saved items` 
        : `"${resource?.title || 'Resource'}" has been removed from your saved items`;
      
      toast({
        title: `Resource ${actionText}`,
        description: description,
      });
    } catch (error) {
      console.error('Error saving resource:', error);
      
      // Revert optimistic update
      setIsSaved(!isSaved);
      
      toast({
        title: 'Error Saving Resource',
        description: `Unable to ${isSaved ? 'remove' : 'save'} "${resource?.title || 'Resource'}". Please try again.`,
        variant: 'destructive',
      });
    }
  };
  
  // Function to fetch content from external URL
  const fetchExternalContent = async () => {
    if (!resource || isTopic || !('url' in resource) || !resource.url || resource.url.includes('example.com')) {
      setFetchError('No valid URL available to fetch content');
      return;
    }
    
    try {
      setIsFetchingContent(true);
      setFetchError(null);
      
      // Call our API endpoint that does the scraping
      const response = await fetch(`/api/resources/fetch-content?url=${encodeURIComponent(resource.url)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch content');
      }
      
      const data = await response.json();
      
      if (data.content) {
        setFetchedContent(data.content);
        
        // Automatically scroll to the fetched content
        setTimeout(() => {
          const contentElement = document.getElementById('fetched-content');
          if (contentElement) {
            contentElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 100);
        
        toast({
          title: 'Content fetched successfully',
          description: 'The external content has been retrieved and displayed below.',
        });
      } else {
        setFetchError('No content found at the provided URL');
      }
    } catch (error) {
      console.error('Error fetching external content:', error);
      setFetchError(error instanceof Error ? error.message : 'An unexpected error occurred');
      
      toast({
        title: 'Failed to fetch content',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsFetchingContent(false);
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

  // Helper to check if resource is a Topic Resource
  const isTopicResource = (res: Resource): res is TopicResource => {
    return 'content' in res && 'summary' in res && 'typeTag' in res;
  };
  
  // Use Type Guard to determine the resource type
  const isTopic = isTopicResource(resource);
  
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
              
              {/* Fetch content section */}
              {!isTopic && resource.url && !resource.url.includes('example.com') && (
                <div className="flex flex-col gap-4 mt-4 mb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-medium">Full Content</h3>
                      {fetchedContent ? (
                        <Badge variant="outline" className="bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-400 border-green-300 dark:border-green-800">
                          Available
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 border-amber-300 dark:border-amber-800">
                          Not Fetched
                        </Badge>
                      )}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isFetchingContent}
                      onClick={fetchExternalContent}
                      className="gap-2"
                    >
                      {isFetchingContent ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Fetching...
                        </>
                      ) : fetchedContent ? (
                        <>
                          <RefreshCw className="h-4 w-4" />
                          Refresh Content
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4" />
                          Fetch Full Content
                        </>
                      )}
                    </Button>
                  </div>
                  
                  {/* Error message */}
                  {fetchError && (
                    <Alert variant="destructive" className="mt-2">
                      <AlertDescription className="flex items-start justify-between">
                        <span>{fetchError}</span>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 w-6 p-0" 
                          onClick={() => setFetchError(null)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  {/* Fetched content display */}
                  {fetchedContent && (
                    <div 
                      id="fetched-content" 
                      className="mt-4 pt-4 border-t overflow-auto"
                    >
                      <div 
                        className="prose dark:prose-invert max-w-none" 
                        dangerouslySetInnerHTML={{ __html: fetchedContent }}
                      />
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
              <ExternalLink className="h-4 w-4 mr-2" />
              {/* Change button text based on whether it's a real URL or example.com */}
              {(isTopic && resource.originalUrl && !resource.originalUrl.includes('example.com')) ||
               (!isTopic && resource.url && !resource.url.includes('example.com')) 
                ? 'View Original Source' 
                : 'Download as Text'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}