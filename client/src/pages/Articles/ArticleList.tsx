import ErrorBoundary from "@/components/ErrorBoundary";
import ArticleListWrapper from "./ArticleListWrapper";
import { checkAuthentication } from "@/lib/auth-utils";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

// Define the Article type
interface Article {
  id: number;
  title: string;
  content: string;
  summary?: string;
  coverImage?: string;
  author: string;
  createdAt: string;
  views: number;
  likes: number;
  comments: number;
  category?: string;
  type?: string;
  userId: number;
  tags?: string[];
}

const ArticleList = () => {
  const [user, setUser] = useState<any>(null);
  
  // Fetch articles using React Query with optimized refresh settings
  const { 
    data: articles = [] as Article[], 
    isLoading, 
    refetch 
  } = useQuery<Article[]>({
    queryKey: ['/api/articles'],
    staleTime: 60000, // Consider data stale after 1 minute
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
  });

  useEffect(() => {
    // Fetch user data using optimized cache method
    const fetchUser = async () => {
      try {
        const userData = await checkAuthentication();
        setUser(userData);
      } catch (error) {
        console.error("Error fetching user:", error);
        setUser(null);
      }
    };

    fetchUser();
    
    // Only refetch articles when component mounts
    // This prevents excessive API calls that can slow down navigation
    refetch();
  }, [refetch]);

  return (
    <ErrorBoundary>
      <ArticleListWrapper 
        manualUser={user} 
        articles={articles} 
        isLoading={isLoading} 
        refetch={refetch}
      />
    </ErrorBoundary>
  );
};

export default ArticleList;
