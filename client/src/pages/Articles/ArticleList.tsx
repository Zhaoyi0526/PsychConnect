import ErrorBoundary from "@/components/ErrorBoundary";
import ArticleListWrapper from "./ArticleListWrapper";
import { checkAuthentication } from "@/lib/auth-utils";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

const ArticleList = () => {
  const [user, setUser] = useState(null);
  
  // Fetch articles using React Query with aggressive refresh settings
  const { data: articles = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/articles'],
    staleTime: 0, // Always consider data stale
    refetchOnWindowFocus: true, // Refetch when window regains focus
    refetchInterval: 5000, // Poll for updates every 5 seconds
  });

  useEffect(() => {
    // Fetch user data manually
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
    
    // Force a refetch of articles when component mounts
    refetch();
    
    // Set up an interval to refetch articles every 10 seconds
    const interval = setInterval(() => {
      refetch();
    }, 10000);
    
    return () => clearInterval(interval);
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
