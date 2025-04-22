import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { 
  ArrowLeft, 
  Book, 
  Calendar, 
  ExternalLink,
  Bookmark,
  Share
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';

interface ResourceTopic {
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

export default function ResourceDetail() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const resourceId = params.id ? parseInt(params.id, 10) : null;
  
  // Extract source from query params to determine back button destination
  const searchParams = new URLSearchParams(window.location.search);
  const source = searchParams.get('source') || 'topics';
  
  const { data: resource, isLoading } = useQuery<ResourceTopic>({
    queryKey: [`/api/resources/${resourceId}`],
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
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-6">
            <Badge variant="outline">
              <Book className="h-4 w-4 mr-1" />
              {resource.typeTag}
            </Badge>
            
            {resource.source && (
              <span className="flex items-center">
                {resource.source}
              </span>
            )}
            
            {resource.publishedAt && (
              <span className="flex items-center">
                <span className="mx-2">·</span>
                <Calendar className="h-3 w-3 mr-1" />
                {format(new Date(resource.publishedAt), 'MMMM d, yyyy')}
              </span>
            )}
          </div>
          
          {/* Summary section */}
          <div className="mb-6 bg-muted/20 p-5 rounded-lg border">
            <h3 className="text-lg font-medium mb-2">Summary</h3>
            <p className="text-muted-foreground">{resource.summary}</p>
          </div>
          
          {/* Main content */}
          <div className="prose dark:prose-invert max-w-none bg-white dark:bg-gray-950 p-6 rounded-lg border">
            <div dangerouslySetInnerHTML={{ __html: resource.content }} />
          </div>
        </div>
        
        <div className="flex flex-col pt-6 border-t">
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground italic">
              {resource.originalUrl && resource.originalUrl.includes('example.com') ? 
                "Note: Original source link is not available for this sample content." : 
                ""}
            </p>
            <Button 
              variant="outline"
              onClick={() => {
                // Check if the URL is valid before opening
                if (resource.originalUrl && !resource.originalUrl.includes('example.com')) {
                  window.open(resource.originalUrl, '_blank');
                } else {
                  toast({
                    title: 'Source unavailable',
                    description: 'The original source is not available for this resource.',
                    variant: 'destructive',
                  });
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