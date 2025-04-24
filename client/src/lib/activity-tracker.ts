import { useRecordActivity } from '@/hooks/use-analytics';

type ActivityOptions = {
  activityType: string;
  targetType?: string;
  targetId?: number;
  metadata?: Record<string, any>;
};

/**
 * Hook to track user activities
 * @returns Functions to track different types of user activities
 */
export function useActivityTracker() {
  const recordActivity = useRecordActivity();
  
  /**
   * Track a user activity
   * @param options Activity options
   */
  const trackActivity = async (options: ActivityOptions) => {
    try {
      // Only attempt to record activity if we're not already in a failed state
      if (!recordActivity.isError) {
        await recordActivity.mutateAsync(options);
      }
    } catch (error) {
      console.error('Failed to record activity:', error);
      // Silently fail - don't disrupt user experience for analytics
    }
  };
  
  /**
   * Track a page view
   * @param pageName Page name or identifier
   * @param pageType Type of page (e.g., 'article', 'journal', 'test')
   * @param id Optional ID of the viewed content
   */
  const trackPageView = (pageName: string, pageType?: string, id?: number) => {
    trackActivity({
      activityType: 'view',
      targetType: pageType,
      targetId: id,
      metadata: { pageName }
    });
  };
  
  /**
   * Track a user interaction
   * @param interactionType Type of interaction (e.g., 'like', 'save', 'comment')
   * @param contentType Type of content (e.g., 'article', 'journal', 'test')
   * @param contentId ID of the content
   * @param additionalData Optional additional data about the interaction
   */
  const trackInteraction = (
    interactionType: string,
    contentType: string,
    contentId: number,
    additionalData?: Record<string, any>
  ) => {
    trackActivity({
      activityType: interactionType,
      targetType: contentType,
      targetId: contentId,
      metadata: additionalData
    });
  };
  
  /**
   * Track a creation event
   * @param contentType Type of content created
   * @param contentId ID of the created content
   * @param additionalData Optional additional data about the creation
   */
  const trackCreation = (
    contentType: string,
    contentId: number,
    additionalData?: Record<string, any>
  ) => {
    trackActivity({
      activityType: 'create',
      targetType: contentType,
      targetId: contentId,
      metadata: additionalData
    });
  };
  
  /**
   * Track a search event
   * @param query Search query
   * @param contentType Type of content searched (optional)
   * @param results Number of results found
   */
  const trackSearch = (
    query: string,
    contentType?: string,
    results?: number
  ) => {
    trackActivity({
      activityType: 'search',
      targetType: contentType,
      metadata: { query, resultsCount: results }
    });
  };
  
  /**
   * Track a test completion
   * @param testId ID of the completed test
   * @param testName Name of the test
   * @param score Test score or result
   */
  const trackTestCompleted = (
    testId: number,
    testName: string,
    score?: any
  ) => {
    trackActivity({
      activityType: 'test_taken',
      targetType: 'test',
      targetId: testId,
      metadata: { 
        testName,
        score: typeof score === 'object' ? JSON.stringify(score) : score 
      }
    });
  };
  
  return {
    trackActivity,
    trackPageView,
    trackInteraction,
    trackCreation,
    trackSearch,
    trackTestCompleted,
  };
}