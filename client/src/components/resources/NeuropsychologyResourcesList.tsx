import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, BookOpen, ExternalLink, Search, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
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

export default function NeuropsychologyResourcesList() {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [, setLocation] = useLocation();
  
  const { data: resourceTopics = [], isLoading, isError, refetch } = useQuery<ResourceTopic[]>({
    queryKey: ['/api/resources/topics'],
    staleTime: 60 * 1000, // 1 minute
  });
  
  // Filter resources based on search query
  const filteredResources = resourceTopics.filter(resource => 
    resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.typeTag.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Handle external link click
  const handleExternalLinkClick = (e: React.MouseEvent, url: string) => {
    e.stopPropagation();
    
    if (url.includes('example.com')) {
      toast({
        title: 'Invalid link',
        description: 'This example URL is not accessible. Please access the full content instead.',
        variant: 'destructive'
      });
      return;
    }
    
    // Open in new tab
    window.open(url, '_blank', 'noopener,noreferrer');
  };
  
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="relative w-full md:w-1/2 mb-6">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search neuropsychology resources..."
            className="w-full pl-9"
            disabled
          />
        </div>
        
        <div className="space-y-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-lg border p-5">
              <div className="flex flex-col sm:flex-row justify-between">
                <div className="flex-1 min-w-0">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <div className="flex space-x-2 mb-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                </div>
                <div className="flex items-start gap-2 mt-2 sm:mt-0 sm:ml-4">
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-8 w-8 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  
  if (isError) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error loading resources</AlertTitle>
          <AlertDescription>
            There was a problem loading the neuropsychology resources.
            <Button 
              variant="outline" 
              className="mt-2" 
              onClick={() => refetch()}
            >
              Try Again
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }
  
  // Display a message if no resources are available (empty list from API)
  if (resourceTopics.length === 0) {
    return (
      <div className="space-y-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No Resources Available</AlertTitle>
          <AlertDescription>
            We're currently updating our neuropsychology resources. Please check back later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight mb-4 text-primary">Neuropsychology Resources</h1>
        <p className="text-muted-foreground mb-6">
          Discover the latest neuropsychology research and articles from trusted academic sources.
        </p>
        <div className="relative w-full md:w-1/2">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search neuropsychology resources..."
            className="w-full pl-9 border-2 border-gray-300 dark:border-gray-700 focus-visible:ring-1"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      
      {filteredResources.length === 0 ? (
        <div className="p-6 text-center border rounded-lg">
          <p className="text-lg mb-2">No resources found matching your search.</p>
          <Button variant="secondary" onClick={() => setSearchQuery('')}>
            Clear Search
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredResources.map((resource) => (
            <div 
              key={resource.id} 
              className="bg-white dark:bg-gray-950 rounded-lg border-2 border-gray-300 dark:border-gray-700 p-5 hover:border-primary hover:shadow-md transition-all cursor-pointer"
              onClick={() => setLocation(`/resources/${resource.id}?source=topics`)}
            >
              <div className="flex flex-col sm:flex-row justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold mb-2 text-primary leading-tight">
                    Neuropsychology Resource: {resource.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-2">
                    <Badge variant="secondary" className="h-fit">
                      <BookOpen className="h-3 w-3 mr-1" />
                      {resource.typeTag}
                    </Badge>
                    
                    {resource.source && (
                      <span className="flex items-center">
                        {resource.source}
                      </span>
                    )}
                    
                    {resource.publishedAt && (
                      <span className="flex items-center">
                        <span className="mx-1 text-muted-foreground/50">•</span>
                        <Calendar className="h-3 w-3 mr-1 inline-block" />
                        {format(new Date(resource.publishedAt), 'MMM dd, yyyy')}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                    {resource.summary}
                  </p>
                </div>
                <div className="flex items-start gap-2 mt-2 sm:mt-0 sm:ml-4">
                  <Button 
                    variant="outline"
                    size="sm"
                    className="h-8 whitespace-nowrap"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLocation(`/resources/${resource.id}?source=topics`);
                    }}
                  >
                    Read More
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8" 
                    title="View Original Source"
                    onClick={(e) => handleExternalLinkClick(e, resource.originalUrl)}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}