import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Heart, Bookmark, Share } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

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
  const [likes, setLikes] = useState(initialLikes);
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Fetch interaction status (liked/saved) for this item
  const { data: interactionData = { isLiked: false, isSaved: false } } = useQuery({
    queryKey: [`/api/user/interactions/${type}/${id}`],
    enabled: !!user, // Only run if user is logged in
  });

  // Mutations for like, save, and share interactions
  const likeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/like', {
        contentType: type,
        contentId: id,
      });
      return await response.json();
    },
    onSuccess: (data) => {
      // Update the likes state
      setLikes(data.likes);
      
      // Update the interaction data in cache
      queryClient.setQueryData([`/api/user/interactions/${type}/${id}`], {
        ...interactionData,
        isLiked: data.isLiked,
      });
      
      // Log to debug
      console.log(`InteractionButtons for ${type}/${id} - likes updated to:`, data.likes);
      console.log(`InteractionButtons for ${type}/${id} - interaction data:`, {
        ...interactionData,
        isLiked: data.isLiked,
      });
    },
    onError: () => {
      toast({
        title: 'Action failed',
        description: 'Unable to like this item. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/save', {
        contentType: type,
        contentId: id,
      });
      return await response.json();
    },
    onSuccess: (data) => {
      // Show success toast
      toast({
        title: data.isSaved ? 'Saved' : 'Removed from saved',
        description: data.message,
      });
      
      // Update the interaction data in cache
      queryClient.setQueryData([`/api/user/interactions/${type}/${id}`], {
        ...interactionData,
        isSaved: data.isSaved,
      });
      
      // Also invalidate the saved items list
      queryClient.invalidateQueries({
        queryKey: ['/api/user/interactions'],
      });
      
      // Log to debug
      console.log(`InteractionButtons for ${type}/${id} - interaction data:`, {
        ...interactionData,
        isSaved: data.isSaved,
      });
    },
    onError: () => {
      toast({
        title: 'Action failed',
        description: 'Unable to save this item. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const shareMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/share', {
        contentType: type,
        contentId: id,
      });
      return await response.json();
    },
    onSuccess: (data) => {
      // Show success toast with share URL
      toast({
        title: 'Shared successfully',
        description: `Content link: ${window.location.origin}${data.shareUrl}`,
      });
      
      // Optional: copy the share URL to clipboard
      navigator.clipboard.writeText(
        `${window.location.origin}${data.shareUrl}`
      ).catch(console.error);
    },
    onError: () => {
      toast({
        title: 'Share failed',
        description: 'Unable to share this item. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleLike = () => {
    if (!user) {
      toast({
        title: 'Authentication required',
        description: 'Please log in to like this item',
        variant: 'destructive',
      });
      return;
    }
    
    likeMutation.mutate();
  };

  const handleSave = () => {
    if (!user) {
      toast({
        title: 'Authentication required',
        description: 'Please log in to save this item',
        variant: 'destructive',
      });
      return;
    }
    
    saveMutation.mutate();
  };

  const handleShare = () => {
    shareMutation.mutate();
  };

  // Check if user has liked or saved this item
  const isLiked = interactionData?.isLiked || false;
  const isSaved = interactionData?.isSaved || false;

  return (
    <div className="flex items-center space-x-2">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleLike}
        className={isLiked ? 'text-red-500' : ''}
        disabled={likeMutation.isPending}
      >
        <Heart
          className={`h-4 w-4 mr-1 ${
            isLiked ? 'fill-current text-red-500' : ''
          }`}
        />
        <span>{likes || initialLikes}</span>
      </Button>
      
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleSave}
        className={isSaved ? 'text-primary' : ''}
        disabled={saveMutation.isPending}
      >
        <Bookmark
          className={`h-4 w-4 ${
            isSaved ? 'fill-current text-primary' : ''
          }`}
        />
      </Button>
      
      {showShareButton && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleShare}
          disabled={shareMutation.isPending}
        >
          <Share className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}