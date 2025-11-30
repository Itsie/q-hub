import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2,
  Users,
  Award,
  GraduationCap,
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

interface CostCenter {
  id: string;
  name: string;
  code: string;
  parentId: string | null;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenterId: string;
  department: string | null;
  skills: { skillId: string; level: number }[];
  trainings: { trainingId: string; status: string }[];
  jobProfiles: { jobProfileId: string }[];
}

interface Skill {
  id: string;
  name: string;
  category: string;
}

interface JobProfile {
  id: string;
  name: string;
}

interface CostCenterNode extends CostCenter {
  children: CostCenterNode[];
  employeeCount: number;
}

function buildCostCenterTree(costCenters: CostCenter[], employees: Employee[]): CostCenterNode[] {
  const employeeCountMap = new Map<string, number>();
  employees.forEach(emp => {
    const count = employeeCountMap.get(emp.costCenterId) || 0;
    employeeCountMap.set(emp.costCenterId, count + 1);
  });

  const nodeMap = new Map<string, CostCenterNode>();
  costCenters.forEach(cc => {
    nodeMap.set(cc.id, {
      ...cc,
      children: [],
      employeeCount: employeeCountMap.get(cc.id) || 0,
    });
  });

  const roots: CostCenterNode[] = [];
  costCenters.forEach(cc => {
    const node = nodeMap.get(cc.id)!;
    if (cc.parentId && nodeMap.has(cc.parentId)) {
      nodeMap.get(cc.parentId)!.children.push(node);
    } else if (!cc.parentId) {
      roots.push(node);
    }
  });

  const calculateTotalEmployees = (node: CostCenterNode): number => {
    let total = node.employeeCount;
    node.children.forEach(child => {
      total += calculateTotalEmployees(child);
    });
    return total;
  };

  roots.forEach(root => {
    root.employeeCount = calculateTotalEmployees(root);
    root.children.forEach(child => {
      child.employeeCount = calculateTotalEmployees(child);
    });
  });

  return roots;
}

