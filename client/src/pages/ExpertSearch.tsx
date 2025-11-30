import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Plus,
  X,
  Filter,
  Users,
  Award,
  Loader2,
  ChevronRight,
  Target,
  AlertCircle,
} from "lucide-react";
import { Link } from "wouter";
import type { Skill } from "@shared/schema";

interface EmployeeSkill {
  id: string;
  skillId: string;
  level: number;
  name: string;
  maxLevel: number;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenter: string;
  department: string;
  email: string;
  skills: EmployeeSkill[];
}

interface SkillCondition {
  id: string;
  skillId: string;
  minLevel: number;
}

export default function ExpertSearch() {
  const [conditions, setConditions] = useState<SkillCondition[]>([]);
  const [newSkillId, setNewSkillId] = useState<string>("");
  const [newMinLevel, setNewMinLevel] = useState<string>("1");

  const { data: employees = [], isLoading: isLoadingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: skills = [], isLoading: isLoadingSkills } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const skillsMap = useMemo(() => {
    const map = new Map<string, Skill>();
    skills.forEach(skill => map.set(skill.id, skill));
    return map;
  }, [skills]);

  const availableSkillsForNewCondition = useMemo(() => {
    const usedSkillIds = new Set(conditions.map(c => c.skillId));
    return skills.filter(s => !usedSkillIds.has(s.id));
  }, [skills, conditions]);

  const selectedSkillForNew = useMemo(() => {
    return skills.find(s => s.id === newSkillId);
  }, [skills, newSkillId]);

  const addCondition = () => {
    if (!newSkillId || !newMinLevel) return;
    
    const newCondition: SkillCondition = {
      id: crypto.randomUUID(),
      skillId: newSkillId,
      minLevel: parseInt(newMinLevel, 10),
    };
    
    setConditions([...conditions, newCondition]);
    setNewSkillId("");
    setNewMinLevel("1");
  };

  const removeCondition = (conditionId: string) => {
    setConditions(conditions.filter(c => c.id !== conditionId));
  };

  const clearAllConditions = () => {
    setConditions([]);
  };

  const matchingEmployees = useMemo(() => {
    if (conditions.length === 0) return [];

    return employees.filter(employee => {
      return conditions.every(condition => {
        const employeeSkill = employee.skills.find(s => s.skillId === condition.skillId);
        return employeeSkill && employeeSkill.level >= condition.minLevel;
      });
    });
  }, [employees, conditions]);

  const getRelevantSkillsForEmployee = (employee: Employee): EmployeeSkill[] => {
    const conditionSkillIds = new Set(conditions.map(c => c.skillId));
    return employee.skills.filter(s => conditionSkillIds.has(s.skillId));
  };

  const isLoading = isLoadingEmployees || isLoadingSkills;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="page-expert-search-loading">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-expert-search">
      <div>
        <h1 className="text-2xl font-semibold">Expertensuche</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Finden Sie Mitarbeiter mit bestimmten Qualifikations-Kombinationen für Spezialaufträge
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-sm font-medium">Suchbedingungen</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">
                    Qualifikation auswählen
                  </label>
                  <Select value={newSkillId} onValueChange={setNewSkillId}>
                    <SelectTrigger data-testid="select-skill">
                      <SelectValue placeholder="Qualifikation wählen..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSkillsForNewCondition.map(skill => (
                        <SelectItem key={skill.id} value={skill.id}>
                          {skill.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">
                    Mindest-Stufe
                  </label>
                  <Select 
                    value={newMinLevel} 
                    onValueChange={setNewMinLevel}
                    disabled={!newSkillId}
                  >
                    <SelectTrigger data-testid="select-min-level">
                      <SelectValue placeholder="Stufe wählen..." />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: selectedSkillForNew?.maxLevel || 5 }, (_, i) => i + 1).map(level => (
                        <SelectItem key={level} value={level.toString()}>
                          Stufe {level} oder höher
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={addCondition} 
                  disabled={!newSkillId}
                  className="w-full"
                  data-testid="button-add-condition"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Bedingung hinzufügen
                </Button>
              </div>

              {conditions.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        Aktive Bedingungen ({conditions.length})
                      </span>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={clearAllConditions}
                        className="h-6 text-xs"
                        data-testid="button-clear-conditions"
                      >
                        Alle löschen
                      </Button>
                    </div>
                    <ScrollArea className="max-h-[300px]">
                      <div className="space-y-2">
                        {conditions.map((condition, index) => {
                          const skill = skillsMap.get(condition.skillId);
                          return (
                            <div
                              key={condition.id}
                              className="flex items-center gap-2 p-2 rounded-md bg-muted/50"
                              data-testid={`condition-${index}`}
                            >
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">
                                  {skill?.name || "Unbekannt"}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  ≥ Stufe {condition.minLevel}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 shrink-0"
                                onClick={() => removeCondition(condition.id)}
                                data-testid={`button-remove-condition-${index}`}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </div>
                </>
              )}

              {conditions.length === 0 && (
                <div className="text-center py-6">
                  <Target className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Fügen Sie Bedingungen hinzu, um passende Experten zu finden
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-medium">Suchergebnisse</CardTitle>
                </div>
                {conditions.length > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    {matchingEmployees.length} Treffer
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {conditions.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                  <h3 className="text-sm font-medium mb-1">Keine Suchbedingungen</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    Wählen Sie links Qualifikationen und Mindest-Stufen aus, um passende Mitarbeiter zu finden.
                  </p>
                </div>
              ) : matchingEmployees.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                  <h3 className="text-sm font-medium mb-1">Keine Treffer</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    Kein Mitarbeiter erfüllt alle angegebenen Bedingungen. Versuchen Sie, die Mindest-Stufen zu reduzieren oder Bedingungen zu entfernen.
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[calc(100vh-300px)] min-h-[400px]">
                  <div className="space-y-3 pr-4">
                    {matchingEmployees.map(employee => {
                      const relevantSkills = getRelevantSkillsForEmployee(employee);
                      return (
                        <Link 
                          key={employee.id} 
                          href={`/employees/${employee.id}`}
                          className="block"
                        >
                          <div 
                            className="flex items-start gap-4 p-4 rounded-lg border hover-elevate cursor-pointer transition-colors"
                            data-testid={`result-employee-${employee.id}`}
                          >
                            <EmployeeAvatar
                              firstName={employee.firstName}
                              lastName={employee.lastName}
                              size="default"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-semibold">
                                  {employee.firstName} {employee.lastName}
                                </h4>
                                <span className="text-xs text-muted-foreground font-mono">
                                  {employee.personnelNumber}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {employee.costCenter} • {employee.department}
                              </p>
                              
                              <div className="flex flex-wrap items-center gap-2 mt-3">
                                {relevantSkills.map(skill => {
                                  const condition = conditions.find(c => c.skillId === skill.skillId);
                                  const meetsCondition = condition && skill.level >= condition.minLevel;
                                  return (
                                    <div 
                                      key={skill.id}
                                      className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-muted/50"
                                    >
                                      <Award className="h-3 w-3 text-primary" />
                                      <span className="text-xs font-medium">{skill.name}</span>
                                      <SkillLevelBadge 
                                        level={skill.level} 
                                        maxLevel={skill.maxLevel} 
                                        size="sm"
                                      />
                                      {meetsCondition && (
                                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                                          ✓
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {conditions.length > 0 && matchingEmployees.length > 0 && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Target className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {matchingEmployees.length} qualifizierte Mitarbeiter gefunden
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Alle erfüllen die {conditions.length} Suchbedingung{conditions.length !== 1 ? "en" : ""}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={clearAllConditions}>
                  Neue Suche
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
