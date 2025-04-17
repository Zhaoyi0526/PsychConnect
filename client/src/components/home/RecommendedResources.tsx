import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";

// Helper function to get badge color based on resource type
const getResourceBadgeVariant = (type: string) => {
  const types: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
    book: "default",
    video: "secondary",
    article: "outline",
    podcast: "destructive",
    tool: "secondary",
    website: "outline"
  };
  
  return types[type] || "default";
};

const RecommendedResources = () => {
  const { t } = useTranslation();
  
  const { data: resources, isLoading } = useQuery({
    queryKey: ['/api/resources'],
  });

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl font-heading">
            {t("recommendedResources.title")}
          </CardTitle>
          <Link href="/resources" className="text-primary hover:text-primary/80 text-sm">
            {t("recommendedResources.viewAll")}
          </Link>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {isLoading ? (
          // Loading state
          Array(3).fill(0).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="flex items-center mb-1">
                <div className="h-5 w-16 bg-muted rounded"></div>
              </div>
              <div className="h-5 w-full bg-muted rounded mb-1"></div>
              <div className="h-4 w-40 bg-muted rounded"></div>
            </div>
          ))
        ) : resources && resources.length > 0 ? (
          // Render resources
          resources.slice(0, 3).map((resource: any) => (
            <div key={resource.id}>
              <div className="flex items-center mb-1">
                <Badge variant={getResourceBadgeVariant(resource.type)}>
                  {t(`resourceTypes.${resource.type}`) || resource.type}
                </Badge>
              </div>
              <Link href={`/resources/${resource.id}`} className="font-medium hover:text-primary">
                {resource.title}
              </Link>
              <p className="text-sm text-muted-foreground">
                {resource.author && (
                  <>
                    {t("recommendedResources.by")} {resource.author}
                    {resource.difficulty && <> · </>}
                  </>
                )}
                {resource.difficulty && (
                  <>{t(`resourceDifficulty.${resource.difficulty}`)}</>
                )}
              </p>
            </div>
          ))
        ) : (
          // Empty state
          <p className="text-center text-muted-foreground">
            {t("recommendedResources.noResources")}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default RecommendedResources;
