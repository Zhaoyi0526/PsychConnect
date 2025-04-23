import React from 'react';
import { Button } from '@/components/ui/button';
import { ThumbsUp, MessageSquare, Bookmark, Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { notifySavedItemsChanged, notifyContentLiked, eventBus } from '@/lib/events';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

// UPDATED VERSION: Uses server data exclusively - NO hardcoded values
interface InteractionButtonsProps {
  contentType: 'resource' | 'article' | 'journal' | 'question' | 'community';
  contentId: number;
  onCommentClick?: () => void;
  size?: 'sm' | 'default';
  minimal?: boolean;
}

/**
 * Legacy component maintained for backward compatibility.
 * All data comes from server now - NO hardcoded values.
 */
export default function InteractionButtons({
  contentType,
  contentId,
  onCommentClick,
  size = 'sm',
  minimal = false,
}: InteractionButtonsProps) {
  const { toast } = useToast();
  const buttonSize = size === 'sm' ? 'sm' : 'default';
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const textClass = size === 'sm' ? 'text-xs' : 'text-sm';
  
  // Track state
  const [likeCount, setLikeCount] = useState(0);
  const [commentCount, setCommentCount] = useState(0); 
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Get content metadata from server
  const { data: contentData } = useQuery({
    queryKey: [`/api/${contentType}s/${contentId}`],
    staleTime: 300000, // 5 minutes
  });
  
  // Get interaction data from server
  const { data: interactionData } = useQuery({
    queryKey: [`/api/user/interactions/${contentType}/${contentId}`],
    staleTime: 0, // Always fetch fresh data
  });
  
  // When content or interaction data changes, update our state
  useEffect(() => {
    if (contentData) {
      setLikeCount(contentData.likes || 0);
      setCommentCount(contentData.commentsCount || 0);
    }
    
    if (interactionData) {
      setIsLiked(interactionData.isLiked || false);
      setIsSaved(interactionData.isSaved || false);
    }
  }, [contentData, interactionData]);
  
  // Handle like action
  const handleLike = async () => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    try {
      const response = await apiRequest('POST', '/api/like', {
        contentType,
        contentId,
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Use the server response to update our state
        setLikeCount(data.likes);
        setIsLiked(data.isLiked);
        
        // Notify other components about the like change using the event system
        notifyContentLiked(contentType, contentId, data.isLiked, data.likes, true);
      }
    } catch (error) {
      console.error('Error liking content:', error);
      toast({
        title: 'Error',
        description: 'Could not process your like action.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Handle save action
  const handleSave = async () => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    try {
      const response = await apiRequest('POST', '/api/save', {
        contentType,
        contentId,
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Use the server response
        setIsSaved(data.isSaved);
        notifySavedItemsChanged();
      }
    } catch (error) {
      console.error('Error saving content:', error);
      toast({
        title: 'Error',
        description: 'Could not save this content.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Handle share action
  const handleShare = async () => {
    try {
      const shareUrl = `${window.location.origin}/${contentType}s/${contentId}`;
      await navigator.clipboard.writeText(shareUrl);
      
      toast({
        title: 'Shared!',
        description: 'Link copied to clipboard',
      });
    } catch (error) {
      console.error('Error sharing content:', error);
      toast({
        title: 'Error',
        description: 'Could not share this content',
        variant: 'destructive',
      });
    }
  };
  
  // Define class names based on state
  const likeButtonClassName = `px-2 ${isLiked ? 'text-green-500 hover:text-green-600 bg-green-50 dark:bg-green-950/30' : ''}`;
  const saveButtonClassName = `px-2 ${isSaved ? 'text-yellow-500 hover:text-yellow-600 bg-yellow-50 dark:bg-yellow-950/30' : ''}`;
  
  // Render minimal version or full version
  if (minimal) {
    return (
      <div className="flex items-center gap-3">
        <Button variant="ghost" size={buttonSize} onClick={handleLike} className={likeButtonClassName} disabled={isProcessing}>
          <ThumbsUp className={iconSize} fill={isLiked ? "currentColor" : "none"} />
        </Button>
        <Button variant="ghost" size={buttonSize} onClick={onCommentClick} className="px-2">
          <MessageSquare className={iconSize} />
        </Button>
        <Button variant="ghost" size={buttonSize} onClick={handleSave} className={saveButtonClassName} disabled={isProcessing}>
          <Bookmark className={iconSize} fill={isSaved ? "currentColor" : "none"} />
        </Button>
        <Button variant="ghost" size={buttonSize} onClick={handleShare} className="px-2">
          <Share2 className={iconSize} />
        </Button>
      </div>
    );
  }
  
  return (
    <div className="flex items-center gap-3">
      <Button variant="ghost" size={buttonSize} onClick={handleLike} className={`flex items-center gap-1 ${likeButtonClassName}`} disabled={isProcessing}>
        <ThumbsUp className={iconSize} fill={isLiked ? "currentColor" : "none"} />
        <span className={textClass}>{likeCount}</span>
      </Button>
      <Button variant="ghost" size={buttonSize} onClick={onCommentClick} className="flex items-center gap-1 px-2">
        <MessageSquare className={iconSize} />
        <span className={textClass}>{commentCount}</span>
      </Button>
      <Button variant="ghost" size={buttonSize} onClick={handleSave} className={`flex items-center gap-1 ${saveButtonClassName}`} disabled={isProcessing}>
        <Bookmark className={iconSize} fill={isSaved ? "currentColor" : "none"} />
        <span className={textClass}>Save</span>
      </Button>
      <Button variant="ghost" size={buttonSize} onClick={handleShare} className="flex items-center gap-1 px-2">
        <Share2 className={iconSize} />
        <span className={textClass}>Share</span>
      </Button>
    </div>
  );
}