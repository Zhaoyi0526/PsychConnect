import React from 'react';
import { useUserActivityAnalytics } from '@/hooks/use-analytics';
import { ActivityBarChart } from '@/components/analytics/ActivityBarChart';
import { ActivityTimeChart } from '@/components/analytics/ActivityTimeChart';
import { ContentTypePieChart } from '@/components/analytics/ContentTypePieChart';
import { RecentActivitiesList } from '@/components/analytics/RecentActivitiesList';
import { Loader2 } from 'lucide-react';

export default function UserActivityDashboard() {
  const { data, isLoading, error } = useUserActivityAnalytics();

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 py-16">
        <div className="rounded-md bg-destructive/10 p-4 text-destructive">
          <p>Error loading analytics data. Please try again later.</p>
          <p className="text-xs">{error instanceof Error ? error.message : 'Unknown error'}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex h-full w-full items-center justify-center py-16">
        <p className="text-muted-foreground">No analytics data available</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">User Activity Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Track your engagement and activity patterns across the platform
        </p>
      </div>
      
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <ActivityTimeChart 
          data={data.activityTrends} 
          title="Activity Trends" 
          description="Your daily activity over the past 30 days" 
        />
        
        <ActivityBarChart 
          data={data.activityCounts} 
          title="Activity by Type" 
          description="Distribution of your activities by type" 
        />
      </div>
      
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <ContentTypePieChart 
          data={data.contentTypeDistribution} 
          title="Content Engagement" 
          description="How you interact with different content types" 
        />
        
        <RecentActivitiesList 
          activities={data.recentActivities} 
          title="Recent Activities" 
          description="Your most recent platform interactions" 
        />
      </div>
    </div>
  );
}