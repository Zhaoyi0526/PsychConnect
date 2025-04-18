import { useState } from "react";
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

  // Format date relative to now
  const formatDate = (dateString: string) => {
    return formatDistance(new Date(dateString), new Date(), { addSuffix: true });
  };

  // Get unique categories from articles
  const categories = articles && articles.length > 0
    ? Array.from(new Set(articles.map(article => article.category).filter(Boolean)))
    : [];

  // Filter articles based on active tab and category filter
  const filteredArticles = articles && articles.length > 0
    ? articles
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
          filteredArticles.map((article) => (
            <Card key={article.id} className="overflow-hidden hover:shadow-md transition-shadow">
              {article.coverImage ? (
                <div className="relative h-48">
                  <img 
                    src={article.coverImage}
                    alt={article.title}
                    className="h-full w-full object-cover"
                  />
                  {article.type && (
                    <Badge className="absolute top-2 right-2" variant={
                      article.type === "case_study" ? "secondary" : 
                      article.type === "research_summary" ? "outline" : 
                      "default"
                    }>
                      {article.type === "case_study" ? "Case Study" : 
                       article.type === "research_summary" ? "Research" : 
                       "Article"}
                    </Badge>
                  )}
                </div>
              ) : (
                <div className="h-48 bg-muted flex items-center justify-center">
                  <span className="text-muted-foreground">{t("article.noCoverImage")}</span>
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex justify-between">
                  <CardTitle className="font-heading text-xl">
                    <Link to={`/articles/${article.id}`} className="hover:text-primary">
                      {article.title}
                    </Link>
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <p className="text-muted-foreground line-clamp-3 mb-4">
                  {article.summary || article.content.substring(0, 150)}...
                </p>
                <div className="flex items-center">
                  <Avatar className="h-8 w-8 mr-2">
                    <AvatarFallback>
                      {article.author?.charAt(0)?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-sm">
                    <div className="font-medium">
                      {article.author || t("article.anonymousAuthor")}
                    </div>
                    <div className="text-muted-foreground flex items-center text-xs">
                      <Calendar className="mr-1 h-3 w-3" />
                      {formatDate(article.createdAt)}
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-2 text-xs text-muted-foreground border-t flex flex-wrap">
                <div className="w-full mb-2">
                  <InteractionButtons 
                    contentType="article"
                    contentId={article.id}
                    likes={article.likes}
                    commentsCount={article.comments || 0}
                    size="sm"
                    onCommentClick={() => {
                      window.location.href = `/articles/${article.id}#comments`;
                    }}
                  />
                </div>
                <div className="flex justify-between w-full mt-1">
                  <div className="flex items-center">
                    <Eye className="mr-1 h-3 w-3" />
                    <span>{article.views}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="mr-1 h-3 w-3" />
                    {formatDate(article.createdAt).split(' ')[0]}
                  </div>
                  <div className="flex items-center">
                    {manualUser && (manualUser.id === article.userId || manualUser.role === 'admin') && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-5 w-5 text-destructive hover:text-destructive/80"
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
                        <Trash className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardFooter>
            </Card>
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