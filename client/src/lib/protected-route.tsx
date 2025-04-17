import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";
import { checkAuthentication } from "./auth-utils";

export function ProtectedRoute({
  path,
  component: Component,
}: {
  path: string;
  component: () => React.JSX.Element;
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [directUser, setDirectUser] = useState<any>(null);
  
  // Try to use the auth context first
  let contextUser = null;
  
  try {
    const auth = useAuth();
    contextUser = auth.user;
  } catch (error) {
    console.error("Auth context error in ProtectedRoute:", error);
  }
  
  // If context user is not available, check API directly
  useEffect(() => {
    if (!contextUser) {
      setIsLoading(true);
      
      checkAuthentication()
        .then(userData => {
          if (userData) {
            console.log("Direct API auth successful in ProtectedRoute", userData);
            setDirectUser(userData);
          }
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Auth check failed in ProtectedRoute:", err);
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, [contextUser]);

  // Final authenticated user is either from context or direct API
  const user = contextUser || directUser;

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" />
        </div>
      </Route>
    );
  }

  // Redirect to auth page if not authenticated
  if (!user) {
    return (
      <Route path={path}>
        {() => {
          // Store the current path for redirection after login
          const currentPath = window.location.pathname;
          console.log("Storing path for redirect:", currentPath);
          sessionStorage.setItem('redirectAfterLogin', currentPath);
          return <Redirect to="/auth" />;
        }}
      </Route>
    );
  }

  // User is authenticated, render the component
  return <Route path={path} component={Component} />;
}