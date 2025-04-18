import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { formatDistance, format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { checkAuthentication } from "@/lib/auth-utils";
import {
  Users,
  ChevronLeft,
  Tag,
  Shield,
  MessageSquare,
  Calendar,
  Clock,
  Plus,
  Settings,
  Info
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

interface CommunityDetailProps {
  id: string;
}

const CommunityDetail = ({ id }: CommunityDetailProps) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("discussions");
  const [isMember, setIsMember] = useState(false);
  const [user, setUser] = useState<any>(null);
  const isAuthenticated = !!user;
  
  // Use direct API check for authentication
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await checkAuthentication();
        if (userData) {
          setUser(userData);
          console.log("Direct API auth successful in CommunityDetail", userData);
        }
      } catch (error) {
        console.error("Auth check failed in CommunityDetail:", error);
      }
    };
    
    fetchUser();
  }, []);

  // Fetch community details
  const { data: community, isLoading: isLoadingCommunity } = useQuery({
    queryKey: [`/api/communities/${id}`],
  });

  // Check if user is a member of the community when data loads
  useState(() => {
    if (community && user) {
      const userMember = community.members?.some((member: any) => member.user === user.id);
      setIsMember(!!userMember);
    }
  });

  // Format date in a readable format
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'PPP');
  };

  // Format relative time (e.g., "2 days ago")
  const formatRelativeTime = (dateString: string) => {
    return formatDistance(new Date(dateString), new Date(), { addSuffix: true });
  };

  // Handle joining/leaving community
  const handleMembership = async () => {
    try {
      if (isMember) {
        // Leave community logic
        await apiRequest("DELETE", `/api/communities/${id}/members`, {
          userId: user?.id
        });
        setIsMember(false);
        toast({
          title: "Left community",
          description: "You have successfully left the community.",
        });
      } else {
        // Join community logic
        await apiRequest("POST", `/api/communities/${id}/members`, {
          userId: user?.id
        });
        setIsMember(true);
        toast({
          title: "Joined community",
          description: "You have successfully joined the community.",
        });
      }
      
      // Refetch community data
      queryClient.invalidateQueries({ queryKey: [`/api/communities/${id}`] });
    } catch (error) {
      let message = isMember ? "Failed to leave community." : "Failed to join community.";
      if (error instanceof Error) {
        message = error.message;
      }
      
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    }
  };

  if (isLoadingCommunity) {
    return (
      <div className="space-y-6">
        <div className="flex items-center mb-6">
          <Button variant="ghost" size="sm" asChild className="mr-4">
            <Link href="/communities">
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back to Communities
            </Link>
          </Button>
        </div>
        
        <div className="animate-pulse space-y-6">
          <div className="h-40 bg-muted rounded-lg"></div>
          
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-4">
              <Skeleton className="h-16 w-16 rounded-md" />
              <div className="space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
            <Skeleton className="h-10 w-32" />
          </div>
          
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          
          <div className="flex space-x-2">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!community) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-heading font-bold mb-2">Community not found</h2>
        <p className="text-muted-foreground mb-6">The community you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link href="/communities">Back to Communities</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="sm" asChild className="mr-4">
          <Link href="/communities">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Communities
          </Link>
        </Button>
        
        {community.category && (
          <Badge variant="outline" className="mr-2">
            {community.category}
          </Badge>
        )}
      </div>
      
      {/* Cover Image */}
      {community.coverImage ? (
        <div className="w-full h-40 md:h-56 rounded-lg overflow-hidden">
          <img 
            src={community.coverImage}
            alt={community.name}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="w-full h-40 md:h-56 rounded-lg bg-gradient-to-r from-primary/20 to-secondary/20 flex items-center justify-center">
          <Users className="h-16 w-16 text-primary/60" />
        </div>
      )}
      
      {/* Community Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center">
          <Avatar className="h-16 w-16 rounded-md mr-4">
            {community.avatar ? (
              <AvatarImage src={community.avatar} alt={community.name} />
            ) : (
              <AvatarFallback className="rounded-md bg-primary/10 text-primary text-2xl">
                {community.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            )}
          </Avatar>
          <div>
            <h1 className="text-3xl font-heading font-bold">
              {community.name}
            </h1>
            <div className="flex items-center text-muted-foreground">
              <Users className="mr-1 h-4 w-4" />
              <span>{community.membersCount} {t("communities.detail.memberCount")}</span>
              <span className="mx-2">·</span>
              <Calendar className="mr-1 h-4 w-4" />
              <span>Created {formatDate(community.createdAt)}</span>
            </div>
          </div>
        </div>
        
        <div className="flex space-x-2">
          {isAuthenticated && (
            <Button 
              variant={isMember ? "outline" : "default"}
              onClick={handleMembership}
            >
              {isMember ? t("communities.detail.leaveButton") : t("communities.detail.joinButton")}
            </Button>
          )}
          
          {isAuthenticated && community.creatorId === user?.id && (
            <Button variant="outline" asChild>
              <Link href={`/communities/${id}/settings`}>
                <Settings className="mr-2 h-4 w-4" />
                Manage
              </Link>
            </Button>
          )}
        </div>
      </div>
      
      {/* Community Description */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-heading">{t("communities.detail.description")}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-line">
            {community.description}
          </p>
          
          {community.tags && community.tags.length > 0 && (
            <div className="flex items-center flex-wrap gap-2 mt-4">
              <Tag className="h-4 w-4 text-muted-foreground" />
              {community.tags.map((tag: string, index: number) => (
                <Badge key={index} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Tabs for community content */}
      <Tabs defaultValue="discussions" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="discussions">{t("communities.detail.discussionsTab")}</TabsTrigger>
          <TabsTrigger value="members">{t("communities.detail.membersTab")}</TabsTrigger>
          <TabsTrigger value="rules">{t("communities.detail.rulesTab")}</TabsTrigger>
        </TabsList>
        
        {/* Discussions Tab */}
        <TabsContent value="discussions" className="space-y-4 mt-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-heading font-semibold">Community Discussions</h2>
            {isAuthenticated && isMember && (
              <Button asChild>
                <Link href={`/communities/${id}/create-post`}>
                  <Plus className="mr-2 h-4 w-4" />
                  {t("communities.detail.createPostButton")}
                </Link>
              </Button>
            )}
          </div>
          
          {/* Placeholder for community posts/discussions */}
          <Card>
            <CardContent className="py-10 text-center">
              <p className="text-muted-foreground">
                {t("communities.detail.noDiscussions")}
              </p>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Members Tab */}
        <TabsContent value="members" className="space-y-4 mt-6">
          <h2 className="text-xl font-heading font-semibold">Community Members</h2>
          
          {/* Creator/Admin */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg font-heading">Creator & Moderators</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Avatar className="h-10 w-10 mr-3">
                    <AvatarFallback>A</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">Admin User</div>
                    <div className="text-sm text-muted-foreground">Creator</div>
                  </div>
                </div>
                <Badge className="flex items-center">
                  <Shield className="mr-1 h-3 w-3" />
                  Creator
                </Badge>
              </div>
            </CardContent>
          </Card>
          
          {/* Members List */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-heading">Members</CardTitle>
              <CardDescription>
                {community.membersCount} members in this community
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {community.members && community.members.length > 0 ? (
                community.members.map((member: any, index: number) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Avatar className="h-10 w-10 mr-3">
                        <AvatarFallback>
                          {member.user?.charAt(0)?.toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{member.user || "User"}</div>
                        <div className="text-sm text-muted-foreground">
                          Joined {formatRelativeTime(member.joinedAt)}
                        </div>
                      </div>
                    </div>
                    {member.role !== "member" && (
                      <Badge variant="outline">
                        {member.role}
                      </Badge>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  No members to display.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Rules Tab */}
        <TabsContent value="rules" className="space-y-4 mt-6">
          <h2 className="text-xl font-heading font-semibold">Community Rules</h2>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-heading flex items-center">
                <Info className="mr-2 h-5 w-5" />
                Rules & Guidelines
              </CardTitle>
            </CardHeader>
            <CardContent>
              {community.rules && community.rules.length > 0 ? (
                <ol className="list-decimal list-inside space-y-2">
                  {community.rules.map((rule: string, index: number) => (
                    <li key={index} className="pl-1">
                      {rule}
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="text-muted-foreground text-center py-4">
                  No specific rules have been set for this community.
                  <p className="mt-2">
                    Please follow general community guidelines and be respectful to all members.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CommunityDetail;
