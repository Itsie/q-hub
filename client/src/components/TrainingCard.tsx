import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GraduationCap, Edit, Users, ChevronRight, Clock } from "lucide-react";
import { StatusBadge } from "./StatusBadge";

interface TrainingCardProps {
  id: string;
  name: string;
  description?: string;
  category: string;
  validityMonths: number;
  priority: "high" | "medium" | "low";
  employeeCount?: number;
  completionRate?: number;
  onEdit?: () => void;
  onClick?: () => void;
}

const priorityColors = {
  high: "bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/30",
  medium: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border-yellow-500/30",
  low: "bg-green-500/20 text-green-700 dark:text-green-400 border-green-500/30",
};

export function TrainingCard({
  name,
  description,
  category,
  validityMonths,
  priority,
  employeeCount = 0,
  completionRate,
  onEdit,
  onClick,
}: TrainingCardProps) {
  return (
    <Card 
      className="hover-elevate cursor-pointer transition-all"
      onClick={onClick}
      data-testid={`training-card-${name.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 p-4">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-2 rounded-md bg-cyan-500/10">
            <GraduationCap className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="min-w-0">
            <p className="font-medium truncate">{name}</p>
            <p className="text-xs text-muted-foreground">{category}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {onEdit && (
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              data-testid={`button-edit-training-${name.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <Edit className="h-4 w-4" />
            </Button>
          )}
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
            {description}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className={`text-[10px] ${priorityColors[priority]} border`}>
            {priority === "high" ? "Hoch" : priority === "medium" ? "Mittel" : "Niedrig"}
          </Badge>
          <Badge variant="outline" className="text-[10px]">
            <Clock className="h-2.5 w-2.5 mr-1" />
            {validityMonths} Monate gültig
          </Badge>
        </div>
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3 w-3" />
            <span>{employeeCount} zugewiesen</span>
          </div>
          {completionRate !== undefined && (
            <span className="text-xs text-muted-foreground">
              {completionRate}% abgeschlossen
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
