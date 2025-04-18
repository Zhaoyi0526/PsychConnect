import ErrorBoundary from "@/components/ErrorBoundary";
import QuestionListWrapper from "./QuestionListWrapper";
import { checkAuthentication } from "@/lib/auth-utils";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

const QuestionList = () => {
  const [user, setUser] = useState(null);
  
  // Fetch questions using React Query with aggressive refresh settings
  const { data: questions = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/questions'],
    staleTime: 0, // Always consider data stale
    refetchOnWindowFocus: true, // Refetch when window regains focus
    refetchInterval: 3000, // Poll for updates every 3 seconds
  });

  useEffect(() => {
    // Fetch user data manually
    const fetchUser = async () => {
      try {
        const userData = await checkAuthentication();
        setUser(userData);
        console.log("User data in QuestionList:", userData);
      } catch (error) {
        console.error("Error fetching user:", error);
        setUser(null);
      }
    };

    fetchUser();
    
    // Force a refetch of questions when component mounts
    refetch();
    
    // Set up an interval to refetch questions every 5 seconds
    const interval = setInterval(() => {
      refetch();
      console.log("Refetching questions...");
    }, 5000);
    
    return () => clearInterval(interval);
  }, [refetch]);

  return (
    <ErrorBoundary>
      <QuestionListWrapper 
        manualUser={user} 
        questions={questions} 
        isLoading={isLoading} 
        refetch={refetch}
      />
    </ErrorBoundary>
  );
};

export default QuestionList;
