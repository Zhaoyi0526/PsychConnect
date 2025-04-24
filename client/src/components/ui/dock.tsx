import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface DockItemProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
}

interface DockProps {
  items: DockItemProps[];
  className?: string;
  position?: "bottom" | "top" | "left" | "right";
  magnification?: number;
}

export function DockItem({
  icon,
  label,
  onClick,
  active,
}: DockItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="relative flex flex-col items-center group">
      <motion.button
        onClick={onClick}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        whileHover={{ scale: 1.15, y: -3 }}
        whileTap={{ scale: 0.95 }}
        animate={{ scale: active ? 1.1 : 1 }}
        className={cn(
          "relative flex items-center justify-center w-10 h-10 rounded-full overflow-hidden",
          "transition-all duration-200 ease-spring bg-white dark:bg-zinc-800",
          "shadow-sm hover:shadow-md",
          active 
            ? "border-2 border-primary ring-2 ring-primary/20" 
            : "border border-zinc-200 dark:border-zinc-700 hover:border-primary/40"
        )}
      >
        <div className={cn(
          "absolute inset-0 opacity-0 bg-gradient-to-t from-primary/20 to-primary/5",
          active && "opacity-100"
        )} />
        
        <div className={cn(
          "text-zinc-700 dark:text-zinc-300",
          active ? "text-primary dark:text-primary-foreground" : "group-hover:text-primary/80"
        )}>
          {icon}
        </div>
      </motion.button>
      
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="absolute top-full mt-2 px-2.5 py-1.5 bg-zinc-800 text-white text-xs font-medium rounded-md whitespace-nowrap z-50 shadow-md"
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Dock({
  items,
  className,
  position = "bottom",
  magnification = 1.5,
}: DockProps) {
  const isHorizontal = position === "bottom" || position === "top";
  const dockRef = useRef<HTMLDivElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mousePosition, setMousePosition] = useState(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!dockRef.current) return;
      
      const rect = dockRef.current.getBoundingClientRect();
      if (isHorizontal) {
        setMousePosition(e.clientX - rect.left);
      } else {
        setMousePosition(e.clientY - rect.top);
      }
    };

    const dock = dockRef.current;
    if (dock) {
      dock.addEventListener("mousemove", handleMouseMove);
      return () => dock.removeEventListener("mousemove", handleMouseMove);
    }
  }, [isHorizontal]);

  const positionClasses = {
    bottom: "flex-row justify-center bottom-4 mx-auto",
    top: "flex-row justify-center top-4 mx-auto",
    left: "flex-col justify-center left-4 my-auto",
    right: "flex-col justify-center right-4 my-auto"
  };

  return (
    <motion.div
      ref={dockRef}
      className={cn(
        "fixed flex p-2 backdrop-blur-lg bg-white/80 dark:bg-zinc-900/80 rounded-full shadow-xl",
        positionClasses[position],
        className
      )}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className={cn(
        "flex gap-3",
        isHorizontal ? "flex-row" : "flex-col"
      )}>
        {items.map((item, index) => (
          <DockItem 
            key={index} 
            {...item} 
          />
        ))}
      </div>
    </motion.div>
  );
}

export default Dock;