import { useState } from "react";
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
  ChevronRight
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/context/AuthContext";

const JournalList = () => {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState("all");

  // Fetch journals
  const { data: journals, isLoading } = useQuery({
    queryKey: ['/api/journals'],
  });

  // Format date relative to now
  const formatDate = (dateString: string) => {
    return formatDistance(new Date(dateString), new Date(), { addSuffix: true });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold">{t("journal.title")}</h1>
        {isAuthenticated && (
          <Button asChild>
            <Link href="/journals/create">
              <Plus className="mr-2 h-4 w-4" />
              {t("journal.createButton")}
            </Link>
          </Button>
        )}
      </div>

      <Tabs defaultValue="all" onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">{t("journal.allJournals")}</TabsTrigger>
          {isAuthenticated && (
            <TabsTrigger value="my">{t("journal.myJournals")}</TabsTrigger>
          )}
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
              {journals
                .filter((journal: any) => activeTab === "all" || 
                         (activeTab === "my" && journal.userId === user?.id))
                .map((journal: any) => (
                  <Card key={journal.id} className="overflow-hidden hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between">
                        <CardTitle className="font-heading text-xl">
                          <Link href={`/journals/${journal.id}`} className="hover:text-primary">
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
                        {journal.content.substring(0, 150)}...
                      </p>
                      <div className="flex items-center">
                        <Avatar className="h-8 w-8 mr-2">
                          <AvatarFallback>
                            {journal.author?.charAt(0)?.toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-sm font-medium">
                          {journal.author || "Anonymous"}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-2 text-sm text-muted-foreground">
                      <div className="flex justify-between w-full">
                        <div className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          <span>{formatDate(journal.createdAt)}</span>
                        </div>
                        <div className="flex items-center">
                          <Eye className="mr-1 h-3 w-3" />
                          <span>{journal.views}</span>
                        </div>
                        <div className="flex items-center">
                          <ThumbsUp className="mr-1 h-3 w-3" />
                          <span>{journal.likes}</span>
                        </div>
                        <div className="flex items-center">
                          <MessageSquare className="mr-1 h-3 w-3" />
                          <span>{journal.comments || 0}</span>
                        </div>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-muted-foreground mb-4">{t("journal.noJournals")}</p>
              {isAuthenticated && (
                <Button asChild>
                  <Link href="/journals/create">
                    <Plus className="mr-2 h-4 w-4" />
                    {t("journal.createButton")}
                  </Link>
                </Button>
              )}
            </div>
          )}
        </TabsContent>
        
        {isAuthenticated && (
          <TabsContent value="my" className="mt-6">
            {isLoading ? (
              // Loading state (reuse the same skeleton)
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
            ) : journals && journals.filter((j: any) => j.userId === user?.id).length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {journals
                  .filter((journal: any) => journal.userId === user?.id)
                  .map((journal: any) => (
                    <Card key={journal.id} className="overflow-hidden hover:shadow-md transition-shadow">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between">
                          <CardTitle className="font-heading text-xl">
                            <Link href={`/journals/${journal.id}`} className="hover:text-primary">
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
                        <p className="text-muted-foreground line-clamp-3 mb-2">
                          {journal.content.substring(0, 150)}...
                        </p>
                        
                        {journal.tags && journal.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {journal.tags.map((tag: string, index: number) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="pt-2 text-sm flex justify-between">
                        <div className="text-muted-foreground">
                          <Calendar className="inline mr-1 h-3 w-3" />
                          <span>{formatDate(journal.createdAt)}</span>
                        </div>
                        <div className="flex space-x-2">
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/journals/${journal.id}`}>
                              {t("journal.viewButton")}
                            </Link>
                          </Button>
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/journals/edit/${journal.id}`}>
                              {t("journal.editButton")}
                            </Link>
                          </Button>
                        </div>
                      </CardFooter>
                    </Card>
                  ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-muted-foreground mb-4">{t("journal.noJournals")}</p>
                <Button asChild>
                  <Link href="/journals/create">
                    <Plus className="mr-2 h-4 w-4" />
                    {t("journal.createButton")}
                  </Link>
                </Button>
              </div>
            )}
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};

export default JournalList;
