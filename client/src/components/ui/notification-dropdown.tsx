import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { formatDistanceToNow } from "date-fns";
import { Bell, CheckCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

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
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // When dropdown opens, load notifications
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, filter]);

  // Fetch notifications
  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await apiRequest(
        "GET", 
        `/api/user/notifications?filter=${filter}`
      );
      const data = await response.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await apiRequest("POST", "/api/user/notifications/mark-all-read");
      toast({
        title: t("notification.allMarkedAsRead"),
        description: t("notification.allNotificationsRead"),
      });
      setUnreadCount(0);
      // Update the read status in the current list
      setNotifications(
        notifications.map(notif => ({ ...notif, isRead: true }))
      );
    } catch (error) {
      console.error("Failed to mark all as read:", error);
      toast({
        title: t("notification.error"),
        description: t("notification.markReadError"),
        variant: "destructive",
      });
    }
  };

  // Mark single notification as read
  const markAsRead = async (id: number) => {
    try {
      await apiRequest("POST", `/api/user/notifications/${id}/mark-read`);
      // Update local state
      setNotifications(
        notifications.map(notif => 
          notif.id === id ? { ...notif, isRead: true } : notif
        )
      );
      if (unreadCount > 0) {
        setUnreadCount(unreadCount - 1);
      }
    } catch (error) {
      console.error(`Failed to mark notification ${id} as read:`, error);
    }
  };

  // Handle notification click - mark as read and navigate
  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    setIsOpen(false);
  };

  // Get color based on notification type
  const getNotificationColor = (type: string): string => {
    switch (type) {
      case "comment":
        return "text-blue-500";
      case "like":
        return "text-rose-500";
      case "mention":
        return "text-amber-500";
      case "system":
        return "text-emerald-500";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-medium">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[380px]">
        <div className="flex items-center justify-between px-4 py-2">
          <DropdownMenuLabel className="font-semibold">
            {t("notification.notifications")}
          </DropdownMenuLabel>
          {unreadCount > 0 && (
            <Button 
              onClick={markAllAsRead} 
              variant="ghost" 
              size="sm" 
              className="h-8 text-xs"
            >
              <CheckCircle className="mr-1 h-3 w-3" />
              {t("notification.markAllRead")}
            </Button>
          )}
        </div>
        
        <DropdownMenuSeparator />
        
        <Tabs defaultValue="all" value={filter} onValueChange={(v) => setFilter(v as "all" | "unread")}>
          <TabsList className="w-full">
            <TabsTrigger value="all" className="flex-1">{t("notification.all")}</TabsTrigger>
            <TabsTrigger value="unread" className="flex-1">{t("notification.unread")}</TabsTrigger>
          </TabsList>
        </Tabs>
        
        <ScrollArea className="h-[300px]">
          <DropdownMenuGroup>
            {isLoading ? (
              <div className="space-y-2 p-2">
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="flex gap-2 p-2">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-1 flex-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <Clock className="mx-auto h-10 w-10 mb-2 opacity-50" />
                <p>{t("notification.empty")}</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <Link
                  key={notification.id}
                  to={notification.link}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <DropdownMenuItem className="flex flex-col items-start p-3 cursor-pointer">
                    <div className="flex w-full">
                      <div className={`font-medium ${notification.isRead ? "" : "font-semibold"}`}>
                        <span className={getNotificationColor(notification.type)}>
                          {notification.title}
                        </span>
                      </div>
                      <div className="ml-auto text-xs text-muted-foreground shrink-0">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </div>
                    </div>
                    <div className={`text-sm ${notification.isRead ? "text-muted-foreground" : "text-foreground"}`}>
                      {notification.message}
                    </div>
                    {!notification.isRead && (
                      <div className="absolute right-3 top-3 h-2 w-2 rounded-full bg-primary"></div>
                    )}
                  </DropdownMenuItem>
                </Link>
              ))
            )}
          </DropdownMenuGroup>
        </ScrollArea>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem asChild className="justify-center focus:bg-transparent">
          <Link to="/notifications" className="w-full text-center py-2 text-primary hover:text-primary">
            {t("notification.viewAll")}
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}