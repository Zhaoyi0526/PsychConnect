import ErrorBoundary from "@/components/ErrorBoundary";
import CommunityListWrapper from "./CommunityListWrapper";
import { Route } from "wouter";
import { checkAuthentication } from "@/lib/auth-utils";
import { useState, useEffect } from "react";

const CommunityList = () => {
  const [user, setUser] = useState(null);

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
  }, []);

  return (
    <ErrorBoundary>
      <CommunityListWrapper manualUser={user} />
    </ErrorBoundary>
  );
};

export default CommunityList;
