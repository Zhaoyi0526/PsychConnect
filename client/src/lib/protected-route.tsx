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
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" />
        </div>
      </Route>
    );
  }

  if (!user) {
    return (
      <Route path={path}>
        {() => {
          // Store the current path for redirection after login
          // We need to make sure we're storing the exact current location, not just the route pattern
          const currentPath = window.location.pathname;
          console.log("Storing path for redirect:", currentPath);
          sessionStorage.setItem('redirectAfterLogin', currentPath);
          return <Redirect to="/auth" />;
        }}
      </Route>
    );
  }

  return <Route path={path} component={Component} />;
}