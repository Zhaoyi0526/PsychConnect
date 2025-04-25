import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useRoute, useParams, useLocation } from "wouter";
import { formatDistance, format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { eventBus } from "@/lib/events";
// Use direct API authentication instead of useAuth
import { checkAuthentication } from "@/lib/auth-utils";
import { Journal, Comment } from "@shared/schema";
import {
  Calendar,
  User,
  Eye,
  ThumbsUp,
  MessageSquare,
  Clock,
  ChevronLeft,
  Lock,
  Users,
  BrainCog
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { InteractionButtons } from "@/components/InteractionButtons";

interface JournalDetailProps {
  id?: string;
}

const JournalDetail = ({ id: propId }: JournalDetailProps) => {
  const params = useParams<{ id: string }>();
  const id = propId || params.id;
  
  const { t } = useTranslation();
  const { toast } = useToast();
  
  // Use direct authentication instead of useAuth
  const [user, setUser] = useState<any>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Check authentication directly with API
  useEffect(() => {
    setIsLoadingAuth(true);
    checkAuthentication()
      .then(userData => {
        if (userData) {
          console.log("Journal Detail: Authentication successful", userData);
          setUser(userData);
          setIsAuthenticated(true);
        } else {
          console.log("Journal Detail: User not authenticated");
          setUser(null);
          setIsAuthenticated(false);
        }
      })
      .catch(err => {
        console.error("Journal Detail: Error checking authentication:", err);
        setUser(null);
        setIsAuthenticated(false);
      })
      .finally(() => {
        setIsLoadingAuth(false);
      });
  }, []);

  // Fetch journal details with a longer stale time to prevent excessive refetching
  const { data: journal, isLoading: isLoadingJournal, refetch: refetchJournal } = useQuery<Journal>({
    queryKey: [`/api/journals/${id}`],
    refetchOnMount: 'always', // Always refetch initial data on mount
    staleTime: 10000, // Consider data fresh for 10 seconds
    cacheTime: 60000, // Keep in cache for 1 minute
    refetchInterval: false // Don't automatically refetch
  });
  
  // Listen for like/interaction events to force refetching of journal data
  useEffect(() => {
    if (!id) return;
    
    // Subscribe to content-liked events for this specific journal
    const unsubscribe = eventBus.subscribe('content-liked', (data) => {
      if (data.contentType === 'journal' && data.contentId === Number(id)) {
        console.log(`JournalDetail: Detected like change for journal ${id}, refetching data`);
        // Immediately refetch the journal data when a like event is detected
        refetchJournal();
      }
    });
    
    return () => {
      unsubscribe();
    };
  }, [id, refetchJournal]);

  // Fetch comments
  const { data: comments = [], isLoading: isLoadingComments } = useQuery<Comment[]>({
    queryKey: [`/api/comments?targetType=journal&targetId=${id}`],
  });

  // Handle submitting a comment
  const handleSubmitComment = async () => {
    if (!commentText.trim() || !id) return;
    
    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/comments", {
        content: commentText,
        targetType: "journal",
        targetId: parseInt(id)
      });
      
      // Clear comment text and refetch comments
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: [`/api/comments?targetType=journal&targetId=${id}`] });
      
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
  const formatDate = (dateValue: string | Date | null) => {
    if (!dateValue) return '';
    const date = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
    return format(date, 'PPP');
  };

  // Format relative time (e.g., "2 days ago")
  const formatRelativeTime = (dateValue: string | Date | null) => {
    if (!dateValue) return '';
    const date = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
    return formatDistance(date, new Date(), { addSuffix: true });
  };
  
  // Fetch author information
  const [authorName, setAuthorName] = useState("User");
  
  useEffect(() => {
    if (journal?.userId) {
      // Fetch the author's information
      fetch(`/api/users/${journal.userId}`)
        .then(res => {
          if (!res.ok) throw new Error("Failed to fetch author info");
          return res.json();
        })
        .then(authorData => {
          setAuthorName(authorData.username || authorData.fullName || "User");
        })
        .catch(err => {
          console.error("Error fetching author info:", err);
          // If error, keep the default name
        });
    }
  }, [journal?.userId]);
  
  // Function to get author name
  const getAuthorName = (userId: number) => {
    // If the user is the current logged in user
    if (user && user.id === userId) {
      return user.username;
    }
    
    // If it's the journal author
    if (journal && userId === journal.userId) {
      return authorName;
    }
    
    // For other users in comments
    return "User";
  };
  
  // Navigate to AI analysis page
  const [_, navigate] = useLocation();
  const goToAnalysisPage = () => {
    navigate(`/journals/${id}/analyze`);
  };

  if (isLoadingJournal) {
    return (
      <div className="space-y-6">
        <div className="flex items-center mb-6">
          <Button variant="ghost" size="sm" asChild className="mr-4">
            <Link to="/journals">
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back to Journals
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

  if (!journal) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-heading font-bold mb-2">Journal not found</h2>
        <p className="text-muted-foreground mb-6">The journal you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link to="/journals">Back to Journals</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="sm" asChild className="mr-4">
          <Link to="/journals">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Journals
          </Link>
        </Button>
        
        <Badge variant={
          journal.visibility === "public" ? "default" : 
          journal.visibility === "private" ? "outline" : 
          "secondary"
        } className="flex items-center">
          {journal.visibility === "public" ? (
            <Eye className="mr-1 h-3 w-3" />
          ) : journal.visibility === "private" ? (
            <Lock className="mr-1 h-3 w-3" />
          ) : (
            <Users className="mr-1 h-3 w-3" />
          )}
          {t(`journal.visibility.${journal.visibility}`)}
        </Badge>
      </div>
      
      <div>
        <h1 className="text-3xl font-heading font-bold mb-4">
          {journal.title}
        </h1>
        
        <div className="flex items-center mb-4">
          <Avatar className="h-10 w-10 mr-2">
            <AvatarFallback>
              {getAuthorName(journal.userId).charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">
              {getAuthorName(journal.userId)}
            </div>
            <div className="text-sm text-muted-foreground">
              <time dateTime={journal.createdAt?.toString()}>
                {formatDate(journal.createdAt)}
              </time>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center mb-6">
          <div className="mr-6 mb-2">
            <InteractionButtons
              contentType="journal"
              contentId={Number(id)}
              likes={journal.likes || 0}
              commentsCount={comments?.length || 0}
              size="default"
              key={`journal-detail-interaction-${id}-${Date.now()}`} // Use timestamp to force re-render
            />
          </div>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="flex-shrink-0 flex justify-center items-center w-5 h-5">
                <Eye className="h-4 w-4" />
              </div>
              <span>{journal.views || 0} views</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="flex-shrink-0 flex justify-center items-center w-5 h-5">
                <Clock className="h-4 w-4" />
              </div>
              <span>{formatRelativeTime(journal.createdAt)}</span>
            </div>
          </div>
        </div>
        
        <Separator className="my-6" />
        
        {/* Journal content */}
        <div className="prose prose-sm sm:prose lg:prose-lg dark:prose-invert max-w-none">
          <div dangerouslySetInnerHTML={{ __html: journal.content }} />
        </div>
        
        {journal.tags && journal.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-6">
            {journal.tags.map((tag: string, index: number) => (
              <Badge key={index} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        )}
        
        {/* AI Analysis Button */}
        {isAuthenticated && (
          <div className="mt-8">
            <Button 
              onClick={goToAnalysisPage} 
              variant="default" 
              className="w-full sm:w-auto"
              size="lg"
            >
              <BrainCog className="mr-2 h-5 w-5" />
              Analyze with AI
            </Button>
            <p className="text-sm text-muted-foreground mt-2">
              Get AI-powered insights about your journal entry's mood, emotions, and thought patterns.
            </p>
          </div>
        )}
      </div>
      
      <Separator className="my-8" />
      
      {/* Comments section */}
      <div>
        <h2 className="text-xl font-heading font-semibold mb-4">
          {t("journal.detail.commentsTitle")}
        </h2>
        
        {isAuthenticated ? (
          <div className="mb-6 space-y-4">
            <Textarea 
              placeholder={t("journal.detail.commentInputPlaceholder")}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="min-h-[100px]"
            />
            <div className="flex justify-end">
              <Button onClick={handleSubmitComment} disabled={isSubmitting || !commentText.trim()}>
                {isSubmitting ? "Posting..." : t("journal.detail.commentButton")}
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
                <Link to="/auth">Login</Link>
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
                        {getAuthorName(comment.userId).charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">
                        {getAuthorName(comment.userId)}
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
                {t("journal.detail.noComments")}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default JournalDetail;
