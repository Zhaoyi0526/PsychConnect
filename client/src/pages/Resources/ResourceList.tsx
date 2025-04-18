import ErrorBoundary from "@/components/ErrorBoundary";
import ResourceListWrapper from "./ResourceListWrapper";
import { checkAuthentication } from "@/lib/auth-utils";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

const ResourceList = () => {
  const [user, setUser] = useState(null);
  
  // Fetch resources using React Query with aggressive refresh settings
  const { data: resources = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/resources'],
    staleTime: 0, // Always consider data stale
    refetchOnWindowFocus: true, // Refetch when window regains focus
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
    
    // Force a refetch of resources when component mounts
    refetch();
    
    // Set up an interval to refetch resources every 10 seconds
    const interval = setInterval(() => {
      refetch();
    }, 10000);
    
    return () => clearInterval(interval);
  }, [refetch]);

  return (
    <ErrorBoundary>
      <ResourceListWrapper 
        manualUser={user} 
        resources={resources} 
        isLoading={isLoading} 
        refetch={refetch}
      />
    </ErrorBoundary>
  );
};

export default ResourceList;
