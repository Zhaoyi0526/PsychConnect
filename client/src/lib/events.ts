// Simple event system for synchronizing data across components

type EventType = 'saved-items-changed' | 'content-liked' | 'content-interaction-changed';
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
export function notifyContentLiked(contentType: string, contentId: number, isLiked: boolean, likeCount: number) {
  eventBus.publish('content-liked', { contentType, contentId, isLiked, likeCount });
}

// Helper function to notify about any content interaction changes
export function notifyContentInteractionChanged(contentType: string, contentId: number, data: any) {
  eventBus.publish('content-interaction-changed', { contentType, contentId, ...data });
}