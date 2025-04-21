import React, { useRef, useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface MagicCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  as?: React.ElementType;
  className?: string;
  cardClassName?: string;
  glowClassName?: string;
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg';
  borderRadius?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  hoverScale?: boolean;
}

export function MagicCard({
  className,
  cardClassName,
  glowClassName,
  children,
  interactive = true,
  size = 'md',
  borderRadius = 'lg',
  hoverScale = true,
  as: Component = "div",
  ...props
}: MagicCardProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const sizes = {
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  const radiuses = {
    none: "rounded-none",
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-2xl",
    full: "rounded-full",
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !interactive) return;
    
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setPosition({ x, y });
  };

  const handleMouseEnter = () => {
    if (!interactive) return;
    setIsHovering(true);
    setOpacity(1);
  };

  const handleMouseLeave = () => {
    if (!interactive) return;
    setIsHovering(false);
    setOpacity(0);
  };

  return (
    <Component
      className={cn(
        "relative bg-background rounded-2xl",
        radiuses[borderRadius],
        hoverScale && interactive && "transition-transform duration-300 hover:scale-[1.02]",
        className
      )}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      <div
        className={cn(
          "absolute -inset-px rounded-[inherit] opacity-0 transition duration-300",
          isHovering ? "opacity-100" : "opacity-0",
          glowClassName
        )}
        style={{
          background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, #32CFA220, transparent 40%)`,
        }}
      />

      <div 
        className={cn(
          "relative h-full w-full rounded-[inherit] bg-neural-mesh-inv bg-cover bg-no-repeat",
          "border border-border/30 backdrop-blur-sm",
          "shadow-[0_3px_10px_rgba(0,0,0,0.03)]",
          sizes[size],
          cardClassName
        )}
      >
        {children}
      </div>
    </Component>
  );
}

interface MagicCardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
  as?: React.ElementType;
}

export function MagicCardTitle({
  className,
  children,
  as: Component = "h3",
  ...props
}: MagicCardTitleProps) {
  return (
    <Component 
      className={cn(
        "text-2xl font-bold text-primary mb-4",
        className
      )} 
      {...props}
    >
      {children}
    </Component>
  );
}

interface MagicCardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function MagicCardContent({
  className,
  children,
  ...props
}: MagicCardContentProps) {
  return (
    <div 
      className={cn("", className)} 
      {...props}
    >
      {children}
    </div>
  );
}

interface MagicCardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function MagicCardFooter({
  className,
  children,
  ...props
}: MagicCardFooterProps) {
  return (
    <div 
      className={cn("mt-4 pt-4 border-t border-border/30", className)} 
      {...props}
    >
      {children}
    </div>
  );
}