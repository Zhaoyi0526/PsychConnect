import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { checkAuthentication } from "@/lib/auth-utils";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  User,
  Lock,
  Bell,
  Globe,
  Shield,
  Upload,
  HelpCircle,
  AlertTriangle,
} from "lucide-react";

// Define the form schemas
const profileFormSchema = z.object({
  fullName: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  username: z.string().min(3, {
    message: "Username must be at least 3 characters.",
  }),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  bio: z.string().max(160, {
    message: "Bio must not be longer than 160 characters.",
  }).optional(),
  location: z.string().optional(),
  website: z.string().url({
    message: "Please enter a valid URL.",
  }).optional().or(z.literal("")),
});

const passwordFormSchema = z.object({
  currentPassword: z.string().min(1, {
    message: "Current password is required.",
  }),
  newPassword: z.string().min(8, {
    message: "Password must be at least 8 characters.",
  }),
  confirmPassword: z.string().min(8, {
    message: "Password must be at least 8 characters.",
  }),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const notificationFormSchema = z.object({
  emailNotifications: z.boolean().default(true),
  marketingEmails: z.boolean().default(false),
  securityAlerts: z.boolean().default(true),
  activitySummary: z.string().default("weekly"),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;
type PasswordFormValues = z.infer<typeof passwordFormSchema>;
type NotificationFormValues = z.infer<typeof notificationFormSchema>;

const SettingsPage = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null);

  // Authentication check using direct API
  useEffect(() => {
    const authenticate = async () => {
      setIsLoading(true);
      try {
        const userData = await checkAuthentication();
        console.log("Settings Page: Authentication successful", userData);
        setUser(userData);
      } catch (error) {
        console.error("Authentication failed in Settings Page:", error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    
    authenticate();
  }, []);

  // Initialize the profile form with user data
  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: "",
      username: "",
      email: "",
      bio: "",
      location: "",
      website: "",
    },
  });

  // Initialize the password form
  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Initialize the notification form
  const notificationForm = useForm<NotificationFormValues>({
    resolver: zodResolver(notificationFormSchema),
    defaultValues: {
      emailNotifications: true,
      marketingEmails: false,
      securityAlerts: true,
      activitySummary: "weekly",
    },
  });

  // Pre-populate form with user data when available
  useEffect(() => {
    if (user) {
      profileForm.reset({
        fullName: user.fullName || "",
        username: user.username || "",
        email: user.email || "",
        bio: user.bio || "",
        location: user.location || "",
        website: user.website || "",
      });
      
      setAvatarSrc(user.avatar || null);
    }
  }, [user, profileForm]);

  // Function to handle profile form submission
  const onProfileSubmit = (data: ProfileFormValues) => {
    // In a real app, this would make an API call to update the user profile
    console.log("Profile form data:", data);
    
    // Simulate API call
    setTimeout(() => {
      toast({
        title: "Profile Updated",
        description: "Your profile information has been updated successfully.",
      });
      
      // Update localStorage to reflect changes for our mock auth
      if (user) {
        const updatedUser = {
          ...user,
          fullName: data.fullName,
          username: data.username,
          email: data.email,
          bio: data.bio,
          location: data.location,
          website: data.website,
        };
        localStorage.setItem('mockUser', JSON.stringify(updatedUser));
      }
    }, 500);
  };

  // Function to handle password form submission
  const onPasswordSubmit = (data: PasswordFormValues) => {
    // In a real app, this would make an API call to update the password
    console.log("Password form data:", data);
    
    // Simulate API call
    setTimeout(() => {
      toast({
        title: "Password Updated",
        description: "Your password has been changed successfully.",
      });
      
      // Reset the form
      passwordForm.reset();
    }, 500);
  };

  // Function to handle notification form submission
  const onNotificationSubmit = (data: NotificationFormValues) => {
    // In a real app, this would make an API call to update notification settings
    console.log("Notification form data:", data);
    
    // Simulate API call
    setTimeout(() => {
      toast({
        title: "Preferences Updated",
        description: "Your notification preferences have been updated successfully.",
      });
    }, 500);
  };

  // Function to handle avatar upload
  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAvatarSrc(event.target.result as string);
          
          // In a real app, you would upload this to your server
          toast({
            title: "Avatar Updated",
            description: "Your profile picture has been updated successfully.",
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Function to handle account deletion
  const handleDeleteAccount = () => {
    // In a real app, this would make an API call to delete the account
    console.log("Deleting account...");
    
    // Simulate API call
    setTimeout(() => {
      toast({
        title: "Account Deleted",
        description: "Your account has been successfully deleted. You will be redirected to the login page.",
        variant: "destructive",
      });
      
      // Log the user out and redirect to the home page
      fetch('/api/logout', { method: 'POST' })
        .then(() => {
          setUser(null);
          setLocation("/auth");
        })
        .catch(error => console.error("Logout error:", error));
    }, 500);
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{t("settings.notAuthenticated")}</CardTitle>
            <CardDescription>
              {t("settings.loginRequired")}
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => setLocation("/auth")}>
              {t("auth.login")}
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Navigation Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="profile" orientation="vertical" className="w-full">
                <TabsList className="flex flex-col w-full rounded-none h-auto">
                  <TabsTrigger 
                    value="profile" 
                    className="flex items-center justify-start gap-2 px-4 py-3 text-left w-full rounded-none border-b"
                  >
                    <User className="h-4 w-4" />
                    Profile
                  </TabsTrigger>
                  <TabsTrigger 
                    value="password" 
                    className="flex items-center justify-start gap-2 px-4 py-3 text-left w-full rounded-none border-b"
                  >
                    <Lock className="h-4 w-4" />
                    Password
                  </TabsTrigger>
                  <TabsTrigger 
                    value="notifications" 
                    className="flex items-center justify-start gap-2 px-4 py-3 text-left w-full rounded-none border-b"
                  >
                    <Bell className="h-4 w-4" />
                    Notifications
                  </TabsTrigger>
                  <TabsTrigger 
                    value="account" 
                    className="flex items-center justify-start gap-2 px-4 py-3 text-left w-full rounded-none"
                  >
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                    Danger Zone
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>
        </div>
        
        {/* Settings Content */}
        <div className="lg:col-span-3">
          <Tabs defaultValue="profile">
            {/* Profile Settings */}
            <TabsContent value="profile" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Information</CardTitle>
                  <CardDescription>
                    Update your personal information and how others see you on the platform.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...profileForm}>
                    <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
                      {/* Avatar Upload */}
                      <div className="flex flex-col items-center space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
                        <Avatar className="h-24 w-24">
                          <AvatarImage src={avatarSrc || undefined} />
                          <AvatarFallback>
                            {user.username?.charAt(0).toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col space-y-2 text-center sm:text-left">
                          <Label htmlFor="avatar" className="cursor-pointer">
                            <div className="flex items-center space-x-2">
                              <Upload className="h-4 w-4" />
                              <span>{t("settings.uploadAvatar")}</span>
                            </div>
                          </Label>
                          <Input 
                            id="avatar" 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={handleAvatarUpload}
                          />
                          <p className="text-sm text-muted-foreground">
                            {t("settings.avatarRequirements")}
                          </p>
                        </div>
                      </div>
                      
                      <Separator />
                      
                      {/* Personal Information */}
                      <div className="grid gap-4 sm:grid-cols-2">
                        <FormField
                          control={profileForm.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t("settings.fullName")}</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={profileForm.control}
                          name="username"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t("settings.username")}</FormLabel>
                              <FormControl>
                                <Input placeholder="johndoe" {...field} />
                              </FormControl>
                              <FormDescription>
                                {t("settings.usernameRequirements")}
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      {/* Contact Information */}
                      <FormField
                        control={profileForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("settings.email")}</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="johndoe@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      {/* Optional Information */}
                      <FormField
                        control={profileForm.control}
                        name="bio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("settings.bio")}</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder={t("settings.bioPlaceholder")}
                                {...field}
                                className="resize-none"
                                rows={3}
                              />
                            </FormControl>
                            <FormDescription>
                              {t("settings.bioDescription")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid gap-4 sm:grid-cols-2">
                        <FormField
                          control={profileForm.control}
                          name="location"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t("settings.location")}</FormLabel>
                              <FormControl>
                                <Input placeholder="New York, USA" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={profileForm.control}
                          name="website"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t("settings.website")}</FormLabel>
                              <FormControl>
                                <Input placeholder="https://example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <Button type="submit" className="w-full sm:w-auto">
                        {t("settings.saveProfile")}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Password Settings */}
            <TabsContent value="password" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Change Password</CardTitle>
                  <CardDescription>
                    Update your password to maintain account security.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...passwordForm}>
                    <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-6">
                      <FormField
                        control={passwordForm.control}
                        name="currentPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("settings.currentPassword")}</FormLabel>
                            <FormControl>
                              <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={passwordForm.control}
                        name="newPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("settings.newPassword")}</FormLabel>
                            <FormControl>
                              <Input type="password" {...field} />
                            </FormControl>
                            <FormDescription>
                              {t("settings.passwordRequirements")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={passwordForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("settings.confirmPassword")}</FormLabel>
                            <FormControl>
                              <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button type="submit" className="w-full sm:w-auto">
                        {t("settings.updatePassword")}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Notification Settings */}
            <TabsContent value="notifications" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                  <CardDescription>
                    Control how and when you receive updates from the platform.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...notificationForm}>
                    <form onSubmit={notificationForm.handleSubmit(onNotificationSubmit)} className="space-y-6">
                      {/* Email notification preferences would go here */}
                      <div className="space-y-4">
                        <h3 className="font-medium">{t("settings.emailNotifications")}</h3>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="emailNotifications">
                              {t("settings.generalUpdates")}
                            </Label>
                            <input
                              type="checkbox"
                              id="emailNotifications"
                              className="toggle"
                              defaultChecked
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <Label htmlFor="marketingEmails">
                              {t("settings.marketingEmails")}
                            </Label>
                            <input
                              type="checkbox"
                              id="marketingEmails"
                              className="toggle"
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <Label htmlFor="securityAlerts">
                              {t("settings.securityAlerts")}
                            </Label>
                            <input
                              type="checkbox"
                              id="securityAlerts"
                              className="toggle"
                              defaultChecked
                            />
                          </div>
                        </div>
                      </div>
                      
                      <Separator />
                      
                      {/* Activity summary preferences */}
                      <div className="space-y-4">
                        <h3 className="font-medium">{t("settings.activitySummary")}</h3>
                        <div className="space-y-2">
                          <Label htmlFor="activitySummary">
                            {t("settings.summaryFrequency")}
                          </Label>
                          <Select defaultValue="weekly">
                            <SelectTrigger id="activitySummary" className="w-full">
                              <SelectValue placeholder={t("settings.selectFrequency")} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="daily">{t("settings.daily")}</SelectItem>
                              <SelectItem value="weekly">{t("settings.weekly")}</SelectItem>
                              <SelectItem value="monthly">{t("settings.monthly")}</SelectItem>
                              <SelectItem value="never">{t("settings.never")}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <Button type="submit" className="w-full sm:w-auto">
                        {t("settings.savePreferences")}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Account Deletion */}
            <TabsContent value="account" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-destructive">Danger Zone</CardTitle>
                  <CardDescription>
                    Actions in this section can permanently delete your account and data.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="border border-destructive p-4 rounded-md">
                      <h3 className="font-medium mb-2">{t("settings.deleteAccount")}</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {t("settings.deleteAccountDescription")}
                      </p>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive">
                            {t("settings.deleteAccountButton")}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>{t("settings.deleteAccountConfirmTitle")}</AlertDialogTitle>
                            <AlertDialogDescription>
                              {t("settings.deleteAccountConfirmDescription")}
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={handleDeleteAccount}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              {t("settings.confirmDelete")}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;