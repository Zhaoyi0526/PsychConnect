import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";

const ActiveCommunities = () => {
  const { t } = useTranslation();
  
  const { data: communities, isLoading } = useQuery({
    queryKey: ['/api/communities'],
  });

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl font-heading">
            {t("activeCommunities.title")}
          </CardTitle>
          <Link href="/communities" className="text-primary hover:text-primary/80 text-sm">
            {t("activeCommunities.viewAll")}
          </Link>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {isLoading ? (
          // Loading state
          Array(3).fill(0).map((_, index) => (
            <div key={index} className="flex items-center animate-pulse">
              <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center mr-3"></div>
              <div>
                <div className="h-5 w-32 bg-muted rounded mb-1"></div>
                <div className="h-4 w-24 bg-muted rounded"></div>
              </div>
            </div>
          ))
        ) : communities && communities.length > 0 ? (
          // Render communities
          communities.slice(0, 3).map((community: any) => (
            <div key={community.id} className="flex items-center">
              <Avatar className="h-12 w-12 rounded-lg bg-primary/10 text-primary mr-3">
                <AvatarFallback className="rounded-lg">
                  {community.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <Link href={`/communities/${community.id}`} className="font-medium hover:text-primary">
                  {community.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {community.membersCount} {t("activeCommunities.members")}
                </p>
              </div>
            </div>
          ))
        ) : (
          // Empty state
          <p className="text-center text-muted-foreground">
            {t("activeCommunities.noCommunities")}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default ActiveCommunities;
