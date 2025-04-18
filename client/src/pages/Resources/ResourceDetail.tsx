import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { formatDistance, format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { checkAuthentication } from "@/lib/auth-utils";
import {
  ChevronLeft,
  ExternalLink,
  Calendar,
  Eye,
  ThumbsUp,
  Globe,
  Book,
  FileText,
  Video,
  Wrench,
  Podcast,
  Tag,
  BookMarked,
  Share2,
  School
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Helper function to get icon based on resource type
const getResourceIcon = (type: string) => {
  switch (type) {
    case "book":
      return <Book className="h-5 w-5" />;
    case "article":
      return <FileText className="h-5 w-5" />;
    case "video":
      return <Video className="h-5 w-5" />;
    case "podcast":
      return <Podcast className="h-5 w-5" />;
    case "tool":
      return <Wrench className="h-5 w-5" />;
    case "website":
      return <Globe className="h-5 w-5" />;
    default:
      return <BookMarked className="h-5 w-5" />;
  }
};

interface ResourceDetailProps {
  id: string;
}

const ResourceDetail = ({ id }: ResourceDetailProps) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const isAuthenticated = !!user;
  
  // Use direct API check for authentication
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await checkAuthentication();
        if (userData) {
          setUser(userData);
          console.log("Direct API auth successful in ResourceDetail", userData);
        }
      } catch (error) {
        console.error("Auth check failed in ResourceDetail:", error);
      }
    };
    
    fetchUser();
  }, []);

  // Fetch resource details
  const { data: resource, isLoading: isLoadingResource } = useQuery({
    queryKey: [`/api/resources/${id}`],
  });

  // Format date in a readable format
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'PPP');
  };

  // Handle resource actions (like, save, etc.)
  const handleLikeResource = () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please log in to perform this action.",
        variant: "destructive",
      });
      return;
    }
    
    toast({
      title: "Resource liked",
      description: "You have successfully liked this resource.",
    });
  };

  const handleSaveResource = () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please log in to perform this action.",
        variant: "destructive",
      });
      return;
    }
    
    toast({
      title: "Resource saved",
      description: "This resource has been saved to your collection.",
    });
  };

  const handleShareResource = () => {
    // Copy current URL to clipboard
    navigator.clipboard.writeText(window.location.href);
    
    toast({
      title: "Link copied",
      description: "Resource link has been copied to clipboard.",
    });
  };

  if (isLoadingResource) {
    return (
      <div className="space-y-6">
        <div className="flex items-center mb-6">
          <Button variant="ghost" size="sm" asChild className="mr-4">
            <Link href="/resources">
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back to Resources
            </Link>
          </Button>
        </div>
        
        <div className="animate-pulse space-y-6">
          <div className="h-40 bg-muted rounded-lg"></div>
          
          <div>
            <Skeleton className="h-8 w-3/4 mb-2" />
            <Skeleton className="h-5 w-1/3 mb-4" />
            
            <div className="flex space-x-2 mb-4">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          </div>
          
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          
          <div className="flex justify-between">
            <div>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-24 mt-1" />
            </div>
            <Skeleton className="h-10 w-32 rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-heading font-bold mb-2">Resource not found</h2>
        <p className="text-muted-foreground mb-6">The resource you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link href="/resources">Back to Resources</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="sm" asChild className="mr-4">
          <Link href="/resources">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Resources
          </Link>
        </Button>
        
        <Badge variant={
          resource.type === "book" ? "default" : 
          resource.type === "video" ? "secondary" : 
          resource.type === "tool" ? "outline" : 
          "default"
        }>
          {getResourceIcon(resource.type)}
          <span className="ml-1">{t(`resourceTypes.${resource.type}`) || resource.type}</span>
        </Badge>
      </div>
      
      {/* Resource Cover Image */}
      {resource.coverImage ? (
        <div className="w-full rounded-lg overflow-hidden mb-6">
          <img 
            src={resource.coverImage}
            alt={resource.title}
            className="w-full h-56 object-cover"
          />
        </div>
      ) : (
        <div className="w-full h-40 rounded-lg bg-muted flex items-center justify-center mb-6">
          <div className="h-20 w-20 flex items-center justify-center bg-primary/10 text-primary rounded-full">
            {getResourceIcon(resource.type)}
          </div>
        </div>
      )}
      
      {/* Resource Title & Actions */}
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">
          {resource.title}
        </h1>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {resource.category && (
            <Badge variant="outline">
              {resource.category}
            </Badge>
          )}
          
          {resource.difficulty && (
            <Badge variant="secondary">
              <School className="mr-1 h-4 w-4" />
              {t(`resourceDifficulty.${resource.difficulty}`) || resource.difficulty}
            </Badge>
          )}
          
          {resource.language && (
            <Badge variant="outline">
              <Globe className="mr-1 h-4 w-4" />
              {resource.language}
            </Badge>
          )}
        </div>
        
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center">
              <Eye className="mr-1 h-4 w-4" />
              <span>{resource.views} views</span>
            </div>
            <div className="flex items-center">
              <ThumbsUp className="mr-1 h-4 w-4" />
              <span>{resource.likes} likes</span>
            </div>
            <div className="flex items-center">
              <Calendar className="mr-1 h-4 w-4" />
              <span>Added {formatDate(resource.createdAt)}</span>
            </div>
          </div>
          
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={handleLikeResource}>
              <ThumbsUp className="mr-1 h-4 w-4" />
              Like
            </Button>
            <Button variant="outline" size="sm" onClick={handleSaveResource}>
              <BookMarked className="mr-1 h-4 w-4" />
              Save
            </Button>
            <Button variant="outline" size="sm" onClick={handleShareResource}>
              <Share2 className="mr-1 h-4 w-4" />
              Share
            </Button>
          </div>
        </div>
      </div>
      
      <Separator className="my-6" />
      
      {/* Resource Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-heading">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line">
                {resource.description}
              </p>
              
              {resource.tags && resource.tags.length > 0 && (
                <div className="flex items-center flex-wrap gap-2 mt-6">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  {resource.tags.map((tag: string, index: number) => (
                    <Badge key={index} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Related Resources would go here */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-heading">{t("resources.detail.relatedResources")}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center py-4">
                No related resources to display.
              </p>
            </CardContent>
          </Card>
        </div>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-heading">Resource Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {resource.author && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">
                    {t("resources.detail.author")}
                  </h3>
                  <p>{resource.author}</p>
                </div>
              )}
              
              {resource.contributor && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">
                    {t("resources.detail.contributor")}
                  </h3>
                  <div className="flex items-center">
                    <Avatar className="h-6 w-6 mr-2">
                      <AvatarFallback>
                        {resource.contributor?.charAt(0)?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <span>{resource.contributor}</span>
                  </div>
                </div>
              )}
              
              {resource.category && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">
                    {t("resources.detail.category")}
                  </h3>
                  <p>{resource.category}</p>
                </div>
              )}
              
              {resource.type && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">
                    {t("resources.detail.type")}
                  </h3>
                  <p className="flex items-center">
                    {getResourceIcon(resource.type)}
                    <span className="ml-1">
                      {t(`resourceTypes.${resource.type}`) || resource.type}
                    </span>
                  </p>
                </div>
              )}
              
              {resource.difficulty && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">
                    {t("resources.detail.difficulty")}
                  </h3>
                  <p>{t(`resourceDifficulty.${resource.difficulty}`) || resource.difficulty}</p>
                </div>
              )}
              
              {resource.language && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">
                    {t("resources.detail.language")}
                  </h3>
                  <p>{resource.language}</p>
                </div>
              )}
            </CardContent>
            {resource.url && (
              <CardFooter className="border-t pt-4">
                <Button asChild className="w-full">
                  <a href={resource.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    {t("resources.detail.visitButton")}
                  </a>
                </Button>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ResourceDetail;
