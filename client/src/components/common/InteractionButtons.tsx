import React from 'react';
import { Button } from '@/components/ui/button';
import { Heart, Bookmark, Share } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface InteractionButtonsProps {
  type: 'resource' | 'article' | 'journal' | 'question' | 'community';
  id: number;
  showShareButton?: boolean;
  initialLikes?: number;
}

export default function InteractionButtons({
  type,
  id,
  showShareButton = false,
  initialLikes = 0,
}: InteractionButtonsProps) {
  // Simplified version without authentication checks
  const handleLike = () => {
    toast({
      title: 'Like action',
      description: `You liked ${type} #${id}`,
    });
  };

  const handleSave = () => {
    toast({
      title: 'Save action',
      description: `You saved ${type} #${id}`,
    });
  };

  const handleShare = () => {
    toast({
      title: 'Share action',
      description: `You shared ${type} #${id}`,
    });
  };

  return (
    <div className="flex items-center space-x-2">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleLike}
      >
        <Heart className="h-4 w-4 mr-1" />
        <span>{initialLikes}</span>
      </Button>
      
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleSave}
      >
        <Bookmark className="h-4 w-4" />
      </Button>
      
      {showShareButton && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleShare}
        >
          <Share className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}