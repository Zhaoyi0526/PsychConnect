import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { ThumbsUp, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

const HotQuestions = () => {
  const { t } = useTranslation();
  
  const { data: questions, isLoading } = useQuery({
    queryKey: ['/api/questions'],
  });

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl font-heading">
            {t("hotQuestions.title")}
          </CardTitle>
          <Link href="/qa" className="text-primary hover:text-primary/80 text-sm">
            {t("hotQuestions.viewAll")}
          </Link>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {isLoading ? (
          // Loading state
          Array(3).fill(0).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="h-5 bg-muted rounded w-3/4 mb-2"></div>
              <div className="flex items-center text-sm text-muted-foreground">
                <div className="h-4 w-16 bg-muted rounded"></div>
                <div className="mx-2 h-4 w-4 bg-muted rounded-full"></div>
                <div className="h-4 w-24 bg-muted rounded"></div>
              </div>
            </div>
          ))
        ) : questions && questions.length > 0 ? (
          // Render questions
          questions.slice(0, 3).map((question: any) => (
            <div key={question.id}>
              <Link href={`/qa/${question.id}`} className="text-lg font-medium hover:text-primary">
                {question.title}
              </Link>
              <div className="flex items-center text-sm text-muted-foreground mt-1">
                <span className="flex items-center">
                  <ThumbsUp className="h-3 w-3 mr-1" />
                  {question.upvotes}
                </span>
                <span className="mx-2">·</span>
                <span className="flex items-center">
                  <MessageSquare className="h-3 w-3 mr-1" />
                  {question.answerCount || 0} {t("hotQuestions.answers")}
                </span>
              </div>
            </div>
          ))
        ) : (
          // Empty state
          <p className="text-center text-muted-foreground">
            {t("hotQuestions.noQuestions")}
          </p>
        )}
      </CardContent>
      
      <CardFooter>
        <Button asChild className="w-full">
          <Link href="/qa/ask">
            {t("hotQuestions.askButton")}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default HotQuestions;
