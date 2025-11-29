import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface SkillLevelBadgeProps {
  level: number;
  maxLevel?: number;
  levelName?: string;
  showStars?: boolean;
  size?: "sm" | "default";
}

export function SkillLevelBadge({ 
  level, 
  maxLevel = 5, 
  levelName,
  showStars = true,
  size = "default"
}: SkillLevelBadgeProps) {
  const percentage = (level / maxLevel) * 100;
  
  const getColorClass = () => {
    if (percentage >= 80) return "bg-green-500/20 text-green-700 dark:text-green-400 border-green-500/30";
    if (percentage >= 60) return "bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-500/30";
    if (percentage >= 40) return "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border-yellow-500/30";
    return "bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/30";
  };

  const content = (
    <Badge 
      variant="outline" 
      className={`${getColorClass()} ${size === "sm" ? "text-[10px] px-1.5 py-0" : "text-xs px-2 py-0.5"} border`}
    >
      {showStars ? (
        <span className="flex items-center gap-0.5">
          {Array.from({ length: maxLevel }).map((_, i) => (
            <Star 
              key={i} 
              className={`${size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3"} ${i < level ? "fill-current" : "opacity-30"}`} 
            />
          ))}
        </span>
      ) : (
        <span>{level}/{maxLevel}</span>
      )}
    </Badge>
  );

  if (levelName) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent>
          <p>{levelName}</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return content;
}
