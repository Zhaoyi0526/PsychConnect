import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

export interface UserActivity {
  id: number;
  userId: number;
  activityType: string;
  targetType?: string;
  targetId?: number;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface ActivityCount {
  activityType: string;
  count: number;
}

export interface ActivityTrend {
  date: string;
  count: number;
}

export interface ContentTypeDistribution {
  targetType: string;
  count: number;
}

export interface UserActivityAnalytics {
  activityCounts: ActivityCount[];
  activityTrends: ActivityTrend[];
  contentTypeDistribution: ContentTypeDistribution[];
  recentActivities: UserActivity[];
}

export function useUserActivityAnalytics() {
  return useQuery<UserActivityAnalytics>({
    queryKey: ['/api/analytics/user-activity'],
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useRecordActivity() {
  return useMutation({
    mutationFn: async (data: {
      activityType: string;
      targetType?: string;
      targetId?: number;
      metadata?: Record<string, any>;
    }) => {
      const res = await fetch('/api/analytics/record-activity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        credentials: 'include',
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to record activity');
      }
      
      return res.json();
    },
    onSuccess: () => {
      // Invalidate the analytics query to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/analytics/user-activity'] });
    },
  });
}

export const activityTypeLabels: Record<string, string> = {
  login: 'Login',
  view: 'View Content',
  create: 'Create Content',
  comment: 'Comment',
  like: 'Like',
  save: 'Save',
  share: 'Share',
  test_taken: 'Test Taken',
};

export const targetTypeLabels: Record<string, string> = {
  article: 'Article',
  journal: 'Journal',
  question: 'Question',
  resource: 'Resource',
  community: 'Community',
  test: 'Psychological Test',
};

// Function to format activity for display
export function formatActivity(activity: UserActivity): string {
  const activityLabel = activityTypeLabels[activity.activityType] || activity.activityType;
  const targetLabel = activity.targetType 
    ? `${targetTypeLabels[activity.targetType] || activity.targetType}${activity.targetId ? ` #${activity.targetId}` : ''}`
    : '';
  
  return targetLabel ? `${activityLabel} - ${targetLabel}` : activityLabel;
}