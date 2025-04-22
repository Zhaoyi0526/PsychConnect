import React from 'react';
import { useLocation } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Book, Video, Globe, Wrench, Eye } from 'lucide-react';

interface Resource {
  id: number;
  title: string;
  description: string;
  type: string;
  url?: string;
  coverImage?: string;
  author?: string;
  tags?: string[];
  category?: string;
  difficulty?: string;
  language?: string;
  views?: number;
  likes?: number;
  createdAt: string;
}

interface ResourceListProps {
  resources: Resource[];
}

export default function ResourceList({ resources }: ResourceListProps) {
  const [, setLocation] = useLocation();
  
  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'book':
        return <Book className="h-4 w-4" />;
      case 'video':
        return <Video className="h-4 w-4" />;
      case 'tool':
        return <Wrench className="h-4 w-4" />;
      default:
        return <Globe className="h-4 w-4" />;
    }
  };

  if (!resources || resources.length === 0) {
    return (
      <div className="p-6 text-center border rounded-lg">
        <p className="text-lg">No resources found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {resources.map((resource) => (
        <div 
          key={resource.id} 
          className="bg-white dark:bg-gray-950 rounded-lg border p-5 hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setLocation(`/resources/${resource.id}`)}
        >
          <div className="flex flex-col sm:flex-row justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold mb-1 text-foreground">{resource.title}</h3>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-2">
                {resource.author && (
                  <span className="flex items-center">
                    {resource.author}
                  </span>
                )}
                {resource.createdAt && (
                  <span className="flex items-center">
                    <span className="mx-2">·</span>
                    {new Date(resource.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
                {resource.description}
              </p>
            </div>
            <div className="flex items-start gap-2 mt-2 sm:mt-0 sm:ml-4">
              <Badge variant="outline" className="h-fit">
                {getResourceIcon(resource.type)}
                <span className="ml-1">{resource.type}</span>
              </Badge>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8" 
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(resource.url, '_blank');
                }}
              >
                <Globe className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}