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
// Using direct API authentication instead of useAuth
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { checkAuthentication } from "@/lib/auth-utils";
import { eventBus } from "@/lib/events";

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
  
  // States for the sidebar component
  const [apiUser, setApiUser] = useState<any>(null);
  const [savedItemsCount, setSavedItemsCount] = useState(0);
  const [authChecked, setAuthChecked] = useState(false);

  // Function to fetch saved items count
  const fetchSavedItemsCount = async (userData: any) => {
    if (!userData) return;
    
    try {
      const res = await fetch('/api/user/interactions?interactionType=save', {
        credentials: 'include' // Important: include cookies for auth
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch saved items');
      }
      
      const data = await res.json();
      if (Array.isArray(data)) {
        setSavedItemsCount(data.length);
        console.log("Saved items count loaded:", data.length);
      }
    } catch (err: any) {
      console.error("Error fetching saved items count:", err.message);
    }
  };
  
  // Subscribe to saved-items-changed events
  useEffect(() => {
    // Define the event handler
    const handleSavedItemsChanged = () => {
      console.log("Sidebar: Saved items changed event received");
      // Use the authenticated user, whichever is available
      const currentUser = apiUser || externalUser;
      if (currentUser) {
        fetchSavedItemsCount(currentUser);
      }
    };
    
    // Subscribe to the event
    const unsubscribe = eventBus.subscribe('saved-items-changed', handleSavedItemsChanged);
    
    // Cleanup on component unmount
    return () => {
      unsubscribe();
    };
  }, [apiUser, externalUser]);
  
  // If props not provided, use direct API authentication
  useEffect(() => {
    if (!externalIsAuthenticated && !externalUser) {
      // Use the consistent auth helper function
      checkAuthentication()
        .then(userData => {
          if (userData) {
            console.log("Sidebar: Direct API auth successful:", userData);
            setApiUser(userData);
            
            // Now that we have authentication, fetch saved items count
            fetchSavedItemsCount(userData);
          }
        })
        .catch(err => {
          console.error("Sidebar: Auth check failed:", err.message);
        })
        .finally(() => {
          setAuthChecked(true);
        });
    } else if (externalUser) {
      // If user is already provided via props, still fetch the saved items count
      fetchSavedItemsCount(externalUser);
    }
  }, [externalIsAuthenticated, externalUser]);
  
  // Update auth status if API check succeeded
  if (apiUser && !externalUser) {
    user = apiUser;
    isAuthenticated = true;
  }

  const links: SidebarLink[] = [
    { path: "/", label: t("nav.home"), icon: <Home className="mr-2 h-4 w-4" /> },
    { path: "/journals", label: t("nav.journals"), icon: <BookOpen className="mr-2 h-4 w-4" /> },
    { path: "/qa", label: t("nav.qa"), icon: <HelpCircle className="mr-2 h-4 w-4" /> },
    { path: "/articles", label: t("nav.articles"), icon: <FileText className="mr-2 h-4 w-4" /> },
    // Communities tab hidden temporarily
    // { path: "/communities", label: t("nav.communities"), icon: <Users className="mr-2 h-4 w-4" /> },
    { path: "/resources", label: t("nav.resources"), icon: <Bookmark className="mr-2 h-4 w-4" /> },
    { path: "/psychology-tests", label: "Psych Test Hub", icon: <ClipboardList className="mr-2 h-4 w-4" /> },
    { path: "/ai-clinic", label: "Chat & Chill", icon: <Stethoscope className="mr-2 h-4 w-4" /> },
  ];

  const isActive = (path: string) => {
    return location === path || 
           (path !== "/" && location.startsWith(path));
  };

  return (
    <aside className="hidden md:block w-60 shrink-0 border-r border-border bg-background">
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
                  isActive(link.path) ? "bg-primary" : ""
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
                to={`/profile/${user?.username}?tab=saved`}
                className="block"
              >
                <Button
                  variant={isActive(`/profile/${user?.username}?tab=saved`) ? "secondary" : "ghost"}
                  className="w-full justify-start"
                >
                  <Bookmark className="mr-2 h-4 w-4" />
                  {t("sidebar.saved")}
                  {savedItemsCount > 0 && (
                    <span className="ml-2 inline-flex items-center justify-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      {savedItemsCount}
                    </span>
                  )}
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
                  My Test Results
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