function CostCenterTreeItem({
  node,
  selectedId,
  onSelect,
  level = 0,
}: {
  node: CostCenterNode;
  selectedId: string | null;
  onSelect: (node: CostCenterNode) => void;
  level?: number;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = node.children.length > 0;
  const isSelected = selectedId === node.id;

  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-2 py-1.5 px-2 rounded-md cursor-pointer hover-elevate",
          isSelected && "bg-accent"
        )}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={() => onSelect(node)}
      >
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="p-0.5"
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            )}
          </button>
        ) : (
          <div className="w-4" />
        )}
        {hasChildren ? (
          isExpanded ? (
            <FolderOpen className="h-4 w-4 text-primary" />
          ) : (
            <Folder className="h-4 w-4 text-primary" />
          )
        ) : (
          <Building2 className="h-4 w-4 text-muted-foreground" />
        )}
        <span className="text-sm font-medium flex-1 truncate">{node.name}</span>
        <Badge variant="outline" className="text-[10px] font-mono">
          {node.code}
        </Badge>
        <Badge variant="secondary" className="text-[10px]">
          {node.employeeCount}
        </Badge>
      </div>
      {isExpanded && hasChildren && (
        <div>
          {node.children.map(child => (
            <CostCenterTreeItem
              key={child.id}
              node={child}
              selectedId={selectedId}
              onSelect={onSelect}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CostCenters() {
  const [selectedCostCenter, setSelectedCostCenter] = useState<CostCenterNode | null>(null);

  const { data: costCenters = [], isLoading: loadingCostCenters } = useQuery<CostCenter[]>({
    queryKey: ["/api/cost-centers"],
  });

  const { data: employees = [], isLoading: loadingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: skills = [] } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const { data: jobProfiles = [] } = useQuery<JobProfile[]>({
    queryKey: ["/api/job-profiles"],
  });

  const isLoading = loadingCostCenters || loadingEmployees;

  const costCenterTree = useMemo(() => {
    return buildCostCenterTree(costCenters, employees);
  }, [costCenters, employees]);

  const selectedEmployees = useMemo(() => {
    if (!selectedCostCenter) return [];
    
    const collectCostCenterIds = (node: CostCenterNode): string[] => {
      const ids = [node.id];
      node.children.forEach(child => {
        ids.push(...collectCostCenterIds(child));
      });
      return ids;
    };
    
    const relevantCostCenterIds = collectCostCenterIds(selectedCostCenter);
    return employees.filter(emp => relevantCostCenterIds.includes(emp.costCenterId));
  }, [selectedCostCenter, employees]);

  const selectedStats = useMemo(() => {
    if (!selectedEmployees.length) return null;

    const skillCounts = new Map<string, number>();
    const jobProfileCounts = new Map<string, number>();
    let validTrainings = 0;
    let expiringTrainings = 0;
    let expiredTrainings = 0;

    selectedEmployees.forEach(emp => {
      emp.skills.forEach(s => {
        const count = skillCounts.get(s.skillId) || 0;
        skillCounts.set(s.skillId, count + 1);
      });
      emp.jobProfiles.forEach(jp => {
        const count = jobProfileCounts.get(jp.jobProfileId) || 0;
        jobProfileCounts.set(jp.jobProfileId, count + 1);
      });
      emp.trainings.forEach(t => {
        if (t.status === "valid") validTrainings++;
        else if (t.status === "expiring") expiringTrainings++;
        else if (t.status === "expired") expiredTrainings++;
      });
    });

    const topSkills = Array.from(skillCounts.entries())
      .map(([skillId, count]) => ({
        id: skillId,
        name: skills.find(s => s.id === skillId)?.name || "Unbekannt",
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topJobProfiles = Array.from(jobProfileCounts.entries())
      .map(([jpId, count]) => ({
        id: jpId,
        name: jobProfiles.find(jp => jp.id === jpId)?.name || "Unbekannt",
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      topSkills,
      topJobProfiles,
      validTrainings,
      expiringTrainings,
      expiredTrainings,
    };
  }, [selectedEmployees, skills, jobProfiles]);

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="page-cost-centers">
        <div>
          <h1 className="text-2xl font-semibold">Kostenstellen</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Organisationsstruktur und Kostenstellen-Hierarchie
          </p>
        </div>
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-cost-centers">
      <div>
        <h1 className="text-2xl font-semibold">Kostenstellen</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Organisationsstruktur und Kostenstellen-Hierarchie
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Organisationsstruktur
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px] pr-3">
              {costCenterTree.map(node => (
                <CostCenterTreeItem
                  key={node.id}
                  node={node}
                  selectedId={selectedCostCenter?.id || null}
                  onSelect={setSelectedCostCenter}
                />
              ))}
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              {selectedCostCenter ? (
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  {selectedCostCenter.name}
                  <Badge variant="outline" className="text-xs font-mono">
                    {selectedCostCenter.code}
                  </Badge>
                </div>
              ) : (
                "Kostenstelle auswählen"
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedCostCenter && selectedStats ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <Users className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-2xl font-bold">{selectedEmployees.length}</p>
                    <p className="text-xs text-muted-foreground">Mitarbeiter</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    </div>
                    <p className="text-2xl font-bold text-green-600">{selectedStats.validTrainings}</p>
                    <p className="text-xs text-muted-foreground">Gültig</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <AlertCircle className="h-4 w-4 text-yellow-500" />
                    </div>
                    <p className="text-2xl font-bold text-yellow-600">{selectedStats.expiringTrainings}</p>
                    <p className="text-xs text-muted-foreground">Läuft ab</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <XCircle className="h-4 w-4 text-red-500" />
                    </div>
                    <p className="text-2xl font-bold text-red-600">{selectedStats.expiredTrainings}</p>
                    <p className="text-xs text-muted-foreground">Abgelaufen</p>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                      <Award className="h-4 w-4 text-muted-foreground" />
                      Top Skills
                    </h4>
                    <div className="space-y-2">
                      {selectedStats.topSkills.map((skill) => (
                        <div
                          key={skill.id}
                          className="flex items-center justify-between p-2 rounded-md bg-muted/30"
                        >
                          <span className="text-sm truncate">{skill.name}</span>
                          <Badge variant="secondary" className="text-xs">
                            {skill.count}
                          </Badge>
                        </div>
                      ))}
                      {selectedStats.topSkills.length === 0 && (
                        <p className="text-sm text-muted-foreground">Keine Skills zugewiesen</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-muted-foreground" />
                      Tätigkeitsbeschreibungen
                    </h4>
                    <div className="space-y-2">
                      {selectedStats.topJobProfiles.map((jp) => (
                        <div
                          key={jp.id}
                          className="flex items-center justify-between p-2 rounded-md bg-muted/30"
                        >
                          <span className="text-sm truncate">{jp.name}</span>
                          <Badge variant="secondary" className="text-xs">
                            {jp.count}
                          </Badge>
                        </div>
                      ))}
                      {selectedStats.topJobProfiles.length === 0 && (
                        <p className="text-sm text-muted-foreground">Keine Profile zugewiesen</p>
                      )}
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    Mitarbeiter ({selectedEmployees.length})
                  </h4>
                  <ScrollArea className="h-[200px]">
                    <div className="space-y-2">
                      {selectedEmployees.slice(0, 20).map((employee) => (
                        <Link key={employee.id} href="/employees">
                          <div className="flex items-center justify-between p-2 rounded-md hover-elevate cursor-pointer">
                            <div className="flex items-center gap-3">
                              <EmployeeAvatar
                                firstName={employee.firstName}
                                lastName={employee.lastName}
                                size="sm"
                              />
                              <div>
                                <p className="text-sm font-medium">
                                  {employee.firstName} {employee.lastName}
                                </p>
                                <p className="text-xs text-muted-foreground font-mono">
                                  {employee.personnelNumber}
                                </p>
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </Link>
                      ))}
                      {selectedEmployees.length > 20 && (
                        <p className="text-xs text-muted-foreground text-center py-2">
                          +{selectedEmployees.length - 20} weitere Mitarbeiter
                        </p>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] text-muted-foreground">
                <Building2 className="h-12 w-12 mb-4 opacity-20" />
                <p className="text-sm">Wählen Sie eine Kostenstelle zur Detailansicht</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
