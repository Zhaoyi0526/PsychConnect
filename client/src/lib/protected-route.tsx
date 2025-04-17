import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";

export function ProtectedRoute({
  path,
  component: Component,
}: {
  path: string;
  component: () => React.JSX.Element;
}) {
  // Use the auth hook directly instead of inside useEffect
  let auth;
  try {
    auth = useAuth();
  } catch (error) {
    console.error("Auth context error in ProtectedRoute:", error);
    // If auth context is not available, show loading state
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" />
        </div>
      </Route>
    );
  }

  const { user, isLoading } = auth;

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