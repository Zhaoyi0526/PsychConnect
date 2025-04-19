import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import {
  Home,
  BookOpen,
  HelpCircle,
  FileText,
  Users,
  Bookmark,
  User,
  Brain,
  Stethoscope,
  ClipboardList,
  BarChart
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { checkAuthentication } from "@/lib/auth-utils";

interface SidebarLink {
  path: string;
  label: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  isAuthenticated?: boolean;
  user?: any;
}

const Sidebar = ({ isAuthenticated: externalIsAuthenticated, user: externalUser }: SidebarProps = {}) => {
  const [location] = useLocation();
  // Add error handling for i18n
  let t = (key: string) => key;
  
  try {
    const { t: translation } = useTranslation();
    t = translation;
  } catch (error) {
    console.error("Translation context error in Sidebar:", error);
  }
  
  // First try to use props passed from parent
  let isAuthenticated = !!externalIsAuthenticated;
  let user = externalUser;
  
  // If props not provided, fall back to context
  if (!externalIsAuthenticated && !externalUser) {
    try {
      const auth = useAuth();
      user = auth.user;
      isAuthenticated = !!user;
    } catch (error) {
      console.error("Auth context error in Sidebar:", error);
    }
    
    // Direct API check as last resort if still not authenticated
    if (!isAuthenticated) {
      const [apiUser, setApiUser] = useState<any>(null);
      
      useEffect(() => {
        // Only make API call if we don't already have a user
        fetch('/api/user')
          .then(res => {
            if (res.ok) return res.json();
            throw new Error('Not authenticated');
          })
          .then(userData => {
            console.log("Sidebar: Direct API auth successful:", userData);
            setApiUser(userData);
          })
          .catch(err => {
            console.log("Sidebar: Auth check failed:", err.message);
          });
      }, []);
      
      // Update auth status if API check succeeded
      if (apiUser) {
        user = apiUser;
        isAuthenticated = true;
      }
    }
  }

  const links: SidebarLink[] = [
    { path: "/", label: t("nav.home"), icon: <Home className="mr-2 h-4 w-4" /> },
    { path: "/journals", label: t("nav.journals"), icon: <BookOpen className="mr-2 h-4 w-4" /> },
    { path: "/qa", label: t("nav.qa"), icon: <HelpCircle className="mr-2 h-4 w-4" /> },
    { path: "/articles", label: t("nav.articles"), icon: <FileText className="mr-2 h-4 w-4" /> },
    { path: "/communities", label: t("nav.communities"), icon: <Users className="mr-2 h-4 w-4" /> },
    { path: "/resources", label: t("nav.resources"), icon: <Bookmark className="mr-2 h-4 w-4" /> },
    { path: "/psychology-tests", label: "PsychTests", icon: <ClipboardList className="mr-2 h-4 w-4" /> },
    { path: "/ai-clinic", label: "AI Clinic", icon: <Stethoscope className="mr-2 h-4 w-4" /> },
  ];

  const isActive = (path: string) => {
    return location === path || 
           (path !== "/" && location.startsWith(path));
  };

  return (
    <aside className="hidden md:block w-60 shrink-0 border-r border-border">
      <div className="h-full py-6 px-3 flex flex-col">
        <div className="space-y-1">
          {links.map((link) => (
            <Link 
              key={link.path} 
              to={link.path}
              className="block"
            >
              <Button
                variant={isActive(link.path) ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start",
                  isActive(link.path) ? "bg-secondary" : ""
                )}
              >
                {link.icon}
                {link.label}
              </Button>
            </Link>
          ))}
        </div>

        {isAuthenticated && (
          <div className="mt-8">
            <h3 className="px-4 text-sm font-medium text-muted-foreground mb-2">
              {t("sidebar.personal")}
            </h3>
            <div className="space-y-1">
              <Link 
                to={`/profile/${user?.username}`}
                className="block"
              >
                <Button
                  variant={isActive(`/profile/${user?.username}`) ? "secondary" : "ghost"}
                  className="w-full justify-start"
                >
                  <User className="mr-2 h-4 w-4" />
                  {t("sidebar.profile")}
                </Button>
              </Link>
              <Link 
                to="/saved"
                className="block"
              >
                <Button
                  variant={isActive("/saved") ? "secondary" : "ghost"}
                  className="w-full justify-start"
                >
                  <Bookmark className="mr-2 h-4 w-4" />
                  {t("sidebar.saved")}
                </Button>
              </Link>
              <Link 
                to="/user/psychology-test-results"
                className="block"
              >
                <Button
                  variant={isActive("/user/psychology-test-results") ? "secondary" : "ghost"}
                  className="w-full justify-start"
                >
                  <BarChart className="mr-2 h-4 w-4" />
                  {"My Test Results"}
                </Button>
              </Link>
            </div>
          </div>
        )}

        <div className="mt-auto pt-4">
          {!isAuthenticated ? (
            <div className="space-y-1">
              <Button asChild variant="outline" className="w-full">
                <Link to="/auth">{t("auth.login")}</Link>
              </Button>
              <Button asChild className="w-full">
                <Link to="/auth">{t("auth.register")}</Link>
              </Button>
            </div>
          ) : (
            <div className="px-4 py-2 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">
                {t("sidebar.loggedInAs")}
              </p>
              <p className="font-medium truncate">
                {user?.fullName || user?.username}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
