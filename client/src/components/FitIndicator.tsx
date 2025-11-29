import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface FitIndicatorProps {
  percentage: number;
  showLabel?: boolean;
  size?: "sm" | "default" | "lg";
}

export function FitIndicator({ percentage, showLabel = true, size = "default" }: FitIndicatorProps) {
  const getColor = () => {
    if (percentage >= 80) return { bg: "bg-green-500", text: "text-green-700 dark:text-green-400" };
    if (percentage >= 60) return { bg: "bg-yellow-500", text: "text-yellow-700 dark:text-yellow-400" };
    return { bg: "bg-red-500", text: "text-red-700 dark:text-red-400" };
  };

  const sizeClasses = {
    sm: "h-8 w-8 text-[10px]",
    default: "h-10 w-10 text-xs",
    lg: "h-14 w-14 text-sm",
  };

  const { bg, text } = getColor();

  const indicator = (
    <div 
      className={`relative ${sizeClasses[size]} rounded-full flex items-center justify-center`}
      style={{
        background: `conic-gradient(${bg.replace('bg-', 'rgb(var(--')
          .replace('-500', '-500-rgb)') || 'hsl(var(--primary))'} ${percentage}%, hsl(var(--muted)) ${percentage}%)`
      }}
    >
      <div className={`absolute inset-1 rounded-full bg-card flex items-center justify-center ${text} font-semibold`}>
        {percentage}%
      </div>
    </div>
  );

  const getStatus = () => {
    if (percentage >= 80) return "Voll qualifiziert";
    if (percentage >= 60) return "Teilweise qualifiziert";
    return "Nicht qualifiziert";
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-2">
          {indicator}
          {showLabel && (
            <span className={`text-xs ${text}`}>{getStatus()}</span>
          )}
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p>Qualifikations-Fit: {percentage}%</p>
        <p className="text-xs text-muted-foreground">{getStatus()}</p>
      </TooltipContent>
    </Tooltip>
  );
}
