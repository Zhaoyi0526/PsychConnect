import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/context/MockAuthContext";
import { useTheme } from "@/context/ThemeContext";
import LanguageSelector from "@/components/ui/language-selector";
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
  BrainCog
} from "lucide-react";

interface NavLink {
  path: string;
  label: string;
}

const Header = () => {
  const location = useLocation();
  // Add error handling for i18n
  let t = (key: string) => key;
  
  try {
    const { t: translation } = useTranslation();
    t = translation;
  } catch (error) {
    console.error("Translation context error:", error);
  }
  // Add error handling for auth context
  let isAuthenticated = !!localStorage.getItem('mockUser');
  let user = isAuthenticated ? JSON.parse(localStorage.getItem('mockUser') || '{}') : null;
  let logout = () => {
    localStorage.removeItem('mockUser');
    window.location.href = '/';
  };
  
  try {
    const auth = useAuth();
    // Prefer localStorage check for authentication state, but use context as fallback
    isAuthenticated = isAuthenticated || auth.isAuthenticated;
    user = user || auth.user;
    logout = auth.logout || logout;
  } catch (error) {
    // Silent error - using localStorage fallback
  }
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

  const navLinks: NavLink[] = [
    { path: "/", label: t("nav.home") },
    { path: "/journals", label: t("nav.journals") },
    { path: "/qa", label: t("nav.qa") },
    { path: "/articles", label: t("nav.articles") },
    { path: "/communities", label: t("nav.communities") },
    { path: "/resources", label: t("nav.resources") },
  ];

  const isActive = (path: string) => {
    return location.pathname === path || 
           (path !== "/" && location.pathname.startsWith(path));
  };

  return (
    <header className="sticky top-0 z-50 shadow-sm bg-card dark:bg-card border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-1">
            <BrainCog className="h-6 w-6 text-primary" />
            <Link to="/" className="text-xl font-heading font-bold">
              <span className="hidden md:inline">{t("header.title")}</span>
              <span className="md:hidden">{t("header.shortTitle")}</span>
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
                      <AvatarImage src={user?.avatar} />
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
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="flex items-center">
                    <LogOut className="mr-2 h-4 w-4" />
                    {t("header.userMenu.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="space-x-2 hidden sm:flex">
                <Button asChild variant="ghost">
                  <Link to="/login">{t("auth.login")}</Link>
                </Button>
                <Button asChild>
                  <Link to="/register">{t("auth.register")}</Link>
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
        <nav className="md:hidden bg-card dark:bg-card border-t border-border">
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
                  <Link to="/login">{t("auth.login")}</Link>
                </Button>
                <Button asChild className="w-full justify-start">
                  <Link to="/register">{t("auth.register")}</Link>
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
