import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Book, ExternalLink, Search } from 'lucide-react';
import { format } from 'date-fns';
import InteractionButtons from '../common/InteractionButtons';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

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
  
  const { data: resourceTopics = [], isLoading } = useQuery<ResourceTopic[]>({
    queryKey: ['/api/resources/topics'],
    staleTime: 60 * 1000, // 1 minute
  });
  
  // Filter resources based on search query
  const filteredResources = resourceTopics.filter(resource => 
    resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.source.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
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
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-[200px] w-full rounded-md" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="relative w-full md:w-1/2 mb-6">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search neuropsychology resources..."
          className="w-full pl-9"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      
      {filteredResources.length === 0 ? (
        <div className="p-6 text-center border rounded-lg">
          <p className="text-lg mb-2">No resources found matching your search.</p>
          <Button variant="secondary" onClick={() => setSearchQuery('')}>
            Clear Search
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredResources.map((resource) => (
            <Card key={resource.id} className="overflow-hidden h-full flex flex-col hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <Badge variant="outline" className="mb-2">
                    <Book className="h-4 w-4 mr-1" />
                    {resource.typeTag}
                  </Badge>
                  <Badge variant="secondary" className="text-xs font-normal">
                    {resource.source}
                  </Badge>
                </div>
                <CardTitle className="text-xl line-clamp-2 hover:text-primary transition-colors">
                  {resource.title}
                </CardTitle>
                <CardDescription className="text-sm flex items-center">
                  <Calendar className="h-3 w-3 mr-1 inline-block" />
                  {resource.publishedAt ? format(new Date(resource.publishedAt), 'MMM dd, yyyy') : 'Date unavailable'}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="py-0 flex-grow">
                <p className="text-muted-foreground line-clamp-3">
                  {resource.summary}
                </p>
              </CardContent>
              
              <CardFooter className="flex items-center justify-between pt-4">
                <InteractionButtons 
                  type="resource" 
                  id={resource.id} 
                  showShareButton={true} 
                />
                
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="ml-2"
                  onClick={() => window.open(resource.originalUrl, '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Source
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}