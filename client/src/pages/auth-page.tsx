import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { insertUserSchema } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BrainCog } from "lucide-react";

type FormMode = "login" | "register";

const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = insertUserSchema.extend({
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm password must be at least 6 characters"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

const AuthPage = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [mode, setMode] = useState<FormMode>("login");
  const { user, login, register: registerUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      fullName: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onLoginSubmit = async (data: z.infer<typeof loginSchema>) => {
    const { toast } = useToast();
    try {
      console.log("Login form submitted with:", data);
      setIsSubmitting(true);
      
      // Use direct fetch for login to avoid any issues with the hook implementation
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          username: data.username, 
          password: data.password 
        }),
        credentials: "include"
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Login failed with status: ${response.status}`);
      }
      
      const userData = await response.json();
      console.log("Login successful, redirecting:", userData);
      
      toast({
        title: "Login successful",
        description: `Welcome back, ${userData.username}!`,
      });
      
      // Reload the page to get a fresh state
      window.location.href = "/";
    } catch (error) {
      console.error("Login error:", error);
      toast({
        title: "Login failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onRegisterSubmit = async (data: z.infer<typeof registerSchema>) => {
    const { toast } = useToast();
    try {
      console.log("Register form submitted with:", data);
      setIsSubmitting(true);
      
      // Remove confirmPassword as it's not needed in the API call
      const { confirmPassword, ...userData } = data;
      
      // Use direct fetch for registration to avoid any issues
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
        credentials: "include"
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Registration failed with status: ${response.status}`);
      }
      
      const userResponse = await response.json();
      console.log("Registration successful, redirecting:", userResponse);
      
      toast({
        title: "Registration successful",
        description: `Welcome, ${userResponse.username}!`,
      });
      
      // Reload the page to get a fresh state
      window.location.href = "/";
    } catch (error) {
      console.error("Registration error:", error);
      toast({
        title: "Registration failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle redirection after successful authentication
  useEffect(() => {
    if (user) {
      // Check if there's a stored redirect path
      const redirectPath = sessionStorage.getItem('redirectAfterLogin');
      console.log("Auth page redirect check:", { redirectPath, user });
      
      // Use a small timeout to ensure all state updates are processed
      setTimeout(() => {
        if (redirectPath) {
          console.log("Redirecting to:", redirectPath);
          sessionStorage.removeItem('redirectAfterLogin'); // Clear it after use
          
          // Use direct window location for more reliable navigation
          window.location.href = redirectPath;
        } else {
          // Default to home page if no redirect path was stored
          console.log("No redirect path, going to homepage");
          window.location.href = "/";
        }
      }, 300);
    }
  }, [user]);

  // Show special component if user is logged in but hasn't redirected yet
  if (user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-card rounded-xl shadow-lg p-8 text-center space-y-6 border border-border">
          <BrainCog className="h-16 w-16 text-primary mx-auto" />
          <h1 className="text-2xl font-bold">{t("auth.loginSuccessful")}</h1>
          <p>{t("auth.redirectingMessage")}</p>
          <Button 
            className="w-full" 
            onClick={() => {
              const redirectPath = sessionStorage.getItem('redirectAfterLogin');
              if (redirectPath) {
                sessionStorage.removeItem('redirectAfterLogin');
                // Use window.location for more reliable navigation
                window.location.href = redirectPath;
              } else {
                window.location.href = "/";
              }
            }}
          >
            {t("auth.goToHomepage")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      {/* Auth form section */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-card rounded-xl shadow-lg p-8 space-y-8 border border-border">
          <div className="text-center">
            <div className="flex justify-center">
              <BrainCog className="h-12 w-12 text-primary" />
            </div>
            <h2 className="mt-4 text-3xl font-heading font-extrabold">
              {t("auth.welcomeBack")}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("auth.accountAccess")}
            </p>
          </div>

          <Tabs value={mode} onValueChange={(value) => setMode(value as FormMode)} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">{t("auth.login")}</TabsTrigger>
              <TabsTrigger value="register">{t("auth.register")}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="mt-6">
              <Form {...loginForm}>
                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                  <FormField
                    control={loginForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("auth.username")}</FormLabel>
                        <FormControl>
                          <Input placeholder={t("auth.usernamePlaceholder")} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={loginForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("auth.password")}</FormLabel>
                        <FormControl>
                          <PasswordInput placeholder={t("auth.passwordPlaceholder")} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button 
                    type="submit" 
                    className="w-full mt-6"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? t("auth.loggingIn") : t("auth.login")}
                  </Button>
                </form>
              </Form>
            </TabsContent>
            
            <TabsContent value="register" className="mt-6">
              <Form {...registerForm}>
                <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                  <FormField
                    control={registerForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("auth.username")}</FormLabel>
                        <FormControl>
                          <Input placeholder={t("auth.usernamePlaceholder")} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={registerForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("auth.email")}</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder={t("auth.emailPlaceholder")} 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={registerForm.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("auth.fullName")}</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t("auth.fullNamePlaceholder")} 
                            {...field} 
                            value={field.value || ''} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={registerForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("auth.password")}</FormLabel>
                        <FormControl>
                          <PasswordInput 
                            placeholder={t("auth.passwordPlaceholder")} 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={registerForm.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("auth.confirmPassword")}</FormLabel>
                        <FormControl>
                          <PasswordInput 
                            placeholder={t("auth.confirmPasswordPlaceholder")} 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button 
                    type="submit" 
                    className="w-full mt-6"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? t("auth.registering") : t("auth.register")}
                  </Button>
                </form>
              </Form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      
      {/* Hero section - only shown on wider screens */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-primary/10 to-secondary/10 flex-col items-center justify-center p-12 text-center">
        <div className="max-w-md">
          <h1 className="text-4xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {t("auth.welcomeToPlatform")}
          </h1>
          <p className="text-lg mb-8 text-muted-foreground">
            {t("auth.platformDescription")}
          </p>
          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
            <div className="bg-card p-4 rounded-lg border border-border">
              <h3 className="font-semibold">{t("auth.feature1Title")}</h3>
              <p className="text-sm text-muted-foreground">{t("auth.feature1Description")}</p>
            </div>
            <div className="bg-card p-4 rounded-lg border border-border">
              <h3 className="font-semibold">{t("auth.feature2Title")}</h3>
              <p className="text-sm text-muted-foreground">{t("auth.feature2Description")}</p>
            </div>
            <div className="bg-card p-4 rounded-lg border border-border">
              <h3 className="font-semibold">{t("auth.feature3Title")}</h3>
              <p className="text-sm text-muted-foreground">{t("auth.feature3Description")}</p>
            </div>
            <div className="bg-card p-4 rounded-lg border border-border">
              <h3 className="font-semibold">{t("auth.feature4Title")}</h3>
              <p className="text-sm text-muted-foreground">{t("auth.feature4Description")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;