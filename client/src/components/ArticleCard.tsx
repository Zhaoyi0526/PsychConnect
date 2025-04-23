import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Calendar } from "lucide-react";
import { formatDistance } from "date-fns";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { DirectInteractionButtons } from "./DirectInteractionButtons";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { eventBus, getCurrentLikeState, logLikeStatesCache } from "@/lib/events";

interface ArticleCardProps {
  article: any;
  user: any;
}

export function ArticleCard({ article, user }: ArticleCardProps) {
  const { t } = useTranslation();

  // Local stateful values that will drive updates
  const [likes, setLikes] = useState<number>(article.likes || 0);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [commentsCount, setCommentsCount] = useState<number>(
    article.comments || 0,
  );
  const [lastServerLikes, setLastServerLikes] = useState<number>(
    article.likes || 0,
  );

  // Format date relative to now
  const formatDate = (dateString: string) => {
    return formatDistance(new Date(dateString), new Date(), {
      addSuffix: true,
    });
  };

  // Load user's interaction status with this article
  useEffect(() => {
    // If there's no user, we can't have interactions
    if (!user) {
      setIsLiked(false);
      setIsSaved(false);
      return;
    }

    // Fetch interaction status
    const fetchInteractionStatus = async () => {
      try {
        const response = await fetch(
          `/api/user/interactions/article/${article.id}`,
        );

        if (response.ok) {
          const data = await response.json();

          // Keep track of server values for optimistic update calculations
          setIsLiked(data.isLiked || false);
          setIsSaved(data.isSaved || false);

          // Log the state for debugging
          console.log(
            `Loaded interaction state for article ${article.id}:`,
            data,
          );
        }
      } catch (error) {
        console.error("Error fetching interaction status:", error);
      }
    };

    fetchInteractionStatus();
  }, [article.id, user]);

  // When article changes, always update our state with server values
  useEffect(() => {
    // The server-provided likes value
    const serverLikes = article.likes || 0;
    
    // Always update with server values to ensure consistency
    setLikes(serverLikes);
    setLastServerLikes(serverLikes);

    // Log for debugging
    console.log(`Article ${article.id} server likes updated:`, serverLikes);
    
    // Always update comments count
    setCommentsCount(article.comments || 0);
  }, [article]);
  
  // Listen for like events from other components
  useEffect(() => {
    const unsubscribe = eventBus.subscribe('content-liked', (data) => {
      // Only update if this event is for our article
      if (data.contentType === 'article' && data.contentId === article.id) {
        console.log(`ArticleCard: Received like update for article ${article.id}:`, data);
        
        // Update our local state with the new values from the server
        setLikes(data.likeCount);
        setIsLiked(data.isLiked);
        setLastServerLikes(data.likeCount);
        
        // Log the current state cache for debugging
        setTimeout(() => logLikeStatesCache(), 100);
      }
    });
    
    // Check if we have a cached state for this article (helpful after component remounts)
    const cachedState = getCurrentLikeState('article', article.id);
    if (cachedState) {
      console.log(`ArticleCard: Using cached state for article ${article.id}:`, cachedState);
      setLikes(cachedState.likeCount);
      setIsLiked(cachedState.isLiked);
      setLastServerLikes(cachedState.likeCount);
    }
    
    return () => {
      unsubscribe();
    };
  }, [article.id]);

  // Handlers for interaction callbacks
  const handleLikeSuccess = (newLikes: number, newIsLiked: boolean) => {
    console.log(`Article ${article.id} like updated:`, {
      newLikes,
      newIsLiked,
    });

    // If server response, update our last known server value
    if (!newIsLiked && isLiked) {
      // User unliked the article
      setLastServerLikes(newLikes);
    } else if (newIsLiked && !isLiked) {
      // User liked the article
      setLastServerLikes(newLikes);
    }

    // Update our local state with the new values
    setLikes(newLikes);
    setIsLiked(newIsLiked);

    // Log the changes for debugging
    if (newIsLiked) {
      console.log(
        `User liked article ${article.id}, likes count now: ${newLikes}`,
      );
    } else {
      console.log(
        `User unliked article ${article.id}, likes count now: ${newLikes}`,
      );
    }
  };

  const handleSaveSuccess = (newIsSaved: boolean) => {
    console.log(`Article ${article.id} save updated:`, { newIsSaved });

    // Update our local state with the new value
    setIsSaved(newIsSaved);

    // Log the changes for debugging
    if (newIsSaved) {
      console.log(`User saved article ${article.id}`);
    } else {
      console.log(`User unsaved article ${article.id}`);
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-[0_3px_10px_rgba(0,0,0,0.03)] transition-all duration-300">
      {article.coverImage ? (
        <div className="relative h-48">
          <img
            src={article.coverImage}
            alt={article.title}
            className="h-full w-full object-cover"
          />
          {article.type && (
            <Badge
              className="absolute top-2 right-2"
              variant={
                article.type === "case_study"
                  ? "secondary"
                  : article.type === "research_summary"
                    ? "outline"
                    : "default"
              }
            >
              {article.type === "case_study"
                ? "Case Study"
                : article.type === "research_summary"
                  ? "Research"
                  : "Article"}
            </Badge>
          )}
        </div>
      ) : (
        <div className="h-48 bg-muted flex items-center justify-center">
          <span className="text-muted-foreground">
            {t("article.noCoverImage")}
          </span>
        </div>
      )}
      <CardHeader className="pb-2">
        <div className="flex justify-between">
          <CardTitle className="font-heading text-xl">
            <Link
              href={`/articles/${article.id}`}
              className="hover:text-primary"
            >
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
          <DirectInteractionButtons
            contentType="article"
            contentId={article.id}
            likes={likes}
            commentsCount={commentsCount}
            isLiked={isLiked}
            isSaved={isSaved}
            onLikeSuccess={handleLikeSuccess}
            onSaveSuccess={handleSaveSuccess}
            onCommentClick={() =>
              (window.location.href = `/articles/${article.id}#comments`)
            }
            size="sm"
          />
        </div>
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center">
            <Badge variant="outline" className="text-xs">
              {article.category || t("article.uncategorized")}
            </Badge>
          </div>
          <div className="text-xs text-muted-foreground">
            {article.readingTime || t("article.defaultReadingTime")}
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
