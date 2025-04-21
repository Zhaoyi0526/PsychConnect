import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell, Check, Clock, CalendarClock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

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

export function NotificationDropdown() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeTab, setActiveTab] = useState("all");
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();

  // Fetch notifications when dropdown is opened
  useEffect(() => {
    if (open) {
      fetchNotifications();
    }
  }, [open]);

  // Filter notifications based on active tab
  const filteredNotifications = notifications.filter(notification => {
    if (activeTab === "unread") {
      return !notification.isRead;
    }
    return true;
  });

  // Format date to relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return t("notifications.just_now");
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} ${t(minutes === 1 ? "notifications.minute_ago" : "notifications.minutes_ago")}`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} ${t(hours === 1 ? "notifications.hour_ago" : "notifications.hours_ago")}`;
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} ${t(days === 1 ? "notifications.day_ago" : "notifications.days_ago")}`;
    } else {
      return date.toLocaleDateString();
    }
  };

  // Get icon based on notification type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'reply':
        return <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
          <MessageReply className="h-4 w-4 text-blue-600 dark:text-blue-300" />
        </div>;
      case 'mention':
        return <div className="h-8 w-8 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
          <AtSign className="h-4 w-4 text-purple-600 dark:text-purple-300" />
        </div>;
      case 'system':
        return <div className="h-8 w-8 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
          <Info className="h-4 w-4 text-amber-600 dark:text-amber-300" />
        </div>;
      default:
        return <div className="h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
          <Bell className="h-4 w-4 text-muted-foreground" />
        </div>;
    }
  };

  // Fetch notifications from API
  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await apiRequest("GET", "/api/notifications");
      const data = await response.json();
      
      if (Array.isArray(data)) {
        setNotifications(data);
        setUnreadCount(data.filter(notification => !notification.isRead).length);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      
      // Demo fallback data
      const demoNotifications: Notification[] = [
        {
          id: 1,
          type: "reply",
          title: "New reply to your question",
          message: "Sarah replied to your question about cognitive behavioral therapy techniques",
          isRead: false,
          link: "/qa/12",
          createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
          sender: {
            username: "sarah",
            avatar: ""
          }
        },
        {
          id: 2,
          type: "system",
          title: "Weekly journal reminder",
          message: "It's time for your weekly mood journal entry",
          isRead: false,
          link: "/journals/new",
          createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString()
        },
        {
          id: 3,
          type: "mention",
          title: "You were mentioned",
          message: "Alex mentioned you in a community discussion about mindfulness practices",
          isRead: true,
          link: "/communities/mindfulness/posts/45",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
          sender: {
            username: "alex",
            avatar: ""
          }
        }
      ];
      
      setNotifications(demoNotifications);
      setUnreadCount(demoNotifications.filter(n => !n.isRead).length);
    } finally {
      setIsLoading(false);
    }
  };

  // Mark notification as read
  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.isRead) {
      try {
        await apiRequest("POST", `/api/notifications/${notification.id}/read`);
        
        // Update local state
        setNotifications(notifications.map(n => 
          n.id === notification.id ? { ...n, isRead: true } : n
        ));
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch (error) {
        console.error("Failed to mark notification as read:", error);
        
        // Update local state anyway for a better UX
        setNotifications(notifications.map(n => 
          n.id === notification.id ? { ...n, isRead: true } : n
        ));
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    }
    
    setOpen(false);
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await apiRequest("POST", "/api/notifications/read-all");
      
      // Update local state
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
      
      // Update local state anyway for a better UX
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    }
  };

  // For the demo version, we'll define the icons here
  const MessageReply = () => (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path d="m3 21 2.5-2.5" />
      <path d="M14 11.5c0 .28-.22.5-.5.5S13 11.78 13 11.5s.22-.5.5-.5.5.22.5.5z" />
      <path d="M17 11.5c0 .28-.22.5-.5.5s-.5-.22-.5-.5.22-.5.5-.5.5.22.5.5z" />
      <path d="M10 11.5c0 .28-.22.5-.5.5s-.5-.22-.5-.5.22-.5.5-.5.5.22.5.5z" />
    </svg>
  );

  const AtSign = () => (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
    </svg>
  );

  const Info = () => (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute top-0 right-0 h-4 min-w-4 text-[10px] flex items-center justify-center px-0.5"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[380px] p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h4 className="font-semibold">{t("notifications.title")}</h4>
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 text-xs" 
              onClick={markAllAsRead}
            >
              <Check className="h-3.5 w-3.5 mr-1.5" />
              {t("notifications.mark_all_read")}
            </Button>
          )}
        </div>
        <Tabs 
          defaultValue="all" 
          value={activeTab} 
          onValueChange={setActiveTab} 
          className="w-full"
        >
          <div className="border-b">
            <TabsList className="w-full h-12 p-0 bg-transparent">
              <TabsTrigger 
                value="all" 
                className="flex-1 h-12 data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:rounded-none data-[state=active]:shadow-none"
              >
                {t("notifications.all")}
              </TabsTrigger>
              <TabsTrigger 
                value="unread" 
                className="flex-1 h-12 data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:rounded-none data-[state=active]:shadow-none"
              >
                {t("notifications.unread")}
                {unreadCount > 0 && (
                  <Badge variant="secondary" className="ml-1.5">
                    {unreadCount}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="all" className="m-0">
            <ScrollArea className="h-[350px]">
              {isLoading ? (
                <div className="flex justify-center items-center h-[150px]">
                  <div className="animate-spin h-6 w-6 border-2 border-t-transparent border-primary rounded-full" />
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Bell className="h-12 w-12 mb-3 opacity-20" />
                  <p>{t("notifications.empty")}</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredNotifications.map((notification) => (
                    <Link
                      key={notification.id}
                      to={notification.link}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div 
                        className={`flex p-4 gap-x-4 hover:bg-muted ${
                          !notification.isRead ? 'bg-muted/50' : ''
                        }`}
                      >
                        {notification.sender ? (
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={notification.sender.avatar || undefined} />
                            <AvatarFallback>
                              {notification.sender.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        ) : (
                          getNotificationIcon(notification.type)
                        )}
                        <div className="space-y-1 flex-1 min-w-0">
                          <p className={`text-sm ${!notification.isRead ? 'font-semibold' : ''}`}>
                            {notification.title}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center text-xs text-muted-foreground pt-1">
                            <Clock className="h-3 w-3 mr-1" />
                            {formatRelativeTime(notification.createdAt)}
                          </div>
                        </div>
                        {!notification.isRead && (
                          <div className="w-2 h-2 rounded-full bg-primary self-start mt-2" />
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </ScrollArea>
            <div className="p-4 border-t">
              <Button 
                variant="outline" 
                className="w-full" 
                size="sm" 
                asChild
              >
                <Link to="/notifications">
                  <CalendarClock className="h-3.5 w-3.5 mr-1.5" />
                  {t("notifications.view_all")}
                </Link>
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="unread" className="m-0">
            <ScrollArea className="h-[350px]">
              {isLoading ? (
                <div className="flex justify-center items-center h-[150px]">
                  <div className="animate-spin h-6 w-6 border-2 border-t-transparent border-primary rounded-full" />
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Check className="h-12 w-12 mb-3 opacity-20" />
                  <p>{t("notifications.no_unread")}</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredNotifications.map((notification) => (
                    <Link
                      key={notification.id}
                      to={notification.link}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div 
                        className={`flex p-4 gap-x-4 hover:bg-muted ${
                          !notification.isRead ? 'bg-muted/50' : ''
                        }`}
                      >
                        {notification.sender ? (
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={notification.sender.avatar || undefined} />
                            <AvatarFallback>
                              {notification.sender.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        ) : (
                          getNotificationIcon(notification.type)
                        )}
                        <div className="space-y-1 flex-1 min-w-0">
                          <p className={`text-sm ${!notification.isRead ? 'font-semibold' : ''}`}>
                            {notification.title}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center text-xs text-muted-foreground pt-1">
                            <Clock className="h-3 w-3 mr-1" />
                            {formatRelativeTime(notification.createdAt)}
                          </div>
                        </div>
                        {!notification.isRead && (
                          <div className="w-2 h-2 rounded-full bg-primary self-start mt-2" />
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}