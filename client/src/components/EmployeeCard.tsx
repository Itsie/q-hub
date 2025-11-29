import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmployeeAvatar } from "./EmployeeAvatar";
import { SkillLevelBadge } from "./SkillLevelBadge";
import { Building2, Award } from "lucide-react";

interface EmployeeSkill {
  id: string;
  name: string;
  level: number;
  maxLevel: number;
}

interface EmployeeCardProps {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenter: string;
  department?: string;
  skills?: EmployeeSkill[];
  onClick?: () => void;
}

export function EmployeeCard({
  firstName,
  lastName,
  personnelNumber,
  costCenter,
  department,
  skills = [],
  onClick,
}: EmployeeCardProps) {
  return (
    <Card
      className="hover-elevate active-elevate-2 cursor-pointer transition-all"
      onClick={onClick}
      data-testid={`employee-card-${personnelNumber}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <EmployeeAvatar firstName={firstName} lastName={lastName} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="font-medium truncate">
                {firstName} {lastName}
              </p>
              <span className="text-xs font-mono text-muted-foreground">
                {personnelNumber}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
              <Building2 className="h-3 w-3" />
              <span className="truncate">{costCenter}</span>
              {department && (
                <>
                  <span className="text-muted-foreground/50">|</span>
                  <span className="truncate">{department}</span>
                </>
              )}
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {skills.slice(0, 4).map((skill) => (
                  <div key={skill.id} className="flex items-center gap-1">
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      {skill.name}
                    </Badge>
                    <SkillLevelBadge level={skill.level} maxLevel={skill.maxLevel} size="sm" />
                  </div>
                ))}
                {skills.length > 4 && (
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                    +{skills.length - 4} weitere
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
