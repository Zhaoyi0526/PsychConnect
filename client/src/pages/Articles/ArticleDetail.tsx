import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { formatDistance, format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { checkAuthentication } from "@/lib/auth-utils";
import { eventBus } from "@/lib/events";
import {
  Calendar,
  User,
  Eye,
  ThumbsUp,
  MessageSquare,
  Clock,
  ChevronLeft,
  Tag,
  Bookmark
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

interface ArticleDetailProps {
  id: string;
}

const ArticleDetail = ({ id }: ArticleDetailProps) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [user, setUser] = useState<any>(null);
  const isAuthenticated = !!user;
  
  // Use direct API check for authentication
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await checkAuthentication();
        if (userData) {
          setUser(userData);
          console.log("Direct API auth successful in ArticleDetail", userData);
        }
      } catch (error) {
        console.error("Auth check failed in ArticleDetail:", error);
      }
    };
    
    fetchUser();
  }, []);

  // Fetch article details
  const { data: article, isLoading: isLoadingArticle, refetch: refetchArticle } = useQuery({
    queryKey: [`/api/articles/${id}`],
    refetchOnMount: true,
    staleTime: 0, // Consider data stale immediately so we always refetch
  });
  
  // Fetch user interaction status for this article
  const interactionQueryKey = [`/api/user/interactions/article/${id}`];
  const { data: interactionData, refetch: refetchInteraction } = useQuery({
    queryKey: interactionQueryKey,
    enabled: !!user && !!id, // Only run if user is logged in and we have an article ID
    staleTime: 0,
  });
  
  // Listen for like/interaction events to force refetching of article data
  useEffect(() => {
    if (!id) return;
    
    // Subscribe to content-liked events for this specific article
    const unsubscribe = eventBus.subscribe('content-liked', (data) => {
      if (data.contentType === 'article' && data.contentId === Number(id)) {
        console.log(`ArticleDetail: Detected like change for article ${id}, refetching data`);
        // Immediately refetch the article data when a like event is detected
        refetchArticle();
      }
    });
    
    return () => {
      unsubscribe();
    };
  }, [id, refetchArticle]);

  // Fetch comments
  const commentsQueryKey = [`/api/comments`, { targetType: 'article', targetId: id }];
  const { data: comments = [], isLoading: isLoadingComments } = useQuery<any[]>({
    queryKey: commentsQueryKey,
    queryFn: async () => {
      try {
        // Direct fetch instead of using apiRequest to debug
        const response = await fetch(`/api/comments?targetType=article&targetId=${id}`);
        const data = await response.json();
        console.log('Comments response data:', data);
        return data || [];
      } catch (error) {
        console.error('Error fetching comments:', error);
        return [];
      }
    },
    refetchInterval: 3000, // Refetch every 3 seconds
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  // Handle submitting a comment
  const handleSubmitComment = async () => {
    if (!commentText.trim()) return;
    
    setIsSubmitting(true);
    try {
      // Submit comment
      const response = await apiRequest("POST", "/api/comments", {
        content: commentText,
        targetType: "article",
        targetId: parseInt(id)
      });
      
      const data = await response.json();
      console.log('Comment submission response:', data);
      
      // Clear comment text
      setCommentText("");
      
      // Invalidate all related queries more aggressively
      await Promise.all([
        // Invalidate comments for this article
        queryClient.invalidateQueries({ 
          queryKey: commentsQueryKey,
          refetchType: 'all' 
        }),
        
        // Invalidate this specific article 
        queryClient.invalidateQueries({ 
          queryKey: [`/api/articles/${id}`],
          refetchType: 'all'
        }),
        
        // Invalidate all articles to update comment counts in lists
        queryClient.invalidateQueries({ 
          queryKey: ['/api/articles'],
          refetchType: 'all'
        })
      ]);
      
      // Force an immediate refetch of both article and comments
      refetchArticle();
      
      toast({
        title: "Comment posted",
        description: "Your comment has been successfully posted.",
      });
    } catch (error) {
      let message = "Failed to post comment. Please try again.";
      if (error instanceof Error) {
        message = error.message;
      }
      
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format date in a readable format
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'PPP');
  };

  // Format relative time (e.g., "2 days ago")
  const formatRelativeTime = (dateString: string) => {
    return formatDistance(new Date(dateString), new Date(), { addSuffix: true });
  };

  if (isLoadingArticle) {
    return (
      <div className="space-y-6">
        <div className="flex items-center mb-6">
          <Button variant="ghost" size="sm" asChild className="mr-4">
            <Link href="/articles">
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back to Articles
            </Link>
          </Button>
        </div>
        
        <div className="space-y-4 animate-pulse">
          <Skeleton className="h-10 w-3/4" />
          
          <div className="flex items-center space-x-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-6 w-40" />
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
          </div>
          
          <Skeleton className="h-64 w-full" />
          
          <Separator />
          
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-heading font-bold mb-2">Article not found</h2>
        <p className="text-muted-foreground mb-6">The article you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link href="/articles">Back to Articles</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="sm" asChild className="mr-4">
          <Link href="/articles">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Articles
          </Link>
        </Button>
        
        {article.category && (
          <Badge variant="outline" className="mr-2">
            {article.category}
          </Badge>
        )}
        
        {article.type && (
          <Badge variant={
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
      
      <article>
        <h1 className="text-3xl md:text-4xl font-heading font-bold mb-6">
          {article.title}
        </h1>
        
        <div className="flex flex-wrap items-center mb-6 gap-4">
          <div className="flex items-center">
            <Avatar className="h-10 w-10 mr-2">
              <AvatarFallback>
                {article.author?.charAt(0)?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">
                {t("articles.detail.author")} {article.author || t("article.anonymousAuthor")}
              </div>
              <div className="text-xs text-muted-foreground flex items-center">
                {t("articles.detail.publishedOn")} {formatDate(article.createdAt)}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 text-sm text-muted-foreground ml-auto">
            <div className="flex items-center">
              <Eye className="mr-1 h-4 w-4" />
              <span>{article.views}</span>
            </div>
            <div className="flex items-center">
              <Button 
                variant={interactionData?.liked ? "default" : "ghost"} 
                size="sm" 
                className={`flex items-center gap-1 ${interactionData?.liked ? "bg-primary text-primary-foreground" : ""}`}
                onClick={async () => {
                  try {
                    const response = await apiRequest('POST', '/api/like', {
                      contentType: 'article',
                      contentId: parseInt(id)
                    });
                    
                    // Get the updated like state
                    const data = await response.json();
                    console.log('Like response:', data);
                    
                    // Emit an event to notify other components about the like action
                    // Use the actual server-provided likes count from the API response
                    eventBus.publish('content-liked', {
                      contentType: 'article',
                      contentId: parseInt(id),
                      isLiked: data.isLiked,
                      likeCount: data.likes
                    });
                    
                    // More aggressive refetching to update UI everywhere
                    await Promise.all([
                      queryClient.invalidateQueries({ queryKey: [`/api/articles/${id}`] }),
                      queryClient.invalidateQueries({ queryKey: [`/api/articles`] }),
                      queryClient.invalidateQueries({ queryKey: [`/api/user/interactions/article/${id}`] })
                    ]);
                    
                    // Immediate refetch both article and interaction data
                    refetchArticle();
                    refetchInteraction();
                    
                    toast({
                      title: data.isLiked ? "Article liked" : "Article unliked",
                      description: "Thank you for your feedback!",
                    });
                  } catch (error) {
                    toast({
                      title: "Error",
                      description: "Could not like the article",
                      variant: "destructive"
                    });
                  }
                }}
              >
                <ThumbsUp className={`h-4 w-4 ${interactionData?.liked ? "fill-current" : ""}`} />
                <span>{article.likes || 0}</span>
              </Button>
            </div>
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-1"
                onClick={() => {
                  const commentInput = document.getElementById('comment-input');
                  if (commentInput) {
                    commentInput.scrollIntoView({ behavior: 'smooth' });
                    commentInput.focus();
                  }
                }}
              >
                <MessageSquare className="h-4 w-4" />
                <span>{comments?.length || 0}</span>
              </Button>
            </div>
            <div className="flex items-center">
              <Button 
                variant="ghost" 
                size="sm"
                className="flex items-center gap-1"
                onClick={async () => {
                  try {
                    const response = await apiRequest('POST', '/api/save', {
                      contentType: 'article',
                      contentId: parseInt(id)
                    });
                    
                    // Get the updated save state
                    const data = await response.json();
                    console.log('Save response:', data);
                    
                    // More aggressive refetching to update UI everywhere
                    await Promise.all([
                      queryClient.invalidateQueries({ queryKey: [`/api/articles/${id}`] }),
                      queryClient.invalidateQueries({ queryKey: [`/api/articles`] }),
                      queryClient.invalidateQueries({ queryKey: [`/api/user/interactions/article/${id}`] })
                    ]);
                    
                    // Immediate refetch
                    refetchArticle();
                    
                    toast({
                      title: data.isSaved ? "Article saved" : "Article removed",
                      description: data.isSaved ? "Article has been saved to your bookmarks" : "Article has been removed from your bookmarks",
                    });
                  } catch (error) {
                    toast({
                      title: "Error",
                      description: "Could not save the article",
                      variant: "destructive"
                    });
                  }
                }}
              >
                <Bookmark className="h-4 w-4" />
                Save
              </Button>
            </div>
          </div>
        </div>
        
        {article.coverImage && (
          <div className="mb-6">
            <img 
              src={article.coverImage}
              alt={article.title}
              className="w-full max-h-96 object-cover rounded-md"
            />
          </div>
        )}
        
        {article.summary && (
          <div className="bg-muted p-4 rounded-md mb-6 italic">
            {article.summary}
          </div>
        )}
        
        <div className="prose prose-sm sm:prose lg:prose-lg dark:prose-invert max-w-none mb-6">
          {article.content.split('\n').map((paragraph: string, index: number) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        
        {article.tags && article.tags.length > 0 && (
          <div className="flex items-center flex-wrap gap-2 mt-6">
            <Tag className="h-4 w-4 text-muted-foreground" />
            {article.tags.map((tag: string, index: number) => (
              <Badge key={index} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </article>
      
      <Separator className="my-8" />
      
      {/* Comments section */}
      <div>
        <h2 className="text-xl font-heading font-semibold mb-4">
          {t("articles.detail.commentsTitle")}
        </h2>
        
        {isAuthenticated ? (
          <div className="mb-6 space-y-4">
            <Textarea 
              id="comment-input"
              placeholder={t("articles.detail.commentInputPlaceholder")}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="min-h-[100px] border-2 border-primary/50 shadow-sm"
            />
            <div className="flex justify-end">
              <Button onClick={handleSubmitComment} disabled={isSubmitting || !commentText.trim()}>
                {isSubmitting ? "Posting..." : t("articles.detail.commentButton")}
              </Button>
            </div>
          </div>
        ) : (
          <Card className="mb-6">
            <CardContent className="py-4 text-center">
              <p className="text-muted-foreground mb-2">
                Please log in to post a comment
              </p>
              <Button asChild>
                <Link href="/login">Login</Link>
              </Button>
            </CardContent>
          </Card>
        )}
        
        {isLoadingComments ? (
          // Loading state for comments
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <div className="flex items-center space-x-2 animate-pulse">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="animate-pulse">
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-5/6 mb-2" />
                  <Skeleton className="h-4 w-4/6" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : comments && comments.length > 0 ? (
          <div className="space-y-4">
            {comments.map((comment: any) => (
              <Card key={comment.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>
                        {comment.author?.charAt(0)?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">
                        {comment.author || "Anonymous"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatRelativeTime(comment.createdAt)}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p>{comment.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">
                {t("articles.detail.noComments")}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Related articles section would go here */}
    </div>
  );
};

export default ArticleDetail;
