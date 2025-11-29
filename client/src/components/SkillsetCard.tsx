import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Layers, Edit, Users, ChevronRight, CheckCircle2 } from "lucide-react";

interface SkillsetCardProps {
  id: string;
  name: string;
  description?: string;
  version: string;
  skillCount: number;
  requiredSkillCount: number;
  employeeCount?: number;
  isActive?: boolean;
  onEdit?: () => void;
  onClick?: () => void;
}

export function SkillsetCard({
  name,
  description,
  version,
  skillCount,
  requiredSkillCount,
  employeeCount = 0,
  isActive = true,
  onEdit,
  onClick,
}: SkillsetCardProps) {
  return (
    <Card 
      className="hover-elevate cursor-pointer transition-all"
      onClick={onClick}
      data-testid={`skillset-card-${name.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 p-4">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-2 rounded-md bg-purple-500/10">
            <Layers className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium truncate">{name}</p>
              {isActive && (
                <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
              )}
            </div>
            <p className="text-xs text-muted-foreground">Version {version}</p>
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
              data-testid={`button-edit-skillset-${name.toLowerCase().replace(/\s+/g, '-')}`}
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
          <Badge variant="outline" className="text-[10px]">
            {skillCount} Qualifikationen
          </Badge>
          <Badge variant="secondary" className="text-[10px]">
            {requiredSkillCount} Pflicht
          </Badge>
        </div>
        <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
          <Users className="h-3 w-3" />
          <span>{employeeCount} Mitarbeiter zugewiesen</span>
        </div>
      </CardContent>
    </Card>
  );
}
