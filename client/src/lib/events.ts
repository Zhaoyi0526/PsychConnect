// Simple event system for synchronizing data across components

type EventType = 'saved-items-changed' | 'content-liked' | 'content-disliked' | 'content-interaction-changed';
type EventCallback = (data: any) => void;

interface EventListener {
  type: EventType;
  callback: EventCallback;
}

class EventBus {
  private listeners: EventListener[] = [];

  public subscribe(type: EventType, callback: EventCallback): () => void {
    const listener: EventListener = { type, callback };
    this.listeners.push(listener);

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  public publish(type: EventType, data?: any): void {
    this.listeners
      .filter(listener => listener.type === type)
      .forEach(listener => {
        try {
          listener.callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${type}:`, error);
        }
      });
  }
}

export const eventBus = new EventBus();

// Helper function to publish saved items changes
export function notifySavedItemsChanged() {
  eventBus.publish('saved-items-changed');
}

// Helper function to notify when content is liked/unliked
export function notifyContentLiked(contentType: string, contentId: number, isLiked: boolean, likeCount: number, fromServer = false) {
  eventBus.publish('content-liked', { contentType, contentId, isLiked, likeCount, fromServer });
}

// Helper function to notify when content is disliked/undisliked
export function notifyContentDisliked(contentType: string, contentId: number, isDisliked: boolean, dislikeCount: number, fromServer = false) {
  eventBus.publish('content-disliked', { contentType, contentId, isDisliked, dislikeCount, fromServer });
}

// Helper function to notify about any content interaction changes
export function notifyContentInteractionChanged(contentType: string, contentId: number, data: any) {
  eventBus.publish('content-interaction-changed', { contentType, contentId, ...data });
}

// Maintain a cache of the latest content like and dislike states to ensure consistency
const contentLikeStates = new Map<string, {isLiked: boolean, likeCount: number, lastUpdated: number, fromServer: boolean}>();
const contentDislikeStates = new Map<string, {isDisliked: boolean, dislikeCount: number, lastUpdated: number, fromServer: boolean}>();

// Update the cache when a like notification occurs
eventBus.subscribe('content-liked', (data) => {
  const key = `${data.contentType}/${data.contentId}`;
  const now = Date.now();
  const fromServer = !!data.fromServer; // Mark if this data comes directly from server
  
  // Only allow server-provided updates to overwrite existing server-provided updates
  const current = contentLikeStates.get(key);
  if (current && current.fromServer && !fromServer) {
    console.log(`[EventBus] Rejecting client-side update for ${key} - server value takes precedence`);
    return;
  }
  
  console.log(`[EventBus] Updating like cache for ${key}:`, {
    isLiked: data.isLiked,
    likeCount: data.likeCount,
    timestamp: now,
    source: fromServer ? 'server' : 'client'
  });
  
  // Ensure like count is never negative
  const likeCount = Math.max(0, data.likeCount);
  
  contentLikeStates.set(key, {
    isLiked: data.isLiked,
    likeCount: likeCount,
    lastUpdated: now,
    fromServer: fromServer
  });
});

// Update the cache when a dislike notification occurs
eventBus.subscribe('content-disliked', (data) => {
  const key = `${data.contentType}/${data.contentId}`;
  const now = Date.now();
  const fromServer = !!data.fromServer; // Mark if this data comes directly from server
  
  // Only allow server-provided updates to overwrite existing server-provided updates
  const current = contentDislikeStates.get(key);
  if (current && current.fromServer && !fromServer) {
    console.log(`[EventBus] Rejecting client-side dislike update for ${key} - server value takes precedence`);
    return;
  }
  
  console.log(`[EventBus] Updating dislike cache for ${key}:`, {
    isDisliked: data.isDisliked,
    dislikeCount: data.dislikeCount,
    timestamp: now,
    source: fromServer ? 'server' : 'client'
  });
  
  // Ensure dislike count is never negative
  const dislikeCount = Math.max(0, data.dislikeCount);
  
  contentDislikeStates.set(key, {
    isDisliked: data.isDisliked,
    dislikeCount: dislikeCount,
    lastUpdated: now,
    fromServer: fromServer
  });
});

// Get the current like state for a content item
export function getCurrentLikeState(contentType: string, contentId: number) {
  const key = `${contentType}/${contentId}`;
  return contentLikeStates.get(key);
}

// Get the current dislike state for a content item
export function getCurrentDislikeState(contentType: string, contentId: number) {
  const key = `${contentType}/${contentId}`;
  return contentDislikeStates.get(key);
}

// Debug function to log the like states cache - useful for debugging sync issues
export function logLikeStatesCache() {
  console.log('Current like states cache:');
  contentLikeStates.forEach((value, key) => {
    console.log(`- ${key}:`, value);
  });
}

// Debug function to log the dislike states cache - useful for debugging sync issues
export function logDislikeStatesCache() {
  console.log('Current dislike states cache:');
  contentDislikeStates.forEach((value, key) => {
    console.log(`- ${key}:`, value);
  });
}