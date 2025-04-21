import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { useTranslation } from "react-i18next";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, CheckCircle, Circle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  link: string;
  createdAt: string;
  sender?: {
    username: string;
    avatar?: string;
  };
}

interface NotificationDropdownProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function NotificationDropdown({ open: externalOpen, onOpenChange: externalOnOpenChange }: NotificationDropdownProps = {}) {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [internalOpen, setInternalOpen] = useState(false);

  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const onOpenChange = (newOpen: boolean) => {
    setInternalOpen(newOpen);
    if (externalOnOpenChange) {
      externalOnOpenChange(newOpen);
    }
  };
  
  const unreadCount = notifications.filter(n => !n.isRead).length;
  
  // Fetch notifications
  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await apiRequest("GET", "/api/notifications");
      const data = await response.json();
      setNotifications(data || []);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Get notifications when dropdown opens
  useEffect(() => {
    if (open) {
      fetchNotifications();
    }
  }, [open]);
  
  // Handle notification click
  const handleNotificationClick = (notification: Notification) => {
    // Mark as read if not already
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    
    // Navigate to notification link
    if (notification.link) {
      setLocation(notification.link);
      onOpenChange(false);
    }
  };
  
  // Mark notification as read
  const markAsRead = async (id: number) => {
    try {
      await apiRequest("POST", `/api/notifications/${id}/read`);
      
      // Update local state
      setNotifications(prevNotifications => 
        prevNotifications.map(n => 
          n.id === id ? { ...n, isRead: true } : n
        )
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };
  
  // Mark all as read
  const markAllAsRead = async () => {
    try {
      await apiRequest("POST", "/api/notifications/mark-all-read");
      
      // Update local state
      setNotifications(prevNotifications => 
        prevNotifications.map(n => ({ ...n, isRead: true }))
      );
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };
  
  // Filter notifications based on active tab
  const filteredNotifications = notifications.filter(notification => {
    if (activeTab === "all") return true;
    if (activeTab === "unread") return !notification.isRead;
    return true;
  });
  
  // Get icon color based on notification type
  const getTypeColor = (type: string) => {
    const colorMap: Record<string, string> = {
      system: "text-blue-500",
      comment: "text-green-500",
      like: "text-rose-500",
      follow: "text-amber-500",
      mention: "text-purple-500",
    };
    
    return colorMap[type] || "text-muted-foreground";
  };
  
  // Generate mock notifications for demonstration
  const generateMockNotifications = (): Notification[] => {
    return [
      {
        id: 1,
        type: "comment",
        title: "New Comment",
        message: "Dr. Chen commented on your journal entry 'Morning Reflections'",
        isRead: false,
        link: "/journals/1",
        createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        sender: {
          username: "dr.chen",
          avatar: "/avatars/dr-chen.jpg"
        }
      },
      {
        id: 2,
        type: "like",
        title: "New Like",
        message: "Sarah liked your article about mindfulness techniques",
        isRead: true,
        link: "/articles/3",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
        sender: {
          username: "sarah"
        }
      },
      {
        id: 3,
        type: "system",
        title: "Test Results Ready",
        message: "Your Big Five Personality Test results are now available",
        isRead: false,
        link: "/user/psychology-test-results/5",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
      },
      {
        id: 4,
        type: "mention",
        title: "Mentioned You",
        message: "Alex mentioned you in a question about anxiety management",
        isRead: false,
        link: "/qa/7",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
        sender: {
          username: "alex",
          avatar: "/avatars/alex.jpg"
        }
      },
      {
        id: 5,
        type: "follow",
        title: "New Follower",
        message: "Dr. Miller is now following you",
        isRead: true,
        link: "/profile/dr.miller",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        sender: {
          username: "dr.miller",
          avatar: "/avatars/dr-miller.jpg"
        }
      }
    ];
  };
  
  // Get notification data
  const getNotificationData = () => {
    // If API integration is complete, return real notifications
    // For now, return mock notifications for demonstration
    return isLoading ? [] : (notifications.length > 0 ? notifications : generateMockNotifications());
  };
  
  const displayNotifications = getNotificationData();
  const hasUnread = displayNotifications.some(n => !n.isRead);
  
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#FF4081]"></span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[380px] p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h4 className="text-base font-medium">{t("notifications.title")}</h4>
          {hasUnread && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={markAllAsRead}
              className="h-8 text-xs"
            >
              {t("notifications.markAllRead")}
            </Button>
          )}
        </div>
        
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full grid grid-cols-2 bg-muted/40 rounded-none border-b h-auto py-0">
            <TabsTrigger 
              value="all" 
              className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none py-2"
            >
              {t("notifications.all")}
            </TabsTrigger>
            <TabsTrigger 
              value="unread" 
              className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none py-2"
            >
              {t("notifications.unread")}
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="m-0">
            <NotificationList 
              notifications={displayNotifications} 
              onNotificationClick={handleNotificationClick} 
              isLoading={isLoading} 
            />
          </TabsContent>
          
          <TabsContent value="unread" className="m-0">
            <NotificationList 
              notifications={displayNotifications.filter(n => !n.isRead)} 
              onNotificationClick={handleNotificationClick} 
              isLoading={isLoading} 
            />
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}

interface NotificationListProps {
  notifications: Notification[];
  onNotificationClick: (notification: Notification) => void;
  isLoading: boolean;
}

function NotificationList({ notifications, onNotificationClick, isLoading }: NotificationListProps) {
  const { t } = useTranslation();
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }
  
  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Bell className="h-12 w-12 mb-4 opacity-20" />
        <p>{t("notifications.empty")}</p>
      </div>
    );
  }
  
  return (
    <ScrollArea className="max-h-[400px]">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`p-4 border-b cursor-pointer hover:bg-muted/50 transition-colors ${
            !notification.isRead ? "bg-muted/30" : ""
          }`}
          onClick={() => onNotificationClick(notification)}
        >
          <div className="flex items-start gap-3">
            {notification.sender ? (
              <Avatar className="h-8 w-8">
                <AvatarImage src={notification.sender.avatar} />
                <AvatarFallback>
                  {notification.sender.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ) : (
              <div className="h-8 w-8 flex items-center justify-center bg-muted rounded-full">
                <Bell className="h-4 w-4" />
              </div>
            )}
            
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{notification.title}</p>
                {!notification.isRead && (
                  <Circle className="h-2 w-2 fill-primary text-primary" />
                )}
              </div>
              <p className="text-sm text-muted-foreground">{notification.message}</p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
        </div>
      ))}
    </ScrollArea>
  );
}