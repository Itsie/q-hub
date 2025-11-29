import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronDown, Building2, Users } from "lucide-react";

interface CostCenter {
  id: string;
  number: string;
  name: string;
  isParent: boolean;
  children?: CostCenter[];
  employeeCount?: number;
}

interface CostCenterTreeProps {
  costCenters: CostCenter[];
  selectedId?: string;
  onSelect?: (costCenter: CostCenter) => void;
}

function CostCenterNode({ 
  costCenter, 
  level = 0, 
  selectedId,
  onSelect 
}: { 
  costCenter: CostCenter; 
  level?: number;
  selectedId?: string;
  onSelect?: (costCenter: CostCenter) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(level === 0);
  const hasChildren = costCenter.children && costCenter.children.length > 0;
  const isSelected = selectedId === costCenter.id;

  return (
    <div>
      <div
        className={`flex items-center gap-1 py-1.5 px-2 rounded-md cursor-pointer transition-colors ${
          isSelected ? "bg-primary/10 text-primary" : "hover-elevate"
        }`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={() => onSelect?.(costCenter)}
        data-testid={`cost-center-node-${costCenter.number}`}
      >
        {hasChildren ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </Button>
        ) : (
          <div className="w-5" />
        )}
        <Building2 className={`h-4 w-4 ${costCenter.isParent ? "text-primary" : "text-muted-foreground"}`} />
        <span className="text-sm flex-1 truncate">{costCenter.name}</span>
        <span className="text-xs text-muted-foreground font-mono">{costCenter.number}</span>
        {costCenter.employeeCount !== undefined && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3 w-3" />
            {costCenter.employeeCount}
          </span>
        )}
      </div>
      {hasChildren && isExpanded && (
        <div>
          {costCenter.children!.map((child) => (
            <CostCenterNode
              key={child.id}
              costCenter={child}
              level={level + 1}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function CostCenterTree({ costCenters, selectedId, onSelect }: CostCenterTreeProps) {
  return (
    <div className="space-y-0.5" data-testid="cost-center-tree">
      {costCenters.map((costCenter) => (
        <CostCenterNode
          key={costCenter.id}
          costCenter={costCenter}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
