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
  const [user, setUser] = useState<any>(null);
  
  // Use direct API authentication only
  useEffect(() => {
    setIsLoading(true);
    
    checkAuthentication()
      .then(userData => {
        if (userData) {
          console.log("Direct API auth successful in ProtectedRoute", userData);
          setUser(userData);
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Auth check failed in ProtectedRoute:", err);
        setIsLoading(false);
      });
  }, []);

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