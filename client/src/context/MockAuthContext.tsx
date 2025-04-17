import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useToast } from "@/hooks/use-toast";

interface User {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  avatar?: string;
  role?: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

// Create context with a default value
const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  login: async () => { throw new Error("Auth provider not initialized"); },
  register: async () => { throw new Error("Auth provider not initialized"); },
  logout: () => { console.warn("Auth provider not initialized"); }
});

// Mock authentication for development
const MOCK_USER: User = {
  id: 1,
  username: "admin",
  email: "admin@example.com",
  fullName: "Admin User",
  role: "admin"
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const { toast } = useToast();

  // Check local storage for saved auth state on initial load
  useEffect(() => {
    const savedUser = localStorage.getItem("mockUser");
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch (error) {
        localStorage.removeItem("mockUser");
      }
    }
  }, []);

  const login = async (username: string, password: string) => {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Simple validation
      if (username === "admin" && password === "password") {
        setUser(MOCK_USER);
        setIsAuthenticated(true);
        localStorage.setItem("mockUser", JSON.stringify(MOCK_USER));
        
        toast({
          title: "Login successful",
          description: `Welcome back, ${MOCK_USER.username}!`,
        });
      } else {
        throw new Error("Invalid username or password");
      }
    } catch (error) {
      let message = "Failed to login. Please try again.";
      if (error instanceof Error) {
        message = error.message;
      }
      
      toast({
        title: "Login failed",
        description: message,
        variant: "destructive",
      });
      
      throw error;
    }
  };

  const register = async (username: string, email: string, password: string) => {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Simple validation
      if (username === "admin") {
        throw new Error("Username already taken");
      }
      
      const newUser: User = {
        id: 2, // Just a fake ID
        username,
        email,
        fullName: "",
        role: "user"
      };
      
      setUser(newUser);
      setIsAuthenticated(true);
      localStorage.setItem("mockUser", JSON.stringify(newUser));
      
      toast({
        title: "Registration successful",
        description: `Welcome to the platform, ${username}!`,
      });
    } catch (error) {
      let message = "Failed to register. Please try again.";
      if (error instanceof Error) {
        message = error.message;
      }
      
      toast({
        title: "Registration failed",
        description: message,
        variant: "destructive",
      });
      
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Clear user data and auth state
      localStorage.removeItem("mockUser");
      setUser(null);
      setIsAuthenticated(false);
      
      toast({
        title: "Logout successful",
        description: "You have been logged out.",
      });
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "There was an issue logging you out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  try {
    const context = useContext(AuthContext);
    return context;
  } catch (error) {
    // Silently return the default context in case of any error
    return {
      isAuthenticated: !!localStorage.getItem('mockUser'),
      user: localStorage.getItem('mockUser') ? JSON.parse(localStorage.getItem('mockUser') || '{}') : null,
      login: async () => { console.warn("Auth provider not available, using fallback"); },
      register: async () => { console.warn("Auth provider not available, using fallback"); },
      logout: () => { localStorage.removeItem('mockUser'); }
    };
  }
};