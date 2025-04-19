import { Progress } from "@/components/ui/progress";

interface ScaleBarProps {
  labels: string[];
  value: number;
  max: number;
  showValue?: boolean;
}

export default function ScaleBar({ labels, value, max, showValue = true }: ScaleBarProps) {
  const percentage = (value / max) * 100;
  
  // Calculate which segment the value falls into
  const segmentSize = 100 / labels.length;
  const activeSegmentIndex = Math.min(
    Math.floor(percentage / segmentSize),
    labels.length - 1
  );
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs text-muted-foreground">
        {labels.map((label, i) => (
          <div 
            key={i} 
            className={`text-center ${i === activeSegmentIndex ? 'font-semibold text-primary' : ''}`}
            style={{ width: `${segmentSize}%` }}
          >
            {label}
          </div>
        ))}
      </div>
      <Progress value={percentage} className="h-2.5" />
      {showValue && (
        <div className="text-right text-sm">
          {value} / {max}
        </div>
      )}
    </div>
  );
}