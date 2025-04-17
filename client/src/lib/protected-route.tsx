import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";
import { useState, useEffect } from "react";

export function ProtectedRoute({
  path,
  component: Component,
}: {
  path: string;
  component: () => React.JSX.Element;
}) {
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Safely try to get auth context
  useEffect(() => {
    try {
      // Try to use the auth hook, but handle failures gracefully
      const getAuth = async () => {
        try {
          // Small delay to ensure context is ready
          await new Promise(resolve => setTimeout(resolve, 100));
          const { user, isLoading } = useAuth();
          setAuthUser(user);
          setIsAuthLoading(isLoading);
          setIsAuthReady(true);
        } catch (error) {
          console.error("Auth context not ready yet:", error);
          // Retry after a delay
          setTimeout(() => setIsAuthReady(false), 500);
        }
      };

      getAuth();
    } catch (error) {
      console.error("Error in auth setup:", error);
    }
  }, [isAuthReady]);

  // Show loading spinner while checking auth
  if (isAuthLoading || !isAuthReady) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" />
        </div>
      </Route>
    );
  }

  // Redirect to auth page if not authenticated
  if (!authUser) {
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