import { useState } from 'react';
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
  FileType
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';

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
      
      return response.json();
    },
    enabled: !!resourceId,
  });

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

  const handleSave = () => {
    toast({
      title: 'Resource saved',
      description: 'This resource has been added to your saved items',
    });
  };

  // Helper to check if resource is a Topic Resource
  const isTopicResource = (res: Resource): res is TopicResource => {
    return 'content' in res && 'summary' in res;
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
          <Button variant="ghost" size="sm" onClick={handleSave}>
            <Bookmark className="h-4 w-4 mr-2" />
            Save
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
              <div dangerouslySetInnerHTML={{ __html: resource.content }} />
            </div>
          )}
          
          {/* Display message for non-topic resources */}
          {!isTopic && (
            <div className="bg-white dark:bg-gray-950 p-6 rounded-lg border text-center">
              <FileType className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">Resource Content</h3>
              <p className="text-muted-foreground mb-4">
                This is a reference resource with limited preview content. You may need to access the original source for full details.
              </p>
              {resource.url && (
                <Button
                  variant="default"
                  onClick={() => window.open(resource.url, '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Access Resource
                </Button>
              )}
            </div>
          )}
        </div>
        
        {/* Source Link Section */}
        <div className="flex flex-col pt-6 border-t">
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground italic">
              {isTopic && resource.originalUrl && resource.originalUrl.includes('example.com') ? 
                "Note: Original source link is not available for this sample content." : 
                ""}
              {!isTopic && resource.url && resource.url.includes('example.com') ?
                "Note: This is a sample resource with no external link." :
                ""}
            </p>
            <Button 
              variant="outline"
              onClick={() => {
                // For Topic Resources
                if (isTopic) {
                  if (resource.originalUrl && !resource.originalUrl.includes('example.com')) {
                    window.open(resource.originalUrl, '_blank');
                  } else {
                    toast({
                      title: 'Source unavailable',
                      description: 'The original source is not available for this resource.',
                      variant: 'destructive',
                    });
                  }
                } 
                // For General Resources
                else {
                  if (resource.url && !resource.url.includes('example.com')) {
                    window.open(resource.url, '_blank');
                  } else {
                    toast({
                      title: 'Source unavailable',
                      description: 'The source link is not available for this resource.',
                      variant: 'destructive',
                    });
                  }
                }
              }}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              View Original Source
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}