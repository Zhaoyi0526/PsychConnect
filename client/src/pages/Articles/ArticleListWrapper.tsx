import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { formatDistance } from "date-fns";
import {
  Eye,
  ThumbsUp,
  MessageSquare,
  Plus,
  Calendar,
  Clock,
  Filter,
  Trash
} from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { InteractionButtons } from "@/components/InteractionButtons";
import { ArticleCard } from "@/components/ArticleCard"; // Import our new component
import { eventBus } from "@/lib/events";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Article {
  id: number;
  title: string;
  content: string;
  summary?: string;
  coverImage?: string;
  author: string;
  createdAt: string;
  views: number;
  likes: number;
  comments: number;
  category?: string;
  type?: string;
  userId: number;
  tags?: string[];
}

interface ArticleListWrapperProps {
  manualUser?: any;
  articles?: Article[];
  isLoading?: boolean;
  refetch?: () => void;
}

const ArticleListWrapper = ({ 
  manualUser, 
  articles = [] as Article[], 
  isLoading = false,
  refetch = () => {} 
}: ArticleListWrapperProps) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Listen for like events to update article list
  useEffect(() => {
    if (!refetch) return;
    
    // Subscribe to content-liked events
    const unsubscribe = eventBus.subscribe('content-liked', (data) => {
      if (data.contentType === 'article') {
        console.log(`ArticleList: Detected like change for article ${data.contentId}, refetching list`);
        
        // Instead of immediate refetch, slightly delay to ensure server has updated
        // This helps with potential race conditions when multiple components update at once
        setTimeout(() => {
          // Refetch the article list when any article is liked/unliked
          refetch();
        }, 300);
      }
    });
    
    return () => {
      unsubscribe();
    };
  }, [refetch]);

  // Format date relative to now
  const formatDate = (dateString: string) => {
    return formatDistance(new Date(dateString), new Date(), { addSuffix: true });
  };

  // Get unique categories from articles - ensure articles is an array
  const articlesArray = Array.isArray(articles) ? articles : [];
  
  const categories = articlesArray.length > 0
    ? Array.from(new Set(articlesArray.map(article => article.category).filter(Boolean)))
    : [];

  // Filter articles based on active tab and category filter - ensure articles is an array
  const filteredArticles = articlesArray.length > 0
    ? articlesArray
        .filter((article) => {
          if (categoryFilter && categoryFilter !== "all" && article.category !== categoryFilter) {
            return false;
          }
          
          if (activeTab === "case-studies" && article.type !== "case_study") {
            return false;
          }
          
          if (activeTab === "research" && article.type !== "research_summary") {
            return false;
          }
          
          return true;
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold">{t("articles.title")}</h1>
        <Button asChild>
          <Link to="/articles/create">
            <Plus className="mr-2 h-4 w-4" />
            {t("articles.createButton")}
          </Link>
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <Tabs defaultValue="all" onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList>
            <TabsTrigger value="all">{t("articles.allTab")}</TabsTrigger>
            <TabsTrigger value="case-studies">{t("articles.caseStudiesTab")}</TabsTrigger>
            <TabsTrigger value="research">{t("articles.researchTab")}</TabsTrigger>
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
                <span>{categoryFilter || t("articles.filter")}</span>
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category || "unknown"}>
                  {category}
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
              <div className="h-48 bg-muted"></div>
              <CardHeader className="pb-2">
                <div className="flex justify-between">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3" />
                
                <div className="flex items-center mt-4">
                  <Skeleton className="h-8 w-8 rounded-full mr-2" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </CardContent>
              <CardFooter className="pt-2 text-sm text-muted-foreground">
                <div className="flex justify-between w-full">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </CardFooter>
            </Card>
          ))
        ) : filteredArticles.length > 0 ? (
          // Use our new ArticleCard component with standalone state management
          filteredArticles.map((article) => (
            <div key={article.id} className="relative">
              <ArticleCard 
                article={article} 
                user={manualUser} 
              />

              {/* Add the delete button outside the CardFooter */}
              {manualUser && (manualUser.id === article.userId || manualUser.role === 'admin') && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute top-2 left-2 h-7 w-7 rounded-full bg-background/80 text-destructive hover:text-destructive/80 hover:bg-background shadow-[0_3px_10px_rgba(0,0,0,0.03)]"
                  onClick={async (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    if (confirm("Are you sure you want to delete this article?")) {
                      try {
                        const response = await fetch(`/api/articles/${article.id}`, {
                          method: 'DELETE',
                          credentials: 'include'
                        });
                        
                        if (response.ok) {
                          // Clear the cache and force a refetch
                          queryClient.invalidateQueries({ queryKey: ['/api/articles'] });
                          
                          // Force an immediate refetch
                          await refetch();
                          
                          // Show success message
                          alert("Article deleted successfully");
                        } else {
                          const errorData = await response.json().catch(() => ({}));
                          throw new Error(errorData.message || "Failed to delete article");
                        }
                      } catch (err) {
                        console.error("Delete error:", err);
                        alert(err instanceof Error ? err.message : "Failed to delete article");
                      }
                    }
                  }}
                >
                  <Trash className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-10">
            <p className="text-muted-foreground mb-4">{t("articles.noArticles")}</p>
            <Button asChild>
              <Link to="/articles/create">
                <Plus className="mr-2 h-4 w-4" />
                {t("articles.createButton")}
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArticleListWrapper;