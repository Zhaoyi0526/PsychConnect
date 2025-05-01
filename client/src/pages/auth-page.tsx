import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { insertUserSchema } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Mail, AlertCircle } from "lucide-react";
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
import { MagicCard, MagicCardContent, MagicCardTitle } from "@/components/ui/magic-card";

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
  
  // Use fallback mechanisms for auth with safe defaults
  let user = null;
  let loginMutation = { 
    mutate: (data: any) => {
      // Direct API call as fallback when auth context fails
      fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      .then(res => {
        if (!res.ok) throw new Error('Login failed');
        return res.json();
      })
      .then(() => {
        window.location.href = '/';
      })
      .catch(err => {
        toast({
          title: "Login error",
          description: err.message,
          variant: "destructive"
        });
      });
    },
    isPending: false
  };
  
  let registerMutation = { 
    mutate: (data: any) => {
      // Direct API call as fallback
      fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      .then(async res => {
        if (!res.ok) {
          // Parse the error message from the response
          const errorData = await res.json();
          throw new Error(errorData.message || 'Registration failed');
        }
        return res.json();
      })
      .then(() => {
        window.location.href = '/';
      })
      .catch(err => {
        toast({
          title: "Registration error",
          description: err.message,
          variant: "destructive"
        });
      });
    },
    isPending: false
  };
  
  // Try to use auth context if it's available
  try {
    const auth = useAuth();
    user = auth.user;
    loginMutation = auth.loginMutation;
    registerMutation = auth.registerMutation;
  } catch (error) {
    console.error("Auth context error in auth page:", error);
  }
  
  // Get tab from URL query parameter
  const getInitialTab = (): FormMode => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get("tab") === "register" ? "register" : "login";
  };
  
  const [mode, setMode] = useState<FormMode>(getInitialTab());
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
    try {
      console.log("Login form submitted with:", data);
      setIsSubmitting(true);
      
      // Use the login mutation from the auth context
      loginMutation.mutate(data);
      
      // The login mutation in useAuth already handles toast notifications
      // and redirects, so we don't need to do it here
    } catch (error) {
      console.error("Login error:", error);
      // Toast notifications are already handled in the loginMutation
    } finally {
      setIsSubmitting(false);
    }
  };

  const onRegisterSubmit = async (data: z.infer<typeof registerSchema>) => {
    try {
      console.log("Register form submitted with:", data);
      setIsSubmitting(true);
      
      // Remove confirmPassword as it's not needed in the API call
      const { confirmPassword, ...userData } = data;
      
      // Store registration data temporarily for use in the waiting page
      sessionStorage.setItem('registrationEmail', userData.email);
      sessionStorage.setItem('registrationUsername', userData.username);
      
      // Use a customized version of the register function that won't auto-redirect
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Registration failed');
      }
      
      // On successful registration, redirect to the waiting page
      window.location.href = '/email-verification-waiting';
      
    } catch (error) {
      console.error("Registration error:", error);
      toast({
        title: "Registration failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      });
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
    // Check if email is verified - show notification if not
    const emailVerified = user.isConfirmed === true;
    // Check if we just completed registration
    const justRegistered = sessionStorage.getItem('justRegistered') === 'true';
    
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <MagicCard className="max-w-md w-full">
          <MagicCardContent className="text-center space-y-6">
            <img src="/logos/PsyArcana_LOGO_Hori.png" alt="PsyArcana Logo" className="h-40 w-auto mx-auto" />
            <MagicCardTitle className="mb-2">{t("auth.loginSuccessful")}</MagicCardTitle>
            <p>{t("auth.redirectingMessage")}</p>
            
            {/* Show verification alert if email is not verified */}
            {!emailVerified && (
              <Alert className="bg-blue-50 border-blue-200 text-left">
                <Mail className="h-5 w-5 text-blue-600" />
                <AlertTitle className="text-blue-800 ml-2 flex items-center">
                  Email Verification Required
                </AlertTitle>
                <AlertDescription className="text-blue-700 ml-2">
                  Please check your email inbox and click the verification link to activate your account.
                  {justRegistered && " We just sent you a verification email."}
                </AlertDescription>
              </Alert>
            )}
            
            <Button 
              className="w-full" 
              onClick={() => {
                // Clear the just registered flag
                sessionStorage.removeItem('justRegistered');
                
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
          </MagicCardContent>
        </MagicCard>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      {/* Auth form section */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-4">
        <MagicCard className="max-w-md w-full" hoverScale={false}>
          <MagicCardContent className="space-y-8">
            <div className="text-center">
              <div className="flex justify-center">
                <img src="/logos/website-logo.png" alt="PsyArcana Logo" className="h-36 w-auto" />
              </div>
              <MagicCardTitle as="h2" className="mt-4 text-3xl font-heading font-extrabold">
                {mode === "login" ? t("auth.welcomeBack") : t("auth.welcomeToPlatform")}
              </MagicCardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                {mode === "login" 
                  ? t("auth.accountAccess") 
                  : "Join our community to share knowledge and grow with others"}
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
          </MagicCardContent>
        </MagicCard>
      </div>
      
      {/* Hero section - only shown on wider screens */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-primary/10 to-secondary/10 flex-col items-center justify-center p-12 text-center">
        <div className="max-w-md">
          <h1 className="text-4xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Welcome to PsyArcana
          </h1>
          <p className="text-lg mb-8 text-muted-foreground">
            Your community for psychological knowledge, growth, and connection
          </p>
          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
            <MagicCard className="p-0" size="sm">
              <MagicCardContent>
                <h3 className="font-semibold">Personal Journals</h3>
                <p className="text-sm text-muted-foreground">Record your thoughts and insights in your private or public journal</p>
              </MagicCardContent>
            </MagicCard>
            <MagicCard className="p-0" size="sm">
              <MagicCardContent>
                <h3 className="font-semibold">Expert Q&A</h3>
                <p className="text-sm text-muted-foreground">Get answers from practicing psychologists and mental health experts</p>
              </MagicCardContent>
            </MagicCard>
            <MagicCard className="p-0" size="sm">
              <MagicCardContent>
                <h3 className="font-semibold">Community Support</h3>
                <p className="text-sm text-muted-foreground">Connect with others who share similar experiences and interests</p>
              </MagicCardContent>
            </MagicCard>
            <MagicCard className="p-0" size="sm">
              <MagicCardContent>
                <h3 className="font-semibold">Research Articles</h3>
                <p className="text-sm text-muted-foreground">Access the latest psychological research and discoveries</p>
              </MagicCardContent>
            </MagicCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;