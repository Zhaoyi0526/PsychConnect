import { createContext, ReactNode, useContext, useState, useEffect } from "react";
import {
  useQuery,
  useMutation,
} from "@tanstack/react-query";
import { InsertUser, User } from "@shared/schema";
import { getQueryFn, apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Define the shape of our auth context
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  login: (username: string, password: string) => Promise<void>;
  register: (userData: InsertUser) => Promise<void>;
  logout: () => Promise<void>;
}

// Create the context with a default value
const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: false,
  error: null,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
});

// Provider component that wraps your app and makes auth available to any child component
export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [error, setError] = useState<Error | null>(null);

  // Query the current user
  const { 
    data: user, 
    isLoading,
    refetch 
  } = useQuery<User | null>({
    queryKey: ["/api/user"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/user", {
          credentials: "include" // Important for cookies to be sent
        });
        
        if (response.status === 401) {
          return null;
        }
        
        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const userData = await response.json();
        return userData;
      } catch (err) {
        console.error("Error fetching user:", err);
        return null;
      }
    },
    retry: false,
    staleTime: 30 * 1000, // 30 seconds
  });

  // Login function
  const login = async (username: string, password: string) => {
    try {
      console.log("Attempting login with:", { username });
      
      // Use direct fetch to avoid any potential issues with queryClient
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
        credentials: "include"
      });
      
      // Handle errors
      if (!response.ok) {
        let errorMessage;
        try {
          const errorData = await response.json();
          errorMessage = errorData?.message || `Login failed with status: ${response.status}`;
        } catch (e) {
          errorMessage = `Login failed with status: ${response.status}`;
        }
        console.error("Login error:", errorMessage);
        throw new Error(errorMessage);
      }
      
      // Read the response
      let userData;
      try {
        userData = await response.json();
        console.log("Login successful, redirecting:", userData);
      } catch (e) {
        console.error("Failed to parse user data:", e);
        throw new Error("Failed to parse user data from response");
      }
      
      // Ensure we have valid user data
      if (!userData || !userData.id) {
        throw new Error("Invalid user data received from server");
      }
      
      // Update the cache
      queryClient.setQueryData(["/api/user"], userData);
      
      // Trigger a refetch to ensure we have the latest user data
      await refetch();
      
      toast({
        title: "Login successful",
        description: `Welcome back, ${userData.username}!`,
      });
      
      // Redirect to stored path or homepage after successful login
      const redirectPath = sessionStorage.getItem('redirectAfterLogin');
      if (redirectPath) {
        console.log("Redirecting to:", redirectPath);
        sessionStorage.removeItem('redirectAfterLogin');
        window.location.href = redirectPath;
      } else {
        console.log("Redirecting to homepage");
        window.location.href = "/";
      }
      
      return userData;
    } catch (err) {
      console.error("Error during login:", err);
      setError(err instanceof Error ? err : new Error("Unknown error during login"));
      toast({
        title: "Login failed",
        description: err instanceof Error ? err.message : "Unknown error occurred",
        variant: "destructive",
      });
      throw err;
    }
  };

  // Register function
  const register = async (userData: InsertUser) => {
    try {
      console.log("Attempting registration with:", userData.username);
      
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
        credentials: "include"
      });
      
      if (!response.ok) {
        let errorMessage;
        try {
          const errorData = await response.json();
          errorMessage = errorData?.message || `Registration failed with status: ${response.status}`;
        } catch (e) {
          errorMessage = `Registration failed with status: ${response.status}`;
        }
        throw new Error(errorMessage);
      }
      
      const userResponse = await response.json();
      console.log("Registration successful, user data:", userResponse);
      
      // Update the cache
      queryClient.setQueryData(["/api/user"], userResponse);
      
      // Trigger a refetch to ensure we have the latest user data
      await refetch();
      
      toast({
        title: "Registration successful",
        description: `Welcome, ${userResponse.username}!`,
      });
      
      // Redirect to stored path or homepage after successful registration
      const redirectPath = sessionStorage.getItem('redirectAfterLogin');
      if (redirectPath) {
        console.log("Redirecting to:", redirectPath);
        sessionStorage.removeItem('redirectAfterLogin');
        window.location.href = redirectPath;
      } else {
        console.log("Redirecting to homepage");
        window.location.href = "/";
      }
      
      return userResponse;
    } catch (err) {
      console.error("Error during registration:", err);
      setError(err instanceof Error ? err : new Error("Unknown error during registration"));
      toast({
        title: "Registration failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
      throw err;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
        credentials: "include"
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Logout failed");
      }
      
      // Clear the user from the cache
      queryClient.setQueryData(["/api/user"], null);
      
      toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
      });
      
      // Redirect to home page
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Unknown error during logout"));
      toast({
        title: "Logout failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
      throw err;
    }
  };

  // Expose the authentication context to children
  return (
    <AuthContext.Provider value={{ 
      user: user || null, 
      isLoading, 
      error, 
      login, 
      register, 
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook for child components to get the auth object and re-render when it changes.
export const useAuth = () => {
  return useContext(AuthContext);
};