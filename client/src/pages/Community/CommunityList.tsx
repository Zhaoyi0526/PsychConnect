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
  Calendar
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";

const CommunityList = () => {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("");

  // Fetch communities
  const { data: communities, isLoading } = useQuery({
    queryKey: ['/api/communities'],
  });

  // Format date relative to now
  const formatDate = (dateString: string) => {
    return formatDistance(new Date(dateString), new Date(), { addSuffix: true });
  };

  // Get unique categories from communities
  const categories = communities && communities.length > 0
    ? Array.from(new Set(communities.map((community: any) => community.category).filter(Boolean)))
    : [];

  // Filter communities based on active tab and category filter
  const filteredCommunities = communities && communities.length > 0
    ? communities
        .filter((community: any) => {
          if (categoryFilter && community.category !== categoryFilter) {
            return false;
          }
          
          if (activeTab === "my" && community.creatorId !== user?.id) {
            const isMember = community.members?.some((member: any) => member.user === user?.id);
            if (!isMember) return false;
          }
          
          return true;
        })
        .sort((a: any, b: any) => {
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
        {isAuthenticated && (
          <Button asChild>
            <Link href="/communities/create">
              <Plus className="mr-2 h-4 w-4" />
              {t("communities.createButton")}
            </Link>
          </Button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <Tabs defaultValue="all" onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList>
            <TabsTrigger value="all">{t("communities.allCommunities")}</TabsTrigger>
            {isAuthenticated && (
              <TabsTrigger value="my">{t("communities.myCommunities")}</TabsTrigger>
            )}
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
                <span>{categoryFilter || t("communities.filter")}</span>
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Categories</SelectItem>
              {categories.map((category: string) => (
                <SelectItem key={category} value={category}>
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
          filteredCommunities.map((community: any) => (
            <Card key={community.id} className="overflow-hidden hover:shadow-md transition-shadow">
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
                    <Link href={`/communities/${community.id}`} className="hover:text-primary">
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
                    {community.tags.slice(0, 3).map((tag: string, index: number) => (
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
              <CardFooter className="pt-2 text-sm text-muted-foreground border-t">
                <div className="flex justify-between w-full">
                  <div className="flex items-center">
                    <Users className="mr-1 h-4 w-4" />
                    <span>{community.membersCount} {t("communities.members")}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="mr-1 h-3 w-3" />
                    <span>{formatDate(community.createdAt)}</span>
                  </div>
                </div>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-10">
            <p className="text-muted-foreground mb-4">{t("communities.noCommunities")}</p>
            {isAuthenticated && (
              <Button asChild>
                <Link href="/communities/create">
                  <Plus className="mr-2 h-4 w-4" />
                  {t("communities.createButton")}
                </Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CommunityList;
