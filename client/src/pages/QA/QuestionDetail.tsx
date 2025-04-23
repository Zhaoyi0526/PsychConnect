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
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Eye,
  CheckCircle2,
  Calendar,
  ChevronLeft,
  BadgeCheck,
  Clock
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { insertAnswerSchema } from "@shared/schema";

interface QuestionDetailProps {
  id: string;
}

const QuestionDetail = ({ id }: QuestionDetailProps) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [answerText, setAnswerText] = useState("");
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
          console.log("Direct API auth successful in QuestionDetail", userData);
        }
      } catch (error) {
        console.error("Auth check failed in QuestionDetail:", error);
      }
    };
    
    fetchUser();
  }, []);

  // Fetch question details
  const { data: question, isLoading: isLoadingQuestion, refetch: refetchQuestion } = useQuery({
    queryKey: [`/api/questions/${id}`],
    refetchOnMount: true,
    staleTime: 0 // Consider data stale immediately so we always refetch
  });
  
  // Fetch user interaction status for this question
  const interactionQueryKey = [`/api/user/interactions/question/${id}`];
  const { data: interactionData, refetch: refetchInteraction } = useQuery({
    queryKey: interactionQueryKey,
    enabled: !!user && !!id, // Only run if user is logged in and we have a question ID
    staleTime: 0,
  });
  
  // Listen for like/interaction events to force refetching of question data
  useEffect(() => {
    if (!id) return;
    
    // Subscribe to content-liked events for this specific question
    const likeUnsubscribe = eventBus.subscribe('content-liked', (data) => {
      if (data.contentType === 'question' && data.contentId === Number(id)) {
        console.log(`QuestionDetail: Detected like change for question ${id}, refetching data`);
        // Immediately refetch the question data when a like event is detected
        refetchQuestion();
      }
    });
    
    // Subscribe to content-disliked events for this specific question
    const dislikeUnsubscribe = eventBus.subscribe('content-disliked', (data) => {
      if (data.contentType === 'question' && data.contentId === Number(id)) {
        console.log(`QuestionDetail: Detected dislike change for question ${id}, refetching data`);
        // Immediately refetch the question data when a dislike event is detected
        refetchQuestion();
      }
    });
    
    return () => {
      likeUnsubscribe();
      dislikeUnsubscribe();
    };
  }, [id, refetchQuestion]);

  // Fetch answers
  const { data: answers, isLoading: isLoadingAnswers, refetch: refetchAnswers } = useQuery({
    queryKey: [`/api/questions/${id}/answers`],
  });

  // Handle submitting an answer
  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) return;
    
    setIsSubmitting(true);
    try {
      await apiRequest("POST", `/api/questions/${id}/answers`, {
        content: answerText,
        questionId: parseInt(id)
      });
      
      // Clear answer text and refetch all relevant data
      setAnswerText("");
      
      // Invalidate both answers and the question itself to update answers count everywhere
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [`/api/questions/${id}/answers`] }),
        queryClient.invalidateQueries({ queryKey: [`/api/questions/${id}`] }),
        queryClient.invalidateQueries({ queryKey: ['/api/questions'] })
      ]);
      
      // Immediately refetch answers to update the UI
      await refetchAnswers();
      
      toast({
        title: "Answer submitted",
        description: "Your answer has been successfully submitted.",
      });
    } catch (error) {
      let message = "Failed to submit answer. Please try again.";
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

  if (isLoadingQuestion) {
    return (
      <div className="space-y-6">
        <div className="flex items-center mb-6">
          <Button variant="ghost" size="sm" asChild className="mr-4">
            <Link href="/qa">
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back to Questions
            </Link>
          </Button>
        </div>
        
        <div className="space-y-4 animate-pulse">
          <Skeleton className="h-10 w-3/4" />
          
          <div className="flex justify-between">
            <div className="flex items-center space-x-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-6 w-40" />
            </div>
            <Skeleton className="h-6 w-24" />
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

  if (!question) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-heading font-bold mb-2">Question not found</h2>
        <p className="text-muted-foreground mb-6">The question you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link href="/qa">Back to Questions</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="sm" asChild className="mr-4">
          <Link href="/qa">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Questions
          </Link>
        </Button>
        
        <Badge variant={
          question.status === "open" ? "default" : 
          question.status === "solved" ? "success" : 
          "secondary"
        }>
          {t(`qa.statusLabels.${question.status}`)}
        </Badge>
      </div>
      
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <CardTitle className="text-2xl font-heading">
              {question.title}
            </CardTitle>
            <div className="flex items-center text-sm text-muted-foreground">
              <Eye className="mr-1 h-4 w-4" />
              <span>{question.views} views</span>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <Avatar className="h-10 w-10 mr-2">
                <AvatarFallback>
                  {question.isAnonymous ? "A" : question.author?.charAt(0)?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">
                  {question.isAnonymous ? "Anonymous" : (question.author || "Anonymous")}
                </div>
                <div className="text-xs text-muted-foreground flex items-center">
                  <Calendar className="mr-1 h-3 w-3" />
                  <span>Asked {formatDate(question.createdAt)}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button 
                variant={interactionData?.liked ? "default" : "outline"} 
                size="sm" 
                className={`flex items-center ${interactionData?.liked ? "bg-primary text-primary-foreground" : ""}`}
                onClick={async () => {
                  try {
                    const response = await apiRequest('POST', '/api/like', {
                      contentType: 'question',
                      contentId: parseInt(id)
                    });
                    
                    // Get the updated like state
                    const data = await response.json();
                    console.log('Like response:', data);
                    
                    // Emit an event to notify other components about the like action
                    // Use the server-provided likes count instead of calculating locally
                    eventBus.publish('content-liked', {
                      contentType: 'question',
                      contentId: parseInt(id),
                      isLiked: data.isLiked,
                      likeCount: data.likes, // Use server-provided count
                      fromServer: true // Mark this as coming directly from the server
                    });
                    
                    // More aggressive refetching to update UI everywhere
                    await Promise.all([
                      queryClient.invalidateQueries({ queryKey: [`/api/questions/${id}`] }),
                      queryClient.invalidateQueries({ queryKey: [`/api/questions`] }),
                      queryClient.invalidateQueries({ queryKey: [`/api/user/interactions/question/${id}`] })
                    ]);
                    
                    // Immediate refetch both question and interaction data
                    refetchQuestion();
                    refetchInteraction();
                    
                    toast({
                      title: data.isLiked ? "Question liked" : "Question unliked",
                      description: "Thank you for your feedback!",
                    });
                  } catch (error) {
                    toast({
                      title: "Error",
                      description: "Could not like the question",
                      variant: "destructive"
                    });
                  }
                }}
              >
                <ThumbsUp className={`mr-1 h-4 w-4 ${interactionData?.liked ? "fill-current" : ""}`} />
                {/* Display the server-provided likes count from the cache */}
                <span>{question.upvotes !== undefined ? question.upvotes : 0}</span>
              </Button>
              <Button 
                variant={interactionData?.disliked ? "default" : "outline"} 
                size="sm" 
                className={`flex items-center ${interactionData?.disliked ? "bg-primary text-primary-foreground" : ""}`}
                onClick={async () => {
                  try {
                    const response = await apiRequest('POST', '/api/dislike', {
                      contentType: 'question',
                      contentId: parseInt(id)
                    });
                    
                    // Get the updated dislike state
                    const data = await response.json();
                    console.log('Dislike response:', data);
                    
                    // Emit an event to notify other components about the dislike action
                    // Use the server-provided dislikes count instead of calculating locally
                    eventBus.publish('content-disliked', {
                      contentType: 'question',
                      contentId: parseInt(id),
                      isDisliked: data.isDisliked,
                      dislikeCount: data.dislikes, // Use server-provided count
                      fromServer: true // Mark this as coming directly from the server
                    });
                    
                    // More aggressive refetching to update UI everywhere
                    await Promise.all([
                      queryClient.invalidateQueries({ queryKey: [`/api/questions/${id}`] }),
                      queryClient.invalidateQueries({ queryKey: [`/api/questions`] }),
                      queryClient.invalidateQueries({ queryKey: [`/api/user/interactions/question/${id}`] })
                    ]);
                    
                    // Immediate refetch both question and interaction data
                    refetchQuestion();
                    refetchInteraction();
                    
                    toast({
                      title: data.isDisliked ? "Question disliked" : "Dislike removed",
                      description: "Thank you for your feedback!",
                    });
                  } catch (error) {
                    toast({
                      title: "Error",
                      description: "Could not process this action",
                      variant: "destructive"
                    });
                  }
                }}
              >
                <ThumbsDown className={`mr-1 h-4 w-4 ${interactionData?.disliked ? "fill-current" : ""}`} />
                {/* Display the server-provided dislikes count from the cache */}
                <span>{question.downvotes !== undefined ? question.downvotes : 0}</span>
              </Button>
            </div>
          </div>
          
          <div className="prose prose-sm sm:prose lg:prose-lg dark:prose-invert max-w-none">
            {question.content.split('\n').map((paragraph: string, index: number) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          
          {question.tags && question.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {question.tags.map((tag: string, index: number) => (
                <Badge key={index} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
        
        <CardFooter className="text-sm text-muted-foreground border-t pt-4">
          <div className="flex justify-between w-full">
            <div>
              Category: <Badge variant="secondary">{question.category || "Uncategorized"}</Badge>
            </div>
            <div>
              <Clock className="inline mr-1 h-3 w-3" />
              {formatRelativeTime(question.createdAt)}
            </div>
          </div>
        </CardFooter>
      </Card>
      
      <div className="bg-muted py-2 px-4 text-sm rounded-md">
        <span className="font-medium">{answers?.length || 0}</span> {t("qa.detail.answerCount")}
      </div>
      
      {/* Answers section */}
      <div className="space-y-6">
        {isLoadingAnswers ? (
          // Loading answers
          Array(2).fill(0).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-1">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-6 w-16" />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          ))
        ) : answers && answers.length > 0 ? (
          // Render answers
          <div className="space-y-6">
            {answers.map((answer: any) => (
              <Card 
                key={answer.id} 
                className={answer.isAccepted ? "border-2 border-green-500 dark:border-green-700" : undefined}
              >
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center">
                      <Avatar className="h-10 w-10 mr-2">
                        <AvatarFallback>
                          {answer.author?.charAt(0)?.toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium flex items-center">
                          {answer.author || "Anonymous"}
                          {answer.isExpertAnswer && (
                            <Badge className="ml-2 flex items-center" variant="secondary">
                              <BadgeCheck className="mr-1 h-3 w-3" />
                              {t("qa.detail.expertAnswer")}
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Answered {formatRelativeTime(answer.createdAt)}
                        </div>
                      </div>
                    </div>
                    
                    {answer.isAccepted && (
                      <Badge className="flex items-center" variant="success">
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                        {t("qa.detail.acceptedAnswer")}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm sm:prose dark:prose-invert max-w-none">
                    {answer.content.split('\n').map((paragraph: string, index: number) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </CardContent>
                <CardFooter className="border-t pt-4 flex justify-between">
                  <div className="flex items-center space-x-4">
                    <Button variant="ghost" size="sm" className="flex items-center">
                      <ThumbsUp className="mr-1 h-4 w-4" />
                      <span>{answer.upvotes}</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="flex items-center">
                      <ThumbsDown className="mr-1 h-4 w-4" />
                      <span>{answer.downvotes}</span>
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">
                {t("qa.detail.noAnswers")}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Answer form */}
      {isAuthenticated ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-heading">
              {t("qa.detail.answerLabel")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea 
              placeholder={t("qa.detail.answerPlaceholder")}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              className="min-h-[150px]"
            />
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button 
              onClick={handleSubmitAnswer} 
              disabled={isSubmitting || !answerText.trim()}
            >
              {isSubmitting ? t("qa.detail.submitting") : t("qa.detail.submitAnswerButton")}
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-6 text-center">
            <p className="text-muted-foreground mb-4">
              Please log in to answer this question
            </p>
            <Button asChild>
              <Link href="/login">Login</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default QuestionDetail;
