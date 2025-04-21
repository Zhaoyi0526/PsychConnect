import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { formatDistance } from "date-fns";
import {
  Plus,
  Filter,
  Book,
  FileText,
  Video,
  Wrench,
  Eye,
  ThumbsUp,
  ExternalLink,
  Calendar
} from "lucide-react";
import { InteractionButtons } from "@/components/InteractionButtons";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Resource {
  id: number;
  title: string;
  description: string;
  coverImage?: string;
  type: string;
  category?: string;
  author?: string;
  difficulty?: string;
  createdAt: string;
  contributorId: number;
  views: number;
  likes: number;
  tags?: string[];
}

interface ResourceListWrapperProps {
  manualUser?: any;
  resources?: Resource[];
  isLoading?: boolean;
  refetch?: () => void;
}

// Helper function to get icon based on resource type
const getResourceIcon = (type: string) => {
  switch (type) {
    case "book":
      return <Book className="h-5 w-5" />;
    case "article":
      return <FileText className="h-5 w-5" />;
    case "video":
      return <Video className="h-5 w-5" />;
    case "tool":
      return <Wrench className="h-5 w-5" />;
    default:
      return <FileText className="h-5 w-5" />;
  }
};

const ResourceListWrapper = ({ 
  manualUser, 
  resources = [],
  isLoading = false,
  refetch
}: ResourceListWrapperProps) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [deleteInProgress, setDeleteInProgress] = useState(false);
  
  // Delete resource handler
  const handleDelete = async (id: number) => {
    if (!manualUser || deleteInProgress) return;
    if (!confirm(t("resources.confirmDelete"))) return;
    
    try {
      setDeleteInProgress(true);
      const response = await fetch(`/api/resources/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        console.log("Resource deleted successfully");
        if (refetch) {
          refetch();
        }
      } else {
        console.error("Failed to delete resource:", await response.text());
      }
    } catch (error) {
      console.error("Error deleting resource:", error);
    } finally {
      setDeleteInProgress(false);
    }
  };

  // Format date relative to now
  const formatDate = (dateString: string) => {
    return formatDistance(new Date(dateString), new Date(), { addSuffix: true });
  };

  // Get unique categories from resources
  const categories = resources && resources.length > 0
    ? Array.from(new Set(resources.map(resource => resource.category).filter(Boolean)))
    : [];

  // Filter resources based on active tab and category filter
  const filteredResources = resources && resources.length > 0
    ? resources
        .filter((resource) => {
          if (categoryFilter && resource.category !== categoryFilter) {
            return false;
          }
          
          if (activeTab === "books" && resource.type !== "book") {
            return false;
          }
          
          if (activeTab === "articles" && resource.type !== "article") {
            return false;
          }
          
          if (activeTab === "videos" && resource.type !== "video") {
            return false;
          }
          
          if (activeTab === "tools" && resource.type !== "tool") {
            return false;
          }
          
          return true;
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold">{t("resources.title")}</h1>
        <Button asChild>
          <Link to="/resources/add">
            <Plus className="mr-2 h-4 w-4" />
            {t("resources.addButton")}
          </Link>
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <Tabs defaultValue="all" onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList>
            <TabsTrigger value="all">{t("resources.allTab")}</TabsTrigger>
            <TabsTrigger value="books">{t("resources.booksTab")}</TabsTrigger>
            <TabsTrigger value="articles">{t("resources.articlesTab")}</TabsTrigger>
            <TabsTrigger value="videos">{t("resources.videosTab")}</TabsTrigger>
            <TabsTrigger value="tools">{t("resources.toolsTab")}</TabsTrigger>
          </TabsList>
        </Tabs>
        
        <div className="w-full md:w-64">
          <Select 
            value={categoryFilter} 
            onValueChange={setCategoryFilter}
          >
            <SelectTrigger>
              <div className="flex items-center">
                <Filter className="h-4 w-4 mr-2" />
                <span>{categoryFilter || t("resources.filter")}</span>
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category || "uncategorized"}>
                  {category || "Uncategorized"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          // Loading state
          Array(6).fill(0).map((_, i) => (
            <Card key={i} className="overflow-hidden animate-pulse">
              <div className="h-40 bg-muted"></div>
              <CardHeader className="pb-2">
                <div className="flex justify-between">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-6 w-6 rounded-full" />
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3" />
                
                <div className="flex flex-wrap gap-1 mt-4">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              </CardContent>
              <CardFooter className="pt-2 text-sm text-muted-foreground border-t">
                <div className="flex justify-between w-full">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </CardFooter>
            </Card>
          ))
        ) : filteredResources.length > 0 ? (
          filteredResources.map((resource) => (
            <Card key={resource.id} className="overflow-hidden hover:shadow-[0_3px_10px_rgba(0,0,0,0.03)] transition-all duration-300">
              <div className="relative">
                {resource.coverImage ? (
                  <img 
                    src={resource.coverImage}
                    alt={resource.title}
                    className="h-40 w-full object-cover"
                  />
                ) : (
                  <div className="h-40 bg-muted flex items-center justify-center">
                    <div className="h-16 w-16 flex items-center justify-center bg-primary/10 text-primary rounded-full">
                      {getResourceIcon(resource.type)}
                    </div>
                  </div>
                )}
                <Badge 
                  className="absolute top-2 right-2" 
                  variant={
                    resource.type === "book" ? "default" : 
                    resource.type === "video" ? "secondary" : 
                    resource.type === "tool" ? "outline" : 
                    "default"
                  }
                >
                  {t(`resourceTypes.${resource.type}`) || resource.type}
                </Badge>
              </div>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="font-heading text-xl">
                    <Link to={`/resources/${resource.id}`} className="hover:text-primary">
                      {resource.title}
                    </Link>
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <p className="text-muted-foreground line-clamp-2 mb-3">
                  {resource.description}
                </p>
                
                <div className="flex justify-between items-center mt-2">
                  {resource.author && (
                    <div className="text-sm font-medium">
                      {t("resources.detail.author")}: {resource.author}
                    </div>
                  )}
                  
                  {resource.difficulty && (
                    <Badge variant="outline">
                      {t(`resourceDifficulty.${resource.difficulty}`) || resource.difficulty}
                    </Badge>
                  )}
                </div>
                
                {resource.tags && resource.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {resource.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {resource.tags.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{resource.tags.length - 3} more
                      </Badge>
                    )}
                  </div>
                )}
              </CardContent>
              <CardFooter className="pt-2 text-sm text-muted-foreground border-t flex-col">
                <div className="w-full mb-2">
                  <InteractionButtons
                    contentType="resource"
                    contentId={resource.id}
                    likes={resource.likes}
                    size="sm"
                    onCommentClick={() => {
                      window.location.href = `/resources/${resource.id}#comments`;
                    }}
                  />
                </div>
                
                <div className="flex justify-between w-full mt-2">
                  <div className="flex items-center">
                    <Eye className="mr-1 h-3 w-3" />
                    <span className="text-xs">{resource.views}</span>
                  </div>
                  
                  <div className="flex space-x-2">
                    {manualUser && manualUser.id === resource.contributorId && (
                      <Button 
                        size="sm" 
                        variant="destructive" 
                        onClick={() => handleDelete(resource.id)}
                        disabled={deleteInProgress}
                      >
                        Delete
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" asChild className="p-0">
                      <Link to={`/resources/${resource.id}`}>
                        View Details
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-10">
            <p className="text-muted-foreground mb-4">{t("resources.noResources")}</p>
            <Button asChild>
              <Link to="/resources/add">
                <Plus className="mr-2 h-4 w-4" />
                {t("resources.addButton")}
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResourceListWrapper;