import React, { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, MessageSquare, Bookmark, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { notifySavedItemsChanged, notifyContentLiked, notifyContentDisliked, eventBus } from '@/lib/events';
import { useActivityTracker } from '@/lib/activity-tracker';

interface DirectInteractionButtonsProps {
  contentType: 'article' | 'journal' | 'question' | 'resource' | 'community' | 'answer';
  contentId: number;
  likes: number;
  dislikes?: number;
  commentsCount: number;
  onLikeSuccess: (newLikes: number, isLiked: boolean) => void; // Pass state back to parent
  onDislikeSuccess?: (newDislikes: number, isDisliked: boolean) => void; // Pass state back to parent
  onCommentClick?: () => void;
  onSaveSuccess: (isSaved: boolean) => void; // Pass state back to parent
  size?: 'sm' | 'default';
  minimal?: boolean;
  isLiked: boolean;
  isDisliked?: boolean;
  isSaved: boolean;
  showDislike?: boolean; // If true, show dislike button
}

/**
 * A version of InteractionButtons that uses direct state management with parent component
 */
export function DirectInteractionButtons({
  contentType,
  contentId,
  likes,
  dislikes = 0,
  commentsCount,
  onLikeSuccess,
  onDislikeSuccess,
  onCommentClick,
  onSaveSuccess,
  size = 'default',
  minimal = false,
  isLiked,
  isDisliked = false,
  isSaved,
  showDislike = false
}: DirectInteractionButtonsProps) {
  const { toast } = useToast();
  const { trackInteraction } = useActivityTracker();
  const buttonSize = size === 'sm' ? 'sm' : 'default';
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const textClass = size === 'sm' ? 'text-xs' : 'text-sm';
  
  // Internal state to track current values for optimistic updates
  const [internalLikes, setInternalLikes] = useState(likes);
  const [internalIsLiked, setInternalIsLiked] = useState(isLiked);
  const [internalDislikes, setInternalDislikes] = useState(dislikes);
  const [internalIsDisliked, setInternalIsDisliked] = useState(isDisliked);
  const [internalIsSaved, setInternalIsSaved] = useState(isSaved);
  
  // Update internal state when props change (from parent)
  useEffect(() => {
    setInternalLikes(likes);
    setInternalIsLiked(isLiked);
    setInternalDislikes(dislikes);
    setInternalIsDisliked(isDisliked);
    setInternalIsSaved(isSaved);
  }, [likes, isLiked, dislikes, isDisliked, isSaved]);
  
  // Processing states
  const [isProcessingLike, setIsProcessingLike] = useState(false);
  const [isProcessingDislike, setIsProcessingDislike] = useState(false);
  const [isProcessingSave, setIsProcessingSave] = useState(false);
  
  const handleLike = async () => {
    if (isProcessingLike) return; // Prevent double clicks
    
    try {
      setIsProcessingLike(true);
      
      // Calculate new values for optimistic update
      const optimisticIsLiked = !internalIsLiked;
      const optimisticLikes = internalLikes + (optimisticIsLiked ? 1 : -1);
      
      // If this like is replacing a dislike, update dislike state as well
      let optimisticIsDisliked = internalIsDisliked;
      let optimisticDislikes = internalDislikes;
      
      if (optimisticIsLiked && internalIsDisliked) {
        // If we're liking something that was disliked, remove the dislike
        optimisticIsDisliked = false;
        optimisticDislikes = Math.max(0, internalDislikes - 1);
      }
      
      // Log the exact calculation for debugging
      console.log('Like calculation:', {
        currentLikes: internalLikes,
        currentIsLiked: internalIsLiked,
        optimisticIsLiked,
        adding: optimisticIsLiked ? 1 : -1,
        optimisticLikes,
        currentDislikes: internalDislikes,
        currentIsDisliked: internalIsDisliked,
        optimisticIsDisliked,
        optimisticDislikes
      });
      
      // Update UI immediately for optimistic update
      setInternalLikes(optimisticLikes);
      setInternalIsLiked(optimisticIsLiked);
      
      // Also update dislike state if needed
      if (internalIsDisliked !== optimisticIsDisliked) {
        setInternalDislikes(optimisticDislikes);
        setInternalIsDisliked(optimisticIsDisliked);
        if (onDislikeSuccess) {
          onDislikeSuccess(optimisticDislikes, optimisticIsDisliked);
        }
      }
      
      // Notify parent component
      onLikeSuccess(optimisticLikes, optimisticIsLiked);
      
      // Don't emit optimistic events since they can cause inconsistencies
      // We'll wait for the server response to emit the real event
      
      // Then make the API request
      const response = await apiRequest('POST', '/api/like', {
        contentType,
        contentId
      });
      
      const responseData = await response.json();
      console.log('Like response data:', responseData);
      
      if (responseData.success) {
        // Update with server values
        setInternalLikes(responseData.likes);
        setInternalIsLiked(responseData.isLiked);
        
        // Track the like interaction
        if (responseData.isLiked) {
          trackInteraction('like', contentType, contentId, {
            likes: responseData.likes
          });
        } else {
          trackInteraction('unlike', contentType, contentId, {
            likes: responseData.likes
          });
        }
        
        // Update parent component
        onLikeSuccess(responseData.likes, responseData.isLiked);
        
        // Broadcast the server-confirmed change to all listening components
        notifyContentLiked(contentType, contentId, responseData.isLiked, responseData.likes, true); // true = from server
        
        // Refresh other components showing this data
        await Promise.all([
          queryClient.fetchQuery({ 
            queryKey: [`/api/${contentType}s/${contentId}`]
          }),
          queryClient.fetchQuery({ 
            queryKey: [`/api/${contentType}s`]
          })
        ]);
      }
    } catch (error) {
      console.error('Error liking content:', error);
      
      // Revert to original values on error
      setInternalLikes(likes);
      setInternalIsLiked(isLiked);
      setInternalDislikes(dislikes);
      setInternalIsDisliked(isDisliked);
      
      onLikeSuccess(likes, isLiked);
      if (onDislikeSuccess) {
        onDislikeSuccess(dislikes, isDisliked);
      }
      
      // Broadcast that we're reverting the optimistic update due to error
      notifyContentLiked(contentType, contentId, isLiked, likes);
      
      toast({
        title: "Error",
        description: "Could not process this action. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessingLike(false);
    }
  };
  
  const handleDislike = async () => {
    if (isProcessingDislike) return; // Prevent double clicks
    
    try {
      setIsProcessingDislike(true);
      
      // Calculate new values for optimistic update
      const optimisticIsDisliked = !internalIsDisliked;
      const optimisticDislikes = internalDislikes + (optimisticIsDisliked ? 1 : -1);
      
      // If this dislike is replacing a like, update like state as well
      let optimisticIsLiked = internalIsLiked;
      let optimisticLikes = internalLikes;
      
      if (optimisticIsDisliked && internalIsLiked) {
        // If we're disliking something that was liked, remove the like
        optimisticIsLiked = false;
        optimisticLikes = Math.max(0, internalLikes - 1);
      }
      
      // Log the exact calculation for debugging
      console.log('Dislike calculation:', {
        currentDislikes: internalDislikes,
        currentIsDisliked: internalIsDisliked,
        optimisticIsDisliked,
        adding: optimisticIsDisliked ? 1 : -1,
        optimisticDislikes,
        currentLikes: internalLikes,
        currentIsLiked: internalIsLiked,
        optimisticIsLiked,
        optimisticLikes
      });
      
      // Update UI immediately for optimistic update
      setInternalDislikes(optimisticDislikes);
      setInternalIsDisliked(optimisticIsDisliked);
      
      // Also update like state if needed
      if (internalIsLiked !== optimisticIsLiked) {
        setInternalLikes(optimisticLikes);
        setInternalIsLiked(optimisticIsLiked);
        onLikeSuccess(optimisticLikes, optimisticIsLiked);
      }
      
      // Notify parent component about dislike
      if (onDislikeSuccess) {
        onDislikeSuccess(optimisticDislikes, optimisticIsDisliked);
      }
      
      // Don't emit optimistic events since they can cause inconsistencies
      // We'll wait for the server response to emit the real event
      
      // Then make the API request
      const response = await apiRequest('POST', '/api/dislike', {
        contentType,
        contentId
      });
      
      const responseData = await response.json();
      console.log('Dislike response data:', responseData);
      
      if (responseData.success) {
        // Update with server values
        setInternalDislikes(responseData.dislikes);
        setInternalIsDisliked(responseData.isDisliked);
        
        // Track the dislike interaction
        if (responseData.isDisliked) {
          trackInteraction('dislike', contentType, contentId, {
            dislikes: responseData.dislikes
          });
        } else {
          trackInteraction('undislike', contentType, contentId, {
            dislikes: responseData.dislikes
          });
        }
        
        // Update parent component
        if (onDislikeSuccess) {
          onDislikeSuccess(responseData.dislikes, responseData.isDisliked);
        }
        
        // Broadcast the server-confirmed change to all listening components
        notifyContentDisliked(contentType, contentId, responseData.isDisliked, responseData.dislikes, true); // true = from server
        
        // Refresh other components showing this data
        await Promise.all([
          queryClient.fetchQuery({ 
            queryKey: [`/api/${contentType}s/${contentId}`]
          }),
          queryClient.fetchQuery({ 
            queryKey: [`/api/${contentType}s`]
          })
        ]);
      }
    } catch (error) {
      console.error('Error disliking content:', error);
      
      // Revert to original values on error
      setInternalDislikes(dislikes);
      setInternalIsDisliked(isDisliked);
      setInternalLikes(likes);
      setInternalIsLiked(isLiked);
      
      if (onDislikeSuccess) {
        onDislikeSuccess(dislikes, isDisliked);
      }
      onLikeSuccess(likes, isLiked);
      
      // Broadcast that we're reverting the optimistic update due to error
      notifyContentDisliked(contentType, contentId, isDisliked, dislikes);
      
      toast({
        title: "Error",
        description: "Could not process this action. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessingDislike(false);
    }
  };
  
  const handleSave = async () => {
    if (isProcessingSave) return; // Prevent double clicks
    
    try {
      setIsProcessingSave(true);
      
      // Calculate the new saved state for optimistic update
      const optimisticIsSaved = !internalIsSaved;
      
      // Log the exact calculation for debugging
      console.log('Save calculation:', {
        currentIsSaved: internalIsSaved,
        optimisticIsSaved
      });
      
      // Update UI immediately for optimistic update
      setInternalIsSaved(optimisticIsSaved);
      
      // Notify parent component
      onSaveSuccess(optimisticIsSaved);
      
      // Notify other components about saved items changes (optimistic)
      notifySavedItemsChanged();
      
      // Then make the API request
      const response = await apiRequest('POST', '/api/save', {
        contentType,
        contentId
      });
      
      const responseData = await response.json();
      console.log('Save response data:', responseData);
      
      if (responseData.success) {
        // Update with server values if they differ from our optimistic update
        if (responseData.isSaved !== optimisticIsSaved) {
          setInternalIsSaved(responseData.isSaved);
          onSaveSuccess(responseData.isSaved);
        }
        
        // Track the save interaction
        if (responseData.isSaved) {
          trackInteraction('save', contentType, contentId);
        } else {
          trackInteraction('unsave', contentType, contentId);
        }
        
        // Notify other components about saved items changes
        notifySavedItemsChanged();
        
        // Refresh other components showing this data
        await Promise.all([
          queryClient.fetchQuery({ 
            queryKey: [`/api/${contentType}s/${contentId}`]
          }),
          queryClient.fetchQuery({ 
            queryKey: [`/api/${contentType}s`]
          })
        ]);
      }
    } catch (error) {
      console.error('Error saving content:', error);
      
      // Revert to original values on error
      setInternalIsSaved(isSaved);
      onSaveSuccess(isSaved);
      
      toast({
        title: "Error",
        description: "Could not save this content. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessingSave(false);
    }
  };
  
  const handleShare = async () => {
    try {
      const response = await apiRequest('POST', '/api/share', {
        contentType,
        contentId
      });
      
      // In a real app, we might have sharing functionality
      // For now, let's just copy the URL to clipboard
      const shareUrl = `${window.location.origin}/${contentType}s/${contentId}`;
      await navigator.clipboard.writeText(shareUrl);
      
      // Track share activity
      trackInteraction('share', contentType, contentId, {
        shareMethod: 'clipboard'
      });
      
      toast({
        title: "Shared!",
        description: "Link copied to clipboard",
      });
    } catch (error) {
      console.error('Error sharing content:', error);
      toast({
        title: "Error",
        description: "Could not share this content",
        variant: "destructive"
      });
    }
  };
  
  // Define class names based on internal state for immediate visual feedback
  const likeButtonClassName = `px-2 ${internalIsLiked ? 'text-green-500 hover:text-green-600 bg-green-50 dark:bg-green-950/30' : ''}`;
  const dislikeButtonClassName = `px-2 ${internalIsDisliked ? 'text-red-500 hover:text-red-600 bg-red-50 dark:bg-red-950/30' : ''}`;
  const saveButtonClassName = `px-2 ${internalIsSaved ? 'text-yellow-500 hover:text-yellow-600 bg-yellow-50 dark:bg-yellow-950/30' : ''}`;
  
  if (minimal) {
    // Show only icons without text for minimal mode
    return (
      <div className="flex items-center gap-3">
        <Button 
          variant="ghost" 
          size={buttonSize} 
          onClick={handleLike} 
          className={likeButtonClassName}
          disabled={isProcessingLike}
        >
          <ThumbsUp className={iconSize} fill={internalIsLiked ? "currentColor" : "none"} />
        </Button>
        {showDislike && (
          <Button 
            variant="ghost" 
            size={buttonSize} 
            onClick={handleDislike} 
            className={dislikeButtonClassName}
            disabled={isProcessingDislike}
          >
            <ThumbsDown className={iconSize} fill={internalIsDisliked ? "currentColor" : "none"} />
          </Button>
        )}
        <Button variant="ghost" size={buttonSize} onClick={onCommentClick} className="px-2">
          <MessageSquare className={iconSize} />
        </Button>
        <Button 
          variant="ghost" 
          size={buttonSize} 
          onClick={handleSave} 
          className={saveButtonClassName}
          disabled={isProcessingSave}
        >
          <Bookmark className={iconSize} fill={internalIsSaved ? "currentColor" : "none"} />
        </Button>
        <Button variant="ghost" size={buttonSize} onClick={handleShare} className="px-2">
          <Share2 className={iconSize} />
        </Button>
      </div>
    );
  }
  
  return (
    <div className="flex items-center gap-3">
      <Button 
        variant="ghost" 
        size={buttonSize} 
        onClick={handleLike} 
        className={`flex items-center gap-1 ${likeButtonClassName}`}
        disabled={isProcessingLike}
      >
        <ThumbsUp className={iconSize} fill={internalIsLiked ? "currentColor" : "none"} />
        <span className={textClass}>{internalLikes}</span>
      </Button>
      {showDislike && (
        <Button 
          variant="ghost" 
          size={buttonSize} 
          onClick={handleDislike} 
          className={`flex items-center gap-1 ${dislikeButtonClassName}`}
          disabled={isProcessingDislike}
        >
          <ThumbsDown className={iconSize} fill={internalIsDisliked ? "currentColor" : "none"} />
          <span className={textClass}>{internalDislikes}</span>
        </Button>
      )}
      <Button 
        variant="ghost" 
        size={buttonSize} 
        onClick={onCommentClick} 
        className="flex items-center gap-1 px-2"
      >
        <MessageSquare className={iconSize} />
        <span className={textClass}>{commentsCount}</span>
      </Button>
      <Button 
        variant="ghost" 
        size={buttonSize} 
        onClick={handleSave} 
        className={`flex items-center gap-1 ${saveButtonClassName}`}
        disabled={isProcessingSave}
      >
        <Bookmark className={iconSize} fill={internalIsSaved ? "currentColor" : "none"} />
        <span className={textClass}>Save</span>
      </Button>
      <Button 
        variant="ghost" 
        size={buttonSize} 
        onClick={handleShare} 
        className="flex items-center gap-1 px-2"
      >
        <Share2 className={iconSize} />
        <span className={textClass}>Share</span>
      </Button>
    </div>
  );
}