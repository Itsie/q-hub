import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmployeeCard } from "@/components/EmployeeCard";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import { StatusBadge } from "@/components/StatusBadge";
import { FitIndicator } from "@/components/FitIndicator";
import {
  Search,
  Filter,
  Plus,
  Award,
  Layers,
  GraduationCap,
  Calendar,
  Clock,
  Edit2,
  Trash2,
  Loader2,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

interface EmployeeSkill {
  id: string;
  skillId: string;
  name: string;
  level: number;
  maxLevel: number;
  isVerified: boolean;
}

interface EmployeeTraining {
  id: string;
  trainingId: string;
  name: string;
  status: "valid" | "expiring" | "expired" | "pending";
  completedAt: string | null;
  expiresAt: string | null;
}

interface EmployeeJobProfile {
  id: string;
  jobProfileId: string;
  name: string;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenter: string | null;
  costCenterId: string | null;
  department: string | null;
  email: string | null;
  isActive: boolean;
  skills: EmployeeSkill[];
  trainings: EmployeeTraining[];
  jobProfiles: EmployeeJobProfile[];
}

export default function Employees() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCostCenter, setSelectedCostCenter] = useState("Alle");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const { data: employees = [], isLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: costCenters = [] } = useQuery<{ id: string; name: string; code: string }[]>({
    queryKey: ["/api/cost-centers"],
  });

  const costCenterOptions = ["Alle", ...costCenters.map(cc => cc.name)];

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.personnelNumber.includes(searchTerm);
    const matchesCostCenter =
      selectedCostCenter === "Alle" || emp.costCenter === selectedCostCenter;
    return matchesSearch && matchesCostCenter;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="page-employees-loading">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-employees">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Mitarbeiter</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Mitarbeiter-Qualifikationen und Skills verwalten
          </p>
        </div>
        <Button data-testid="button-add-employee">
          <Plus className="h-4 w-4 mr-2" />
          Mitarbeiter hinzufügen
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Mitarbeiter suchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
            data-testid="input-search-employees"
          />
        </div>
        <Select value={selectedCostCenter} onValueChange={setSelectedCostCenter}>
          <SelectTrigger className="w-40" data-testid="select-cost-center">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Kostenstelle" />
          </SelectTrigger>
          <SelectContent>
            {costCenterOptions.map((cc) => (
              <SelectItem key={cc} value={cc}>
                {cc}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Badge variant="secondary" className="text-xs">
          {filteredEmployees.length} Mitarbeiter
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredEmployees.map((employee) => (
          <EmployeeCard
            key={employee.id}
            id={employee.id}
            firstName={employee.firstName}
            lastName={employee.lastName}
            personnelNumber={employee.personnelNumber}
            costCenter={employee.costCenter || ""}
            department={employee.department || ""}
            skills={employee.skills.map(s => ({
              id: s.skillId,
              name: s.name,
              level: s.level,
              maxLevel: s.maxLevel,
            }))}
            skillsets={employee.jobProfiles.map(jp => ({
              id: jp.jobProfileId,
              name: jp.name,
              fit: 85,
            }))}
            trainings={employee.trainings.map(t => ({
              id: t.trainingId,
              name: t.name,
              status: t.status,
              completedAt: t.completedAt,
              expiresAt: t.expiresAt,
            }))}
            onClick={() => setSelectedEmployee(employee)}
          />
        ))}
      </div>

      <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogDescription className="sr-only">Details zum ausgewählten Mitarbeiter</DialogDescription>
          {selectedEmployee && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <EmployeeAvatar
                    firstName={selectedEmployee.firstName}
                    lastName={selectedEmployee.lastName}
                    size="lg"
                  />
                  <div>
                    <DialogTitle className="text-xl">
                      {selectedEmployee.firstName} {selectedEmployee.lastName}
                    </DialogTitle>
                    <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                      <span className="font-mono">{selectedEmployee.personnelNumber}</span>
                      <span>|</span>
                      <span>{selectedEmployee.costCenter || "Keine Kostenstelle"}</span>
                      <span>|</span>
                      <span>{selectedEmployee.department || "Keine Abteilung"}</span>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <Tabs defaultValue="jobprofiles" className="flex-1 overflow-hidden flex flex-col">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="jobprofiles" className="flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5" />
                    Tätigkeiten ({selectedEmployee.jobProfiles.length})
                  </TabsTrigger>
                  <TabsTrigger value="skills" className="flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" />
                    Skills ({selectedEmployee.skills.length})
                  </TabsTrigger>
                  <TabsTrigger value="trainings" className="flex items-center gap-1">
                    <GraduationCap className="h-3.5 w-3.5" />
                    Unterweisungen ({selectedEmployee.trainings.length})
                  </TabsTrigger>
                </TabsList>

                <ScrollArea className="flex-1 mt-4">
                  <TabsContent value="skills" className="mt-0">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium">Individuelle Skills (zusätzlich zur Tätigkeit)</h3>
                        <Button variant="outline" size="sm">
                          <Plus className="h-3.5 w-3.5 mr-1" />
                          Skill hinzufügen
                        </Button>
                      </div>
                      {selectedEmployee.skills.map((skill) => (
                        <div
                          key={skill.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/30"
                        >
                          <div className="flex items-center gap-3">
                            <Award className="h-4 w-4 text-primary" />
                            <span className="font-medium text-sm">{skill.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <SkillLevelBadge level={skill.level} maxLevel={skill.maxLevel} />
                            <StatusBadge status={skill.isVerified ? "verified" : "pending"} size="sm" />
                          </div>
                        </div>
                      ))}
                      {selectedEmployee.skills.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          Keine individuellen Skills zugewiesen
                        </p>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="jobprofiles" className="mt-0">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium">Zugewiesene Tätigkeitsbeschreibungen</h3>
                        <Button variant="outline" size="sm">
                          <Plus className="h-3.5 w-3.5 mr-1" />
                          Tätigkeit zuweisen
                        </Button>
                      </div>
                      {selectedEmployee.jobProfiles.map((jobProfile) => (
                        <Card
                          key={jobProfile.id}
                          className="overflow-hidden"
                        >
                          <CardHeader className="p-3 pb-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-3">
                                <Layers className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                <span className="font-medium text-sm">{jobProfile.name}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FitIndicator percentage={85} size="sm" showLabel={false} />
                                <Button variant="ghost" size="icon" className="h-7 w-7">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="p-3 pt-0 text-xs text-muted-foreground">
                            <p>Enthält erforderliche Skills und Unterweisungen für diese Tätigkeit</p>
                          </CardContent>
                        </Card>
                      ))}
                      {selectedEmployee.jobProfiles.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          Keine Tätigkeitsbeschreibung zugewiesen
                        </p>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="trainings" className="mt-0">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium">Unterweisungen & Zertifikate</h3>
                        <Button variant="outline" size="sm">
                          <Plus className="h-3.5 w-3.5 mr-1" />
                          Unterweisung hinzufügen
                        </Button>
                      </div>
                      {selectedEmployee.trainings.map((training) => (
                        <div
                          key={training.id}
                          className="p-3 rounded-lg bg-muted/30 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <GraduationCap className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                              <span className="font-medium text-sm">{training.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <StatusBadge status={training.status} />
                              <Button variant="ghost" size="icon" className="h-7 w-7">
                                <Edit2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground ml-7">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>
                                Abgeschlossen: {training.completedAt 
                                  ? new Date(training.completedAt).toLocaleDateString('de-DE')
                                  : '—'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>
                                Ablauf: {training.expiresAt 
                                  ? new Date(training.expiresAt).toLocaleDateString('de-DE')
                                  : '—'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                      {selectedEmployee.trainings.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          Keine Unterweisungen zugewiesen
                        </p>
                      )}
                    </div>
                  </TabsContent>
                </ScrollArea>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
