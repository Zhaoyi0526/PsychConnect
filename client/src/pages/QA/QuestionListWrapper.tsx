import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { formatDistance } from "date-fns";
import {
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Eye,
  CheckCircle2,
  AlertCircle,
  Search,
  Plus
} from "lucide-react";
import { InteractionButtons } from "@/components/InteractionButtons";
import { eventBus } from "@/lib/events";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

interface Question {
  id: number;
  title: string;
  content: string;
  author: string;
  createdAt: string;
  views: number;
  upvotes: number;
  downvotes: number;
  status: string;
  isAnonymous?: boolean;
  answers?: number;
  tags?: string[];
  userId: number;
}

interface QuestionListWrapperProps {
  manualUser?: any;
  questions?: Question[];
  isLoading?: boolean;
  refetch?: () => void;
}

const QuestionListWrapper = ({ 
  manualUser, 
  questions = [],
  isLoading = false,
  refetch
}: QuestionListWrapperProps) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("newest");
  const [deleteInProgress, setDeleteInProgress] = useState(false);
  
  // Delete question handler
  const handleDelete = async (id: number) => {
    if (!manualUser || deleteInProgress) return;
    if (!confirm(t("qa.confirmDelete"))) return;
    
    try {
      setDeleteInProgress(true);
      const response = await fetch(`/api/questions/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        console.log("Question deleted successfully");
        if (refetch) {
          refetch();
        }
      } else {
        console.error("Failed to delete question:", await response.text());
      }
    } catch (error) {
      console.error("Error deleting question:", error);
    } finally {
      setDeleteInProgress(false);
    }
  };

  // Format date relative to now
  const formatDate = (dateString: string) => {
    return formatDistance(new Date(dateString), new Date(), { addSuffix: true });
  };

  // Listen for like events to update question list
  useEffect(() => {
    if (!refetch) return;
    
    // Subscribe to content-liked events
    const unsubscribe = eventBus.subscribe('content-liked', (data) => {
      if (data.contentType === 'question') {
        console.log(`QuestionList: Detected like change for question ${data.contentId}, refetching list`);
        // Refetch the question list when any question is liked/unliked
        refetch();
      }
    });
    
    return () => {
      unsubscribe();
    };
  }, [refetch]);
  
  // Filter and sort questions based on active tab and search
  const filteredQuestions = questions && questions.length > 0
    ? questions
        .filter((q) => 
          !search ||
          q.title.toLowerCase().includes(search.toLowerCase()) || 
          (q.content && q.content.toLowerCase().includes(search.toLowerCase()))
        )
        .sort((a, b) => {
          if (activeTab === "newest") {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          } else if (activeTab === "popular") {
            return b.upvotes - a.upvotes;
          } else if (activeTab === "unanswered") {
            return (b.answers || 0) - (a.answers || 0);
          }
          return 0;
        })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold">{t("qa.title")}</h1>
        <Button asChild>
          <Link to="/qa/ask">
            <Plus className="mr-2 h-4 w-4" />
            {t("qa.askButton")}
          </Link>
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <Tabs defaultValue="newest" onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList>
            <TabsTrigger value="newest">{t("qa.newestTab")}</TabsTrigger>
            <TabsTrigger value="popular">{t("qa.popularTab")}</TabsTrigger>
            <TabsTrigger value="unanswered">{t("qa.unansweredTab")}</TabsTrigger>
          </TabsList>
        </Tabs>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder={t("qa.search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 border-2 border-primary/50 shadow-sm"
          />
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          // Loading state
          Array(5).fill(0).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                  <Skeleton className="h-6 w-16" />
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-5/6" />
              </CardContent>
              <CardFooter className="pt-2 flex justify-between">
                <div className="flex space-x-4">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="h-4 w-24" />
              </CardFooter>
            </Card>
          ))
        ) : filteredQuestions.length > 0 ? (
          filteredQuestions.map((question) => (
            <Card key={question.id} className="hover:shadow-[0_3px_10px_rgba(0,0,0,0.03)] transition-all duration-300">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl font-heading">
                      <Link to={`/qa/${question.id}`} className="hover:text-primary">
                        {question.title}
                      </Link>
                    </CardTitle>
                    <CardDescription>
                      {question.isAnonymous ? "Anonymous" : question.author || "Anonymous"} asked {formatDate(question.createdAt)}
                    </CardDescription>
                  </div>
                  <Badge 
                    variant={
                      question.status === "open" ? "default" : 
                      question.status === "solved" ? "outline" : 
                      "secondary"
                    }
                    className="flex items-center"
                  >
                    {question.status === "solved" ? (
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                    ) : question.status === "closed" ? (
                      <AlertCircle className="mr-1 h-3 w-3" />
                    ) : null}
                    {t(`qa.statusLabels.${question.status}`)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <p className="text-muted-foreground line-clamp-2">
                  {question.content}
                </p>
                
                {question.tags && question.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {question.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
              <CardFooter className="pt-2 flex-col">
                <div className="w-full mb-2">
                  <InteractionButtons 
                    contentType="question"
                    contentId={question.id}
                    likes={question.upvotes}
                    commentsCount={question.answers || 0}
                    size="sm"
                    onCommentClick={() => {
                      window.location.href = `/qa/${question.id}#answers`;
                    }}
                  />
                </div>
                
                <div className="flex justify-between w-full mt-2">
                  <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                    <div className="flex items-center">
                      <Eye className="mr-1 h-3 w-3" />
                      <span>{question.views}</span>
                    </div>
                    <div className="flex items-center">
                      <ThumbsDown className="mr-1 h-3 w-3" />
                      <span>{question.downvotes}</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    {manualUser && manualUser.id === question.userId && (
                      <Button 
                        size="sm" 
                        variant="destructive" 
                        onClick={() => handleDelete(question.id)}
                        disabled={deleteInProgress}
                      >
                        Delete
                      </Button>
                    )}
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/qa/${question.id}`}>
                        View Question
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardFooter>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="text-muted-foreground mb-4">
                {search ? "No questions match your search." : t("qa.noQuestions")}
              </p>
              <Button asChild>
                <Link to="/qa/ask">
                  <Plus className="mr-2 h-4 w-4" />
                  {t("qa.askButton")}
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default QuestionListWrapper;