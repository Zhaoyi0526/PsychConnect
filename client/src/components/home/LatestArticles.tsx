import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";

interface Article {
  id: number;
  title: string;
  content: string;
  summary?: string;
  author?: string;
  category?: string;
  coverImage?: string;
  createdAt: string;
  type?: string;
  readingTime?: string;
}

const LatestArticles = () => {
  const { t } = useTranslation();
  
  const { data: articles, isLoading } = useQuery({
    queryKey: ['/api/articles'],
  }) as { data: Article[] | undefined, isLoading: boolean };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat(t("locale"), { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }).format(date);
  };

  return (
    <section className="lg:col-span-2">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-heading font-semibold">
          {t("latestArticles.title")}
        </h2>
        <Link href="/articles" className="text-primary hover:text-primary/80 text-sm flex items-center">
          {t("latestArticles.viewAll")}
          <ChevronRight className="ml-1 h-4 w-4" />
        </Link>
      </div>

      <div className="space-y-6">
        {isLoading ? (
          // Loading state
          Array(3).fill(0).map((_, index) => (
            <Card key={index} className="overflow-hidden animate-pulse">
              <div className="md:flex">
                <div className="md:flex-shrink-0">
                  <div className="h-48 w-full md:w-48 bg-muted"></div>
                </div>
                <div className="p-6 w-full">
                  <div className="flex items-center mb-2">
                    <div className="h-6 w-20 bg-muted rounded-full"></div>
                    <div className="ml-2 h-4 w-32 bg-muted rounded"></div>
                  </div>
                  <div className="h-6 w-3/4 bg-muted rounded mb-2"></div>
                  <div className="h-4 w-full bg-muted rounded mb-2"></div>
                  <div className="h-4 w-2/3 bg-muted rounded mb-4"></div>
                  <div className="flex items-center">
                    <div className="h-8 w-8 bg-muted rounded-full mr-2"></div>
                    <div className="h-4 w-40 bg-muted rounded"></div>
                  </div>
                </div>
              </div>
            </Card>
          ))
        ) : articles && articles.length > 0 ? (
          // Render articles
          articles.slice(0, 3).map((article: Article) => (
            <Card key={article.id} className="overflow-hidden hover:shadow-[0_3px_10px_rgba(0,0,0,0.03)] transition-all duration-300">
              <div className="md:flex">
                <div className="md:flex-shrink-0">
                  {article.coverImage ? (
                    <img 
                      className="h-48 w-full md:w-48 object-cover"
                      src={article.coverImage}
                      alt={article.title}
                    />
                  ) : (
                    <div className="h-48 w-full md:w-48 bg-muted flex items-center justify-center text-muted-foreground">
                      {t("article.noCoverImage")}
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-center mb-2">
                    <Badge variant="secondary" className="mr-2">
                      {article.category || t("article.uncategorized")}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {formatDate(article.createdAt)}
                    </span>
                  </div>
                  <h3 className="text-xl font-heading font-medium mb-2">
                    <Link href={`/articles/${article.id}`} className="hover:text-primary">
                      {article.title}
                    </Link>
                  </h3>
                  <p className="text-muted-foreground mb-4 line-clamp-2">
                    {article.summary || article.content.substring(0, 120) + '...'}
                  </p>
                  <div className="flex items-center">
                    <Avatar className="h-8 w-8 mr-2">
                      <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">
                      {article.author || t("article.anonymousAuthor")}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))
        ) : (
          // Empty state
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">
              {t("latestArticles.noArticles")}
            </p>
          </Card>
        )}
      </div>
    </section>
  );
};

export default LatestArticles;
