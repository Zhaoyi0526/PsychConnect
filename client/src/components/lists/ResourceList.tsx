import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Book, Video, Globe, Wrench, Calendar, Search } from 'lucide-react';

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
  const [searchQuery, setSearchQuery] = useState('');
  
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

  // Filter resources based on search query
  const filteredResources = resources.filter(resource => 
    resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (resource.description && resource.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (resource.author && resource.author.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (!resources || resources.length === 0) {
    return (
      <div className="p-6 text-center border-2 border-gray-300 dark:border-gray-700 rounded-lg">
        <p className="text-lg mb-2">No general resources found.</p>
        <p className="text-sm text-muted-foreground">
          General resources include articles, books, videos, and tools that can help with psychological well-being.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight mb-4 text-primary">General Resources</h1>
        <p className="text-muted-foreground mb-6">
          Discover helpful psychology resources including books, videos, articles, and practical tools.
        </p>
        <div className="relative w-full md:w-1/2">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search general resources..."
            className="w-full pl-9 border-2 border-gray-300 dark:border-gray-700 focus-visible:ring-1"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      
      {filteredResources.length === 0 ? (
        <div className="p-6 text-center border-2 border-gray-300 dark:border-gray-700 rounded-lg">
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
              onClick={() => {
                const sourceParam = window.location.pathname.includes('saved') ? 'saved' : 'general';
                setLocation(`/resources/${resource.id}?source=${sourceParam}`);
              }}
            >
              <div className="flex flex-col sm:flex-row justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold mb-2 text-primary leading-tight">{resource.title}</h3>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-2">
                    <Badge variant="secondary" className="h-fit">
                      {getResourceIcon(resource.type)}
                      <span className="ml-1">{resource.type}</span>
                    </Badge>
                    
                    {resource.author && (
                      <span className="flex items-center">
                        {resource.author}
                      </span>
                    )}
                    
                    {resource.createdAt && (
                      <span className="flex items-center">
                        <span className="mx-1 text-muted-foreground/50">•</span>
                        <Calendar className="h-3 w-3 mr-1 inline-block" />
                        {new Date(resource.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                    {resource.description}
                  </p>
                </div>
                <div className="flex items-start gap-2 mt-2 sm:mt-0 sm:ml-4">
                  <Button 
                    variant="outline"
                    size="sm"
                    className="h-8 whitespace-nowrap"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Add source parameter based on current view
                      const sourceParam = window.location.pathname.includes('saved') ? 'saved' : 'general';
                      setLocation(`/resources/${resource.id}?source=${sourceParam}`);
                    }}
                  >
                    Read More
                  </Button>
                  {resource.url && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8" 
                      title="View Original Source"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (resource.url) {
                          window.open(resource.url, '_blank');
                        }
                      }}
                    >
                      <Globe className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}