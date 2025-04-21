import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { formatDistance } from "date-fns";
import {
  Users,
  Plus,
  Filter,
  Building,
  Tag,
  Clock,
  Calendar,
  Trash
} from "lucide-react";
import { queryClient } from "@/lib/queryClient";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Community {
  id: number;
  name: string;
  description: string;
  coverImage?: string;
  avatar?: string;
  category?: string;
  creatorId: number;
  createdAt: string;
  membersCount: number;
  tags?: string[];
  members?: Array<{user: number}>;
}

interface CommunityListWrapperProps {
  manualUser?: any;
  communities?: Community[];
  isLoading?: boolean;
  refetch?: () => void;
}

const CommunityListWrapper = ({ 
  manualUser, 
  communities = [] as Community[], 
  isLoading = false,
  refetch = () => {} 
}: CommunityListWrapperProps) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Format date relative to now
  const formatDate = (dateString: string) => {
    return formatDistance(new Date(dateString), new Date(), { addSuffix: true });
  };

  // Get unique categories from communities
  const categories = communities && communities.length > 0
    ? Array.from(new Set(communities.map(community => community.category).filter(Boolean)))
    : [];

  // Filter communities based on active tab and category filter
  const filteredCommunities = communities && communities.length > 0
    ? communities
        .filter((community) => {
          if (categoryFilter && categoryFilter !== "all" && community.category !== categoryFilter) {
            return false;
          }
          
          if (activeTab === "newest") {
            // No additional filter for newest
            return true;
          } else if (activeTab === "popular") {
            // No additional filter for popular
            return true;
          }
          
          return true;
        })
        .sort((a, b) => {
          if (activeTab === "newest") {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          } else if (activeTab === "popular") {
            return b.membersCount - a.membersCount;
          }
          return 0;
        })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold">{t("communities.title")}</h1>
        <Button asChild>
          <Link to="/communities/create">
            <Plus className="mr-2 h-4 w-4" />
            {t("communities.createButton")}
          </Link>
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <Tabs defaultValue="all" onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList>
            <TabsTrigger value="all">{t("communities.allCommunities")}</TabsTrigger>
            <TabsTrigger value="popular">{t("communities.popular")}</TabsTrigger>
            <TabsTrigger value="newest">{t("communities.newest")}</TabsTrigger>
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
                <span>{categoryFilter === "all" ? t("communities.filter") : categoryFilter}</span>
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
              <div className="h-32 bg-muted"></div>
              <CardHeader className="pb-2">
                <div className="flex items-center space-x-2">
                  <Skeleton className="h-10 w-10 rounded-md" />
                  <Skeleton className="h-6 w-3/4" />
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
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </CardFooter>
            </Card>
          ))
        ) : filteredCommunities.length > 0 ? (
          filteredCommunities.map((community) => (
            <Card key={community.id} className="overflow-hidden hover:shadow-[0_3px_10px_rgba(0,0,0,0.03)] transition-all duration-300">
              {community.coverImage ? (
                <div className="h-32 relative">
                  <img 
                    src={community.coverImage}
                    alt={community.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="h-32 bg-gradient-to-r from-primary/20 to-secondary/20 flex items-center justify-center">
                  <Building className="h-12 w-12 text-primary/60" />
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex items-center space-x-3">
                  <Avatar className="h-10 w-10 rounded-md">
                    {community.avatar ? (
                      <AvatarImage src={community.avatar} alt={community.name} />
                    ) : (
                      <AvatarFallback className="rounded-md bg-primary/10 text-primary">
                        {community.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <CardTitle className="font-heading text-xl">
                    <Link to={`/communities/${community.id}`} className="hover:text-primary">
                      {community.name}
                    </Link>
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <p className="text-muted-foreground line-clamp-2 mb-3">
                  {community.description}
                </p>
                
                {community.tags && community.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {community.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {community.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{community.tags.length - 3} more
                      </Badge>
                    )}
                  </div>
                )}
              </CardContent>
              <CardContent className="pt-0 pb-2">
                <div className="flex items-center text-xs text-muted-foreground">
                  <Clock className="mr-1 h-3 w-3" />
                  <span>{formatDate(community.createdAt)}</span>
                </div>
              </CardContent>
              <CardFooter className="pt-2 text-sm text-muted-foreground border-t flex-col items-stretch gap-2">
                <div className="flex justify-between w-full">
                  <div className="flex items-center">
                    <Users className="mr-1 h-4 w-4" />
                    <span>{community.membersCount} {t("communities.members")}</span>
                  </div>
                  <div className="flex items-center">
                    {manualUser && (manualUser.id === community.creatorId || manualUser.role === 'admin') && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 text-destructive hover:text-destructive/80"
                        onClick={async (e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          
                          if (confirm("Are you sure you want to delete this community?")) {
                            try {
                              const response = await fetch(`/api/communities/${community.id}`, {
                                method: 'DELETE',
                                credentials: 'include'
                              });
                              
                              if (response.ok) {
                                // Clear the cache and force a refetch
                                queryClient.invalidateQueries({ queryKey: ['/api/communities'] });
                                
                                // Force an immediate refetch
                                await refetch();
                                
                                // Show success message
                                alert("Community deleted successfully");
                              } else {
                                const errorData = await response.json().catch(() => ({}));
                                throw new Error(errorData.message || "Failed to delete community");
                              }
                            } catch (err) {
                              console.error("Delete error:", err);
                              alert(err instanceof Error ? err.message : "Failed to delete community");
                            }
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
          ))
        ) : (
          <div className="col-span-full text-center py-10">
            <p className="text-muted-foreground mb-4">{t("communities.noCommunities")}</p>
            <Button asChild>
              <Link to="/communities/create">
                <Plus className="mr-2 h-4 w-4" />
                {t("communities.createButton")}
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommunityListWrapper;