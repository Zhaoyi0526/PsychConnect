import React, { useState } from 'react';
import { ThumbsUp, MessageSquare, Bookmark, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';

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
  
  // Processing states
  const [isProcessingLike, setIsProcessingLike] = useState(false);
  const [isProcessingSave, setIsProcessingSave] = useState(false);
  
  const handleLike = async () => {
    if (isProcessingLike) return; // Prevent double clicks
    
    try {
      setIsProcessingLike(true);
      
      // Make the API request
      const response = await apiRequest('POST', '/api/like', {
        contentType,
        contentId
      });
      
      const responseData = await response.json();
      console.log('Like response data:', responseData);
      
      if (responseData.success) {
        // Pass the updated values to parent component via callback
        onLikeSuccess(
          responseData.likes !== undefined ? responseData.likes : likes + (isLiked ? -1 : 1),
          responseData.isLiked !== undefined ? responseData.isLiked : !isLiked
        );
        
        // Aggressively revalidate the data
        await Promise.all([
          queryClient.refetchQueries({ 
            queryKey: [`/api/${contentType}s/${contentId}`],
            type: 'all'
          }),
          queryClient.refetchQueries({ 
            queryKey: [`/api/${contentType}s`],
            type: 'all'
          })
        ]);
      }
    } catch (error) {
      console.error('Error liking content:', error);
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
      
      // Make the API request
      const response = await apiRequest('POST', '/api/save', {
        contentType,
        contentId
      });
      
      const responseData = await response.json();
      console.log('Save response data:', responseData);
      
      if (responseData) {
        // Pass the updated values to parent component via callback
        onSaveSuccess(
          responseData.isSaved !== undefined ? responseData.isSaved : !isSaved
        );
        
        // Aggressively revalidate the data
        await Promise.all([
          queryClient.refetchQueries({ 
            queryKey: [`/api/${contentType}s/${contentId}`],
            type: 'all'
          }),
          queryClient.refetchQueries({ 
            queryKey: [`/api/${contentType}s`],
            type: 'all'
          })
        ]);
      }
    } catch (error) {
      console.error('Error saving content:', error);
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
  
  // Define class names based on state
  const likeButtonClassName = `px-2 ${isLiked ? 'text-red-500 hover:text-red-600 bg-red-50 dark:bg-red-950/30' : ''}`;
  const saveButtonClassName = `px-2 ${isSaved ? 'text-yellow-500 hover:text-yellow-600 bg-yellow-50 dark:bg-yellow-950/30' : ''}`;
  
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
          <ThumbsUp className={iconSize} fill={isLiked ? "currentColor" : "none"} />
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
      <Button 
        variant="ghost" 
        size={buttonSize} 
        onClick={handleLike} 
        className={`flex items-center gap-1 ${likeButtonClassName}`}
        disabled={isProcessingLike}
      >
        <ThumbsUp className={iconSize} fill={isLiked ? "currentColor" : "none"} />
        <span className={textClass}>{likes}</span>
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
        <Bookmark className={iconSize} fill={isSaved ? "currentColor" : "none"} />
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