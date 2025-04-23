import * as React from "react"
import { useState } from "react"
import { HelpCircle, X, Loader2 } from "lucide-react"
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { apiRequest } from "@/lib/queryClient"

interface HelpBubbleProps {
  /**
   * The context that identifies what part of the application the user is in.
   * This helps generate relevant AI recommendations.
   */
  context: string;
  
  /**
   * Optional additional information about user's current activity
   */
  additionalInfo?: string;
  
  /**
   * Custom trigger element. If not provided, will use the default help icon.
   */
  trigger?: React.ReactNode;
  
  /**
   * Position of the popover relative to the trigger
   */
  position?: "top" | "right" | "bottom" | "left";
  
  /**
   * Size of the help icon
   */
  size?: "sm" | "md" | "lg";
  
  /**
   * Optional custom styling for the help icon
   */
  className?: string;
}

export function HelpBubble({
  context,
  additionalInfo = "",
  trigger,
  position = "top",
  size = "md",
  className
}: HelpBubbleProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Size mapping for the help icon
  const sizeMap = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6"
  };
  
  // Position mapping for the popover
  const positionMap = {
    top: "top",
    right: "right",
    bottom: "bottom",
    left: "left"
  };
  
  const handleGetRecommendation = async () => {
    if (recommendation) return; // Already have a recommendation
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await apiRequest("POST", "/api/ai/contextual-help", {
        context,
        additionalInfo
      });
      
      const data = await response.json();
      
      if (data.success) {
        setRecommendation(data.recommendation);
      } else {
        setError(data.error || "Failed to get recommendation");
      }
    } catch (err) {
      setError("An error occurred while getting recommendations");
      console.error("Error getting contextual help:", err);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      handleGetRecommendation();
    }
  };
  
  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        {trigger || (
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn("rounded-full", className)}
          >
            <HelpCircle className={cn(sizeMap[size], "text-muted-foreground hover:text-primary")} />
            <span className="sr-only">Get help</span>
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent
        align={positionMap[position] as any}
        className="w-80 p-0 border-2 border-primary/50 shadow-md"
      >
        <div className="bg-primary/10 p-3 flex justify-between items-center rounded-t-md">
          <h4 className="font-medium text-sm">AI Recommendation</h4>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6"
            onClick={() => setOpen(false)}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </Button>
        </div>
        
        <div className="p-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
              <p className="text-sm text-muted-foreground">Generating recommendations...</p>
            </div>
          ) : error ? (
            <div className="text-sm text-destructive">
              <p>{error}</p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-2" 
                onClick={() => handleGetRecommendation()}
              >
                Try Again
              </Button>
            </div>
          ) : recommendation ? (
            <div className="text-sm space-y-2">
              <p>{recommendation}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-4">
              <p className="text-sm text-muted-foreground">Loading recommendations...</p>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}