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
  BarChart,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";
// Using direct API authentication instead of useAuth
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { checkAuthentication } from "@/lib/auth-utils";
import { eventBus } from "@/lib/events";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
  const [collapsed, setCollapsed] = useState(true);
  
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
    { path: "/", label: t("nav.home"), icon: <Home className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} /> },
    { path: "/journals", label: t("nav.journals"), icon: <BookOpen className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} /> },
    { path: "/qa", label: t("nav.qa"), icon: <HelpCircle className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} /> },
    { path: "/articles", label: t("nav.articles"), icon: <FileText className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} /> },
    // Communities tab hidden temporarily
    // { path: "/communities", label: t("nav.communities"), icon: <Users className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} /> },
    { path: "/resources", label: t("nav.resources"), icon: <Bookmark className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} /> },
    { path: "/psychology-tests", label: "Psych Test Hub", icon: <ClipboardList className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} /> },
    { path: "/ai-clinic", label: "Chat & Chill", icon: <Stethoscope className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} /> },
  ];

  const isActive = (path: string) => {
    return location === path || 
           (path !== "/" && location.startsWith(path));
  };

  const personalLinks = isAuthenticated ? [
    { 
      path: `/profile/${user?.username}`, 
      label: t("sidebar.profile"), 
      icon: <User className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} />
    },
    { 
      path: `/profile/${user?.username}?tab=saved`, 
      label: t("sidebar.saved"), 
      icon: <Bookmark className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} />,
      count: savedItemsCount
    },
    { 
      path: "/user/psychology-test-results", 
      label: "My Test Results", 
      icon: <BarChart className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} />
    },
    { 
      path: "/analytics", 
      label: "Activity Dashboard", 
      icon: <BarChart className={collapsed ? "h-5 w-5" : "mr-3 h-5 w-5"} />
    }
  ] : [];

  return (
    <TooltipProvider delayDuration={300}>
      <motion.aside
        initial={false}
        animate={{ 
          width: collapsed ? 'theme(width.sidebar-collapsed)' : 'theme(width.sidebar-expanded)'
        }}
        transition={{ duration: 0.2 }}
        className="hidden md:block h-full border-r border-border bg-background z-30 overflow-hidden"
      >
        <div className="h-full py-6 flex flex-col">
          <div className="space-y-1 px-3">
            {links.map((link) => (
              <Tooltip key={link.path}>
                <TooltipTrigger asChild>
                  <Link to={link.path} className="block">
                    <Button
                      variant={isActive(link.path) ? "secondary" : "ghost"}
                      className={cn(
                        "w-full justify-start",
                        isActive(link.path) 
                          ? "bg-primary text-primary-foreground font-bold"
                          : "text-slate-700 hover:text-primary hover:bg-primary/10", 
                        collapsed ? "px-2" : "px-4"
                      )}
                      aria-label={link.label}
                    >
                      {link.icon}
                      {!collapsed && <span>{link.label}</span>}
                    </Button>
                  </Link>
                </TooltipTrigger>
                {collapsed && (
                  <TooltipContent side="right">
                    {link.label}
                  </TooltipContent>
                )}
              </Tooltip>
            ))}
          </div>

          {personalLinks.length > 0 && (
            <div className="mt-8 px-3">
              {!collapsed && (
                <h3 className="px-4 text-xs font-medium text-muted-foreground mb-2">
                  {t("sidebar.personal")}
                </h3>
              )}
              <div className="space-y-1">
                {personalLinks.map((link) => (
                  <Tooltip key={link.path}>
                    <TooltipTrigger asChild>
                      <Link to={link.path} className="block">
                        <Button
                          variant={isActive(link.path) ? "secondary" : "ghost"}
                          className={cn(
                            "w-full justify-start",
                            isActive(link.path) 
                              ? "bg-primary text-primary-foreground font-bold" 
                              : "text-slate-700 hover:text-primary hover:bg-primary/10",
                            collapsed ? "px-2" : "px-4"
                          )}
                          aria-label={link.label}
                        >
                          {link.icon}
                          {!collapsed && (
                            <>
                              <span>{link.label}</span>
                              {link.count && link.count > 0 && (
                                <span className="ml-auto inline-flex items-center justify-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                  {link.count}
                                </span>
                              )}
                            </>
                          )}
                        </Button>
                      </Link>
                    </TooltipTrigger>
                    {collapsed && (
                      <TooltipContent side="right">
                        {link.label}
                        {link.count && link.count > 0 && ` (${link.count})`}
                      </TooltipContent>
                    )}
                  </Tooltip>
                ))}
              </div>
            </div>
          )}

          <div className="mt-auto px-3">
            {isAuthenticated ? (
              <>
                {!collapsed && (
                  <div className="px-4 py-2 mb-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">
                      {t("sidebar.loggedInAs")}
                    </p>
                    <p className="font-medium truncate">
                      {user?.fullName || user?.username}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-1">
                {!collapsed ? (
                  <>
                    <Button asChild variant="outline" className="w-full text-slate-700 border-slate-200 hover:bg-primary/10 hover:text-primary">
                      <Link to="/auth">{t("auth.login")}</Link>
                    </Button>
                    <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                      <Link to="/auth">{t("auth.register")}</Link>
                    </Button>
                  </>
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button asChild className="w-full text-slate-700 hover:text-primary hover:bg-primary/10" size="icon">
                        <Link to="/auth">
                          <User className="h-5 w-5" />
                        </Link>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right">
                      {t("auth.login")} / {t("auth.register")}
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            )}
            
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed(!collapsed)}
              className="w-full mt-2 text-slate-700 hover:text-primary hover:bg-primary/10"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="h-5 w-5" />
              ) : (
                <ChevronLeft className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </motion.aside>
    </TooltipProvider>
  );
};

export default Sidebar;
