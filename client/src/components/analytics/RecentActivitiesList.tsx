import React from 'react';
import { formatDistance } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { UserActivity, formatActivity, activityTypeLabels } from '@/hooks/use-analytics';

interface RecentActivitiesListProps {
  activities: UserActivity[];
  title: string;
  description?: string;
}

export function RecentActivitiesList({ activities, title, description }: RecentActivitiesListProps) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </CardHeader>
      <CardContent className="pb-4">
        <ScrollArea className="h-64 w-full pr-4">
          {activities.length === 0 && (
            <p className="text-center text-muted-foreground py-8">No recent activities to display</p>
          )}
          <ul className="space-y-3">
            {activities.map((activity) => (
              <li 
                key={activity.id} 
                className="flex items-start justify-between gap-2 rounded-md border p-3"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="capitalize">
                      {activityTypeLabels[activity.activityType] || activity.activityType}
                    </Badge>
                    {activity.targetType && (
                      <span className="text-sm font-medium">
                        {activity.targetType}
                        {activity.targetId && ` #${activity.targetId}`}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatActivity(activity)}
                  </p>
                  {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      <pre className="max-w-full overflow-x-auto rounded bg-muted p-1">
                        {JSON.stringify(activity.metadata, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
                <time className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatDistance(new Date(activity.createdAt), new Date(), { addSuffix: true })}
                </time>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}