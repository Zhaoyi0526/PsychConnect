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
        <div className="absolute inset-0 bg-grid-pattern bg-[length:50px_50px] opacity-[0.02]" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-background/5" />
      </div>
      {children}
    </div>
  );
}