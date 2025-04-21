import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { Book, Video, Globe, Wrench, Eye } from 'lucide-react';
import InteractionButtons from '../common/InteractionButtons';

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
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {resources.map((resource) => (
        <Card key={resource.id} className="overflow-hidden h-full flex flex-col hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex justify-between items-start">
              <Badge variant="outline" className="mb-2">
                {getResourceIcon(resource.type)}
                <span className="ml-1">{resource.type}</span>
              </Badge>
              {resource.views && (
                <div className="flex items-center text-sm text-muted-foreground">
                  <Eye className="mr-1 h-3 w-3" />
                  {resource.views}
                </div>
              )}
            </div>
            <CardTitle className="text-xl line-clamp-2 hover:text-primary transition-colors">
              {resource.title}
            </CardTitle>
            {resource.author && (
              <CardDescription className="text-sm">
                By: {resource.author}
              </CardDescription>
            )}
          </CardHeader>
          
          <CardContent className="py-0 flex-grow">
            <p className="text-muted-foreground line-clamp-3">
              {resource.description}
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
              asChild
            >
              <Link href={`/resources/${resource.id}`}>
                View Details
              </Link>
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}