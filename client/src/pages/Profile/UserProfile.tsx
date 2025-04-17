import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { formatDistance, format } from "date-fns";
import {
  User,
  Mail,
  Calendar,
  MapPin,
  Globe,
  Briefcase,
  Edit,
  Users,
  BookOpen,
  MessageSquare,
  FileText,
  Award,
  ExternalLink,
  AtSign
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface UserProfileProps {
  username: string;
}

const UserProfile = ({ username }: UserProfileProps) => {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState("journals");

  // Fetch user profile data
  const { data: profile, isLoading } = useQuery({
    queryKey: [`/api/users/${username}`],
  });

  // Format date in a readable format
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return format(new Date(dateString), 'MMMM yyyy');
  };

  // Handle follow/unfollow
  const handleFollow = () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please log in to follow users.",
        variant: "destructive",
      });
      return;
    }
    
    setIsFollowing(!isFollowing);
    toast({
      title: isFollowing ? "Unfollowed" : "Following",
      description: isFollowing 
        ? `You are no longer following ${profile?.username || username}` 
        : `You are now following ${profile?.username || username}`,
    });
  };

  // Check if this is the current user's profile
  const isCurrentUser = isAuthenticated && user?.username === username;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="md:w-1/3 space-y-4">
            <div className="flex justify-center">
              <Skeleton className="h-36 w-36 rounded-full" />
            </div>
            <Skeleton className="h-6 w-3/4 mx-auto" />
            <Skeleton className="h-4 w-1/2 mx-auto" />
            
            <div className="flex justify-center space-x-4 mt-4">
              <Skeleton className="h-9 w-24 rounded-md" />
              <Skeleton className="h-9 w-24 rounded-md" />
            </div>
            
            <div className="space-y-3 mt-6">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
          
          <div className="md:w-2/3 space-y-4">
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-40 w-full rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-heading font-bold mb-2">User not found</h2>
        <p className="text-muted-foreground mb-6">The user you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Profile Sidebar */}
        <div className="md:w-1/3">
          <Card>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Avatar className="h-32 w-32">
                  {profile.avatar ? (
                    <AvatarImage src={profile.avatar} alt={profile.username} />
                  ) : (
                    <AvatarFallback className="text-4xl">
                      {profile.username?.charAt(0)?.toUpperCase() || "U"}
                    </AvatarFallback>
                  )}
                </Avatar>
              </div>
              
              <CardTitle className="text-2xl font-heading">
                {profile.fullName || profile.username}
              </CardTitle>
              
              <CardDescription className="flex items-center justify-center">
                <AtSign className="h-3 w-3 mr-1" />
                {profile.username}
                
                {profile.role === "expert" && (
                  <Badge variant="secondary" className="ml-2">
                    <Award className="h-3 w-3 mr-1" />
                    Expert
                  </Badge>
                )}
              </CardDescription>
              
              <div className="flex justify-center mt-4 space-x-4">
                <div className="text-center">
                  <div className="font-semibold">{profile.stats?.reputation || 0}</div>
                  <div className="text-xs text-muted-foreground">{t("profile.reputationPoints")}</div>
                </div>
                <Separator orientation="vertical" className="h-10" />
                <div className="text-center">
                  <div className="font-semibold">{profile.followers?.length || 0}</div>
                  <div className="text-xs text-muted-foreground">{t("profile.followers")}</div>
                </div>
                <Separator orientation="vertical" className="h-10" />
                <div className="text-center">
                  <div className="font-semibold">{profile.following?.length || 0}</div>
                  <div className="text-xs text-muted-foreground">{t("profile.following")}</div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              {!isCurrentUser && (
                <div className="flex justify-center mb-6">
                  <Button
                    variant={isFollowing ? "outline" : "default"}
                    onClick={handleFollow}
                    className="w-full"
                  >
                    {isFollowing ? t("profile.unfollow") : t("profile.follow")}
                  </Button>
                </div>
              )}
              
              {isCurrentUser && (
                <div className="flex justify-center mb-6">
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/profile/edit">
                      <Edit className="mr-2 h-4 w-4" />
                      {t("profile.editButton")}
                    </Link>
                  </Button>
                </div>
              )}
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold mb-2">{t("profile.bio")}</h3>
                  <p className="text-sm text-muted-foreground">
                    {profile.bio || t("profile.noBio")}
                  </p>
                </div>
                
                {profile.createdAt && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span>
                      {t("profile.joined")} {formatDate(profile.createdAt)}
                    </span>
                  </div>
                )}
                
                {profile.location && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{profile.location}</span>
                  </div>
                )}
                
                {profile.website && (
                  <div className="flex items-center text-sm">
                    <Globe className="h-4 w-4 mr-2 text-muted-foreground" />
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      {profile.website.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}
                
                {profile.professionalInfo?.specializations && profile.professionalInfo.specializations.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold mb-2">{t("profile.expertIn")}</h3>
                    <div className="flex flex-wrap gap-1">
                      {profile.professionalInfo.specializations.map((specialization: string, index: number) => (
                        <Badge key={index} variant="outline">
                          {specialization}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Profile Content */}
        <div className="md:w-2/3">
          <Tabs defaultValue="journals" onValueChange={setActiveTab}>
            <TabsList className="w-full grid grid-cols-5">
              <TabsTrigger value="journals">
                <BookOpen className="h-4 w-4 mr-2 md:mr-1" />
                <span className="hidden md:inline">{t("profile.journalsTab")}</span>
              </TabsTrigger>
              <TabsTrigger value="questions">
                <MessageSquare className="h-4 w-4 mr-2 md:mr-1" />
                <span className="hidden md:inline">{t("profile.questionsTab")}</span>
              </TabsTrigger>
              <TabsTrigger value="answers">
                <MessageSquare className="h-4 w-4 mr-2 md:mr-1" />
                <span className="hidden md:inline">{t("profile.answersTab")}</span>
              </TabsTrigger>
              <TabsTrigger value="articles">
                <FileText className="h-4 w-4 mr-2 md:mr-1" />
                <span className="hidden md:inline">{t("profile.articlesTab")}</span>
              </TabsTrigger>
              <TabsTrigger value="contributions">
                <Award className="h-4 w-4 mr-2 md:mr-1" />
                <span className="hidden md:inline">{t("profile.contributionsTab")}</span>
              </TabsTrigger>
            </TabsList>
            
            {/* Journals Tab */}
            <TabsContent value="journals" className="mt-6">
              <h2 className="text-xl font-heading font-semibold mb-4">{t("profile.journalsTab")}</h2>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground mb-4">
                    {t("profile.noContent")}
                  </p>
                  
                  {isCurrentUser && (
                    <Button asChild>
                      <Link href="/journals/create">Create a Journal</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Questions Tab */}
            <TabsContent value="questions" className="mt-6">
              <h2 className="text-xl font-heading font-semibold mb-4">{t("profile.questionsTab")}</h2>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground mb-4">
                    {t("profile.noContent")}
                  </p>
                  
                  {isCurrentUser && (
                    <Button asChild>
                      <Link href="/qa/ask">Ask a Question</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Answers Tab */}
            <TabsContent value="answers" className="mt-6">
              <h2 className="text-xl font-heading font-semibold mb-4">{t("profile.answersTab")}</h2>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground">
                    {t("profile.noContent")}
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Articles Tab */}
            <TabsContent value="articles" className="mt-6">
              <h2 className="text-xl font-heading font-semibold mb-4">{t("profile.articlesTab")}</h2>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground mb-4">
                    {t("profile.noContent")}
                  </p>
                  
                  {isCurrentUser && (
                    <Button asChild>
                      <Link href="/articles/create">Write an Article</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Contributions Tab */}
            <TabsContent value="contributions" className="mt-6">
              <h2 className="text-xl font-heading font-semibold mb-4">{t("profile.contributionsTab")}</h2>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground">
                    {t("profile.noContent")}
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
