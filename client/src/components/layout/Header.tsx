import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/context/ThemeContext";
import LanguageSelector from "@/components/ui/language-selector";
import { SearchDialog } from "@/components/ui/search-dialog";
import { NotificationDropdown } from "@/components/ui/notification-dropdown";
import { useTranslation } from "react-i18next";
import { 
  Menu, 
  Search, 
  Bell,
  Moon, 
  Sun, 
  User, 
  Settings, 
  LogOut,
  Brain
} from "lucide-react";
import { checkAuthentication, logoutUser } from "@/lib/auth-utils";

interface NavLink {
  path: string;
  label: string;
}

const Header = () => {
  const [location] = useLocation();
  // Add error handling for i18n
  let t = (key: string) => key;
  
  try {
    const { t: translation } = useTranslation();
    t = translation;
  } catch (error) {
    console.error("Translation context error:", error);
  }
  // Using both direct API auth and context for more reliable auth
  const [directUser, setDirectUser] = useState<any>(null);
  
  // First try to use the context
  let contextUser = null;
  let contextLogout = null;
  
  try {
    const auth = useAuth();
    contextUser = auth.user;
    contextLogout = auth.logoutMutation;
  } catch (error) {
    console.error("Auth context error:", error);
  }
  
  // Check authentication on mount and when context changes
  useEffect(() => {
    if (!contextUser) {
      // Only make API call if context doesn't have user
      checkAuthentication()
        .then(userData => {
          if (userData) {
            console.log("Header: Direct API auth successful:", userData);
            setDirectUser(userData);
          }
        })
        .catch(err => {
          console.error("Header: Auth check failed:", err);
        });
    }
  }, [contextUser]);
  
  // Determine final auth state
  const user = contextUser || directUser;
  const isAuthenticated = !!user;
  
  // Handle logout with fallback
  const handleLogout = () => {
    if (contextLogout) {
      // If context is available, use its logout
      contextLogout.mutate();
    } else {
      // Otherwise do a direct API logout
      logoutUser()
        .then(() => {
          setDirectUser(null);
          window.location.href = '/';
        })
        .catch(err => console.error("Logout failed:", err));
    }
  };
  // Add error handling for theme context
  let theme = "light";
  let toggleTheme = () => {};
  
  try {
    const themeContext = useTheme();
    theme = themeContext.theme;
    toggleTheme = themeContext.toggleTheme;
  } catch (error) {
    console.error("Theme context error:", error);
  }
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchDialogOpen, setSearchDialogOpen] = useState(false);

  const navLinks: NavLink[] = [
    { path: "/", label: t("nav.home") },
    { path: "/journals", label: t("nav.journals") },
    { path: "/qa", label: t("nav.qa") },
    { path: "/articles", label: t("nav.articles") },
    // Communities tab hidden temporarily
    // { path: "/communities", label: t("nav.communities") },
    { path: "/resources", label: t("nav.resources") },
    { path: "/psychology-tests", label: "Psych Test Hub" },
    { path: "/ai-clinic", label: "Chat & Chill" },
  ];

  const isActive = (path: string) => {
    return location === path || 
           (path !== "/" && location.startsWith(path));
  };

  return (
    <header className="sticky top-0 z-50 shadow-[0_3px_10px_rgba(0,0,0,0.03)] bg-background dark:bg-background border-b border-border">
      <div className="md:px-6 px-4">
        <div className="flex items-center justify-between h-24">
          {/* Logo - Responsive with different logos for different screen sizes */}
          <div className="flex items-center pl-0">
            <Link to="/">
              {/* Desktop/Large Logo */}
              <img 
                src="/logos/website-logo.png" 
                alt="Mindelix Logo" 
                className="hidden lg:block h-24 w-auto" 
              />
              {/* Tablet Logo */}
              <img 
                src="/logos/tablet-logo.png" 
                alt="Mindelix Logo" 
                className="hidden md:block lg:hidden h-20 w-auto" 
              />
              {/* Mobile Logo */}
              <img 
                src="/logos/mobile-logo.png" 
                alt="Mindelix Logo" 
                className="block md:hidden h-16 w-auto" 
              />
            </Link>
          </div>

          {/* Main Navigation - Desktop */}
          <nav className="hidden md:flex space-x-6 text-muted-foreground">
            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                to={link.path} 
                className={`py-2 ${
                  isActive(link.path) 
                    ? "text-primary font-medium border-b-2 border-primary" 
                    : "hover:text-primary transition-colors"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Items */}
          <div className="flex items-center space-x-3">
            {/* Search Button */}
            <Button variant="ghost" size="icon">
              <Search className="h-5 w-5" />
            </Button>

            {/* Notifications Button - only shown when logged in */}
            {isAuthenticated && (
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#FF4081]"></span>
              </Button>
            )}

            {/* Language Selector */}
            <LanguageSelector />

            {/* Theme Toggle */}
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>

            {/* User Menu / Auth Buttons */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="p-0 rounded-full" aria-label="User menu">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.avatar || undefined} />
                      <AvatarFallback>{user?.username?.charAt(0).toUpperCase() || "U"}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to={`/profile/${user?.username}`} className="flex items-center">
                      <User className="mr-2 h-4 w-4" />
                      {t("header.userMenu.profile")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/settings" className="flex items-center">
                      <Settings className="mr-2 h-4 w-4" />
                      {t("header.userMenu.settings")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/user/psychology-test-results" className="flex items-center">
                      <Brain className="mr-2 h-4 w-4" />
                      {"My Test Results"}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleLogout} 
                    className="flex items-center"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    {t("header.userMenu.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="space-x-2 hidden sm:flex">
                <Button asChild variant="ghost">
                  <Link to="/auth">{t("auth.login")}</Link>
                </Button>
                <Button asChild>
                  <Link to="/auth?tab=register">{t("auth.register")}</Link>
                </Button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden" 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <nav className="md:hidden bg-background dark:bg-background border-t border-border">
          <div className="container mx-auto px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                to={link.path}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive(link.path)
                    ? "text-primary bg-muted" 
                    : "text-foreground hover:bg-muted transition-colors"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            
            {/* Auth buttons for mobile */}
            {!isAuthenticated && (
              <div className="pt-2 space-y-1">
                <Button asChild variant="ghost" className="w-full justify-start">
                  <Link to="/auth">{t("auth.login")}</Link>
                </Button>
                <Button asChild className="w-full justify-start">
                  <Link to="/auth?tab=register">{t("auth.register")}</Link>
                </Button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;
