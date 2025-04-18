import ErrorBoundary from "@/components/ErrorBoundary";
import CommunityListWrapper from "./CommunityListWrapper";
import { checkAuthentication } from "@/lib/auth-utils";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

const CommunityList = () => {
  const [user, setUser] = useState(null);
  
  // Fetch communities using React Query
  const { data: communities = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/communities'],
    staleTime: 0, // Always consider data stale to force refetch
    refetchOnWindowFocus: true, // Refetch when window regains focus
  });

  useEffect(() => {
    // Fetch user data manually instead of using useAuth hook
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
    
    // Force a refetch of communities when component mounts
    refetch();
    
    // Set up an interval to refetch communities every 10 seconds
    const interval = setInterval(() => {
      refetch();
    }, 10000);
    
    return () => clearInterval(interval);
  }, [refetch]);

  return (
    <ErrorBoundary>
      <CommunityListWrapper 
        manualUser={user} 
        communities={communities} 
        isLoading={isLoading} 
        refetch={refetch}
      />
    </ErrorBoundary>
  );
};

export default CommunityList;
