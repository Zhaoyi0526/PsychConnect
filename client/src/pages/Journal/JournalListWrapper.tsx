import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { formatDistance } from "date-fns";
import {
  Calendar,
  User,
  Eye,
  ThumbsUp,
  MessageSquare,
  Plus,
  ChevronRight,
  Trash
} from "lucide-react";
import { InteractionButtons } from "@/components/InteractionButtons";
import { HelpBubble } from "@/components/ui/help-bubble";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ErrorBoundary from "@/components/ErrorBoundary";
import { useAuth } from "@/hooks/use-auth";
import { checkAuthentication } from "@/lib/auth-utils";
import { queryClient } from "@/lib/queryClient";
import { eventBus } from "@/lib/events";

const JournalListWrapper = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("all");
  const [apiUser, setApiUser] = useState<any>(null);
  
  // Try auth context first
  let contextUser = null;
  try {
    const auth = useAuth();
    contextUser = auth.user;
  } catch (error) {
    console.error("Auth context error in JournalListWrapper:", error);
  }
  
  // Then try direct API auth if needed
  useEffect(() => {
    if (!contextUser) {
      checkAuthentication()
        .then(userData => {
          if (userData) {
            console.log("JournalList: Direct API auth successful:", userData);
            setApiUser(userData);
          }
        })
        .catch(err => {
          console.error("JournalList: Auth check failed:", err);
        });
    }
  }, [contextUser]);
  
  // Use whichever auth source worked
  const user = contextUser || apiUser;

  interface Journal {
    id: number;
    title: string;
    content: string;
    visibility: string;
    author: string;
    createdAt: string;
    views: number;
    likes: number;
    comments: number;
    userId: number;
    tags?: string[];
  }

  // Fetch journals with refetch function for manual refreshing
  const { data: journals = [] as Journal[], isLoading, refetch } = useQuery<Journal[]>({
    queryKey: ['/api/journals'],
  });
  
  // Listen for like events to update journal list
  useEffect(() => {
    // Subscribe to content-liked events
    const unsubscribe = eventBus.subscribe('content-liked', (data) => {
      if (data.contentType === 'journal') {
        console.log(`JournalList: Detected like change for journal ${data.contentId}, refetching list`);
        // Refetch the journal list when any journal is liked/unliked
        refetch();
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
  
  // Strip HTML tags from content
  const stripHtml = (html: string) => {
    return html.replace(/<[^>]*>?/gm, '');
  };

  // Get author name from journal and user
  const getAuthorName = (journal: Journal) => {
    if (user && journal.userId === user.id) {
      return user.username; // Use current user's name for own journals
    }
    return journal.author || "Anonymous"; 
  };

  // Safe version without auth dependency
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-heading font-bold">{t("journal.title")}</h1>
          <HelpBubble 
            context="journaling"
            additionalInfo={`Current tab: ${activeTab}`}
            position="right"
            size="md"
            className="mt-1"
          />
        </div>
        <Button asChild>
          <Link to="/journals/create">
            <Plus className="mr-2 h-4 w-4" />
            {t("journal.createButton")}
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="all" onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">{t("journal.allJournals")}</TabsTrigger>
          <TabsTrigger value="my">{t("journal.myJournals")}</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="mt-6">
          {isLoading ? (
            // Loading state
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array(6).fill(0).map((_, i) => (
                <Card key={i} className="overflow-hidden animate-pulse">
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
              ))}
            </div>
          ) : journals && journals.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {journals.map((journal) => (
                  <Card key={journal.id} className="overflow-hidden hover:shadow-[0_3px_10px_rgba(0,0,0,0.03)] transition-all duration-300">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between">
                        <CardTitle className="font-heading text-xl">
                          <Link to={`/journals/${journal.id}`} className="hover:text-primary">
                            {journal.title}
                          </Link>
                        </CardTitle>
                        <Badge variant={
                          journal.visibility === "public" ? "default" : 
                          journal.visibility === "private" ? "outline" : 
                          "secondary"
                        }>
                          {t(`journal.visibility.${journal.visibility}`)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <p className="text-muted-foreground line-clamp-3 mb-4">
                        {stripHtml(journal.content).substring(0, 150)}...
                      </p>
                      
                      {/* Show tags if available */}
                      {journal.tags && journal.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {journal.tags.map((tag, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      <div className="flex items-center">
                        <Avatar className="h-8 w-8 mr-2">
                          <AvatarFallback>
                            {getAuthorName(journal).charAt(0)?.toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-sm font-medium">
                          {getAuthorName(journal)}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-2 text-sm text-muted-foreground flex-col">
                      <div className="w-full mb-2">
                        <InteractionButtons
                          contentType="journal"
                          contentId={journal.id}
                          likes={journal.likes}
                          commentsCount={journal.comments || 0}
                          size="sm"
                          onCommentClick={() => {
                            window.location.href = `/journals/${journal.id}#comments`;
                          }}
                        />
                      </div>
                      
                      <div className="flex justify-between w-full mt-2">
                        <div className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          <span className="text-xs">{formatDate(journal.createdAt)}</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center">
                            <Eye className="mr-1 h-3 w-3" />
                            <span className="text-xs">{journal.views}</span>
                          </div>
                          {user && user.id === journal.userId && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6 text-destructive hover:text-destructive/80"
                              onClick={(e) => {
                                e.preventDefault();
                                if (confirm(t("journal.confirmDelete"))) {
                                  fetch(`/api/journals/${journal.id}`, {
                                    method: 'DELETE'
                                  })
                                  .then(res => {
                                    if (res.ok) {
                                      // Refresh journals list directly
                                      setTimeout(() => {
                                        refetch();
                                      }, 300); // Small delay to ensure server has processed the delete
                                    } else {
                                      throw new Error("Failed to delete journal");
                                    }
                                  })
                                  .catch(err => {
                                    console.error("Delete error:", err);
                                    alert(t("errors.deleteFailed"));
                                  });
                                }
                              }}
                            >
                              <Trash className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-muted-foreground mb-4">{t("journal.noJournals")}</p>
              <Button asChild>
                <Link to="/journals/create">
                  <Plus className="mr-2 h-4 w-4" />
                  {t("journal.createButton")}
                </Link>
              </Button>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="my" className="mt-6">
          {!user ? (
            <div className="text-center py-10">
              <p className="text-muted-foreground mb-4">{t("errors.loginRequired")}</p>
              <Button asChild variant="outline">
                <Link to="/auth">{t("auth.login")}</Link>
              </Button>
            </div>
          ) : isLoading ? (
            // Loading state
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array(3).fill(0).map((_, i) => (
                <Card key={i} className="overflow-hidden animate-pulse">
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
                  </CardContent>
                  <CardFooter className="pt-2 text-sm text-muted-foreground">
                    <div className="flex justify-between w-full">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : journals && journals.filter(journal => journal.userId === user.id).length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {journals
                .filter(journal => journal.userId === user.id)
                .map((journal) => (
                  <Card key={journal.id} className="overflow-hidden hover:shadow-[0_3px_10px_rgba(0,0,0,0.03)] transition-all duration-300">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between">
                        <CardTitle className="font-heading text-xl">
                          <Link to={`/journals/${journal.id}`} className="hover:text-primary">
                            {journal.title}
                          </Link>
                        </CardTitle>
                        <Badge variant={
                          journal.visibility === "public" ? "default" : 
                          journal.visibility === "private" ? "outline" : 
                          "secondary"
                        }>
                          {t(`journal.visibility.${journal.visibility}`)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <p className="text-muted-foreground line-clamp-3 mb-4">
                        {stripHtml(journal.content).substring(0, 150)}...
                      </p>
                    </CardContent>
                    <CardFooter className="pt-2 text-sm text-muted-foreground flex-col">
                      <div className="w-full mb-2">
                        <InteractionButtons
                          contentType="journal"
                          contentId={journal.id}
                          likes={journal.likes}
                          commentsCount={journal.comments || 0}
                          size="sm"
                          onCommentClick={() => {
                            window.location.href = `/journals/${journal.id}#comments`;
                          }}
                        />
                      </div>
                      
                      <div className="flex justify-between w-full mt-2">
                        <div className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          <span className="text-xs">{formatDate(journal.createdAt)}</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center">
                            <Eye className="mr-1 h-3 w-3" />
                            <span className="text-xs">{journal.views}</span>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 text-destructive hover:text-destructive/80"
                            onClick={(e) => {
                              e.preventDefault();
                              if (confirm(t("journal.confirmDelete"))) {
                                fetch(`/api/journals/${journal.id}`, {
                                  method: 'DELETE'
                                })
                                .then(res => {
                                  if (res.ok) {
                                    // Refresh journals list directly
                                    setTimeout(() => {
                                      refetch();
                                    }, 300); // Small delay to ensure server has processed the delete
                                  } else {
                                    throw new Error("Failed to delete journal");
                                  }
                                })
                                .catch(err => {
                                  console.error("Delete error:", err);
                                  alert(t("errors.deleteFailed"));
                                });
                              }
                            }}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-muted-foreground mb-4">{t("journal.noJournalsYet")}</p>
              <Button asChild>
                <Link to="/journals/create">
                  <Plus className="mr-2 h-4 w-4" />
                  {t("journal.createFirstButton")}
                </Link>
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default JournalListWrapper;