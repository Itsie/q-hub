import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Award, Edit, Users, ChevronRight } from "lucide-react";

interface SkillLevel {
  id: string;
  name: string;
  sortOrder: number;
}

interface SkillCardProps {
  id: string;
  name: string;
  description?: string;
  category: string;
  validityMonths?: number;
  isGlobal: boolean;
  levels: SkillLevel[];
  employeeCount?: number;
  onEdit?: () => void;
  onClick?: () => void;
}

export function SkillCard({
  name,
  description,
  category,
  validityMonths,
  isGlobal,
  levels,
  employeeCount = 0,
  onEdit,
  onClick,
}: SkillCardProps) {
  return (
    <Card 
      className="hover-elevate cursor-pointer transition-all"
      onClick={onClick}
      data-testid={`skill-card-${name.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 p-4">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-2 rounded-md bg-primary/10">
            <Award className="h-4 w-4 text-primary" />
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
              data-testid={`button-edit-skill-${name.toLowerCase().replace(/\s+/g, '-')}`}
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
          {isGlobal ? (
            <Badge variant="outline" className="text-[10px]">Global</Badge>
          ) : (
            <Badge variant="secondary" className="text-[10px]">Kostenstellenspezifisch</Badge>
          )}
          {validityMonths && (
            <Badge variant="outline" className="text-[10px]">
              Gültig {validityMonths} Monate
            </Badge>
          )}
          <Badge variant="outline" className="text-[10px]">
            {levels.length} Stufen
          </Badge>
        </div>
        <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
          <Users className="h-3 w-3" />
          <span>{employeeCount} Mitarbeiter</span>
        </div>
      </CardContent>
    </Card>
  );
}
