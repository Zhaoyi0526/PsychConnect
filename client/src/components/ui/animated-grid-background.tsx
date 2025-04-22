import React from 'react';

interface AnimatedGridBackgroundProps {
  className?: string;
  children?: React.ReactNode;
}

export function AnimatedGridBackground({
  className = "",
  children
}: AnimatedGridBackgroundProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 -z-10">
        {/* Fixed grid pattern background */}
        <div className="absolute inset-0 bg-grid-pattern bg-[length:50px_50px] opacity-20" />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-background/5" />
        
        {/* Animated floating elements */}
        <div className="absolute left-[15%] top-[20%] h-3 w-3 rounded-full bg-primary/20 opacity-70 animate-pulse-slow" 
             style={{ animationDelay: "0s", animationDuration: "4s" }} />
        <div className="absolute left-[25%] top-[60%] h-4 w-4 rounded-full bg-primary/30 opacity-60 animate-pulse-slow"
             style={{ animationDelay: "2s", animationDuration: "6s" }} />
        <div className="absolute left-[40%] top-[30%] h-2 w-2 rounded-full bg-primary/25 opacity-50 animate-float"
             style={{ animationDelay: "1s", animationDuration: "7s" }} />
        <div className="absolute left-[60%] top-[70%] h-5 w-5 rounded-full bg-primary/15 opacity-40 animate-pulse-slow"
             style={{ animationDelay: "3s", animationDuration: "5s" }} />
        <div className="absolute left-[75%] top-[25%] h-3 w-3 rounded-full bg-primary/20 opacity-60 animate-float"
             style={{ animationDelay: "0.5s", animationDuration: "8s" }} />
        <div className="absolute left-[85%] top-[50%] h-2 w-2 rounded-full bg-primary/30 opacity-70 animate-pulse-slow"
             style={{ animationDelay: "2.5s", animationDuration: "4.5s" }} />
      </div>
      {children}
    </div>
  );
}