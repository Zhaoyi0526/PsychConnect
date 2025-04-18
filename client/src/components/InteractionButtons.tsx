import React from 'react';
import { ThumbsUp, MessageSquare, Bookmark, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';

interface InteractionButtonsProps {
  contentType: 'article' | 'journal' | 'question' | 'resource' | 'community';
  contentId: number;
  likes?: number;
  commentsCount?: number;
  onCommentClick?: () => void;
  size?: 'sm' | 'default';
  minimal?: boolean;
}

export function InteractionButtons({
  contentType,
  contentId,
  likes = 0,
  commentsCount = 0,
  onCommentClick,
  size = 'default',
  minimal = false
}: InteractionButtonsProps) {
  const { toast } = useToast();
  const buttonSize = size === 'sm' ? 'sm' : 'default';
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const textClass = size === 'sm' ? 'text-xs' : 'text-sm';
  
  const handleLike = async () => {
    try {
      const response = await apiRequest('POST', '/api/like', {
        contentType,
        contentId
      });
      
      // Invalidate the specific content item
      queryClient.invalidateQueries({ 
        queryKey: [`/api/${contentType}s/${contentId}`]
      });
      
      // Also invalidate the list query
      queryClient.invalidateQueries({ 
        queryKey: [`/api/${contentType}s`]
      });
      
      toast({
        title: "Liked!",
        description: "Thank you for your feedback",
      });
    } catch (error) {
      console.error('Error liking content:', error);
      toast({
        title: "Error",
        description: "Could not like this content",
        variant: "destructive"
      });
    }
  };
  
  const handleSave = async () => {
    try {
      await apiRequest('POST', '/api/save', {
        contentType,
        contentId
      });
      
      toast({
        title: "Saved!",
        description: "Content has been saved to your bookmarks",
      });
    } catch (error) {
      console.error('Error saving content:', error);
      toast({
        title: "Error",
        description: "Could not save this content",
        variant: "destructive"
      });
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
  
  if (minimal) {
    // Show only icons without text for minimal mode
    return (
      <div className="flex items-center gap-3">
        <Button variant="ghost" size={buttonSize} onClick={handleLike} className="px-2">
          <ThumbsUp className={iconSize} />
        </Button>
        <Button variant="ghost" size={buttonSize} onClick={onCommentClick} className="px-2">
          <MessageSquare className={iconSize} />
        </Button>
        <Button variant="ghost" size={buttonSize} onClick={handleSave} className="px-2">
          <Bookmark className={iconSize} />
        </Button>
        <Button variant="ghost" size={buttonSize} onClick={handleShare} className="px-2">
          <Share2 className={iconSize} />
        </Button>
      </div>
    );
  }
  
  return (
    <div className="flex items-center gap-3">
      <Button variant="ghost" size={buttonSize} onClick={handleLike} className="flex items-center gap-1 px-2">
        <ThumbsUp className={iconSize} />
        <span className={textClass}>{likes}</span>
      </Button>
      <Button variant="ghost" size={buttonSize} onClick={onCommentClick} className="flex items-center gap-1 px-2">
        <MessageSquare className={iconSize} />
        <span className={textClass}>{commentsCount}</span>
      </Button>
      <Button variant="ghost" size={buttonSize} onClick={handleSave} className="flex items-center gap-1 px-2">
        <Bookmark className={iconSize} />
        <span className={textClass}>Save</span>
      </Button>
      <Button variant="ghost" size={buttonSize} onClick={handleShare} className="flex items-center gap-1 px-2">
        <Share2 className={iconSize} />
        <span className={textClass}>Share</span>
      </Button>
    </div>
  );
}