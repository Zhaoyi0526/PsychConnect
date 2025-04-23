import React, { useState, useEffect } from 'react';
import { ThumbsUp, MessageSquare, Bookmark, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { notifySavedItemsChanged, notifyContentLiked, eventBus } from '@/lib/events';

interface DirectInteractionButtonsProps {
  contentType: 'article' | 'journal' | 'question' | 'resource' | 'community';
  contentId: number;
  likes: number;
  commentsCount: number;
  onLikeSuccess: (newLikes: number, isLiked: boolean) => void; // Pass state back to parent
  onCommentClick?: () => void;
  onSaveSuccess: (isSaved: boolean) => void; // Pass state back to parent
  size?: 'sm' | 'default';
  minimal?: boolean;
  isLiked: boolean;
  isSaved: boolean;
}

/**
 * A version of InteractionButtons that uses direct state management with parent component
 */
export function DirectInteractionButtons({
  contentType,
  contentId,
  likes,
  commentsCount,
  onLikeSuccess,
  onCommentClick,
  onSaveSuccess,
  size = 'default',
  minimal = false,
  isLiked,
  isSaved
}: DirectInteractionButtonsProps) {
  const { toast } = useToast();
  const buttonSize = size === 'sm' ? 'sm' : 'default';
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const textClass = size === 'sm' ? 'text-xs' : 'text-sm';
  
  // Internal state to track current values for optimistic updates
  const [internalLikes, setInternalLikes] = useState(likes);
  const [internalIsLiked, setInternalIsLiked] = useState(isLiked);
  const [internalIsSaved, setInternalIsSaved] = useState(isSaved);
  
  // Update internal state when props change (from parent)
  useEffect(() => {
    setInternalLikes(likes);
    setInternalIsLiked(isLiked);
    setInternalIsSaved(isSaved);
  }, [likes, isLiked, isSaved]);
  
  // Processing states
  const [isProcessingLike, setIsProcessingLike] = useState(false);
  const [isProcessingSave, setIsProcessingSave] = useState(false);
  
  const handleLike = async () => {
    if (isProcessingLike) return; // Prevent double clicks
    
    try {
      setIsProcessingLike(true);
      
      // Calculate new values for optimistic update
      const optimisticIsLiked = !internalIsLiked;
      const optimisticLikes = internalLikes + (optimisticIsLiked ? 1 : -1);
      
      // Log the exact calculation for debugging
      console.log('Like calculation:', {
        currentLikes: internalLikes,
        currentIsLiked: internalIsLiked,
        optimisticIsLiked,
        adding: optimisticIsLiked ? 1 : -1,
        optimisticLikes
      });
      
      // Update UI immediately for optimistic update
      setInternalLikes(optimisticLikes);
      setInternalIsLiked(optimisticIsLiked);
      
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
      onLikeSuccess(likes, isLiked);
      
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
  const likeButtonClassName = `px-2 ${internalIsLiked ? 'text-red-500 hover:text-red-600 bg-red-50 dark:bg-red-950/30' : ''}`;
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