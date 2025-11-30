import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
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
  X,
  Download,
} from "lucide-react";
import { exportToCSV, getStatusLabel, formatDateForExport } from "@/lib/export";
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
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Skill, Training, JobProfile } from "@shared/schema";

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

interface ExtendedJobProfile extends JobProfile {
  skillRequirements: { skillId: string; requiredLevel: number; isMandatory: boolean }[];
  trainingRequirements: { trainingId: string; isMandatory: boolean }[];
}

export default function Employees() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCostCenter, setSelectedCostCenter] = useState("Alle");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isAddSkillOpen, setIsAddSkillOpen] = useState(false);
  const [isAddTrainingOpen, setIsAddTrainingOpen] = useState(false);
  const [isAddJobProfileOpen, setIsAddJobProfileOpen] = useState(false);
  const [newSkillId, setNewSkillId] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState(1);
  const [newTrainingId, setNewTrainingId] = useState("");
  const [newTrainingDate, setNewTrainingDate] = useState("");
  const [newJobProfileId, setNewJobProfileId] = useState("");
  const [isEditSkillOpen, setIsEditSkillOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<EmployeeSkill | null>(null);
  const [editSkillLevel, setEditSkillLevel] = useState(1);

  const { data: employees = [], isLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: costCenters = [] } = useQuery<{ id: string; name: string; code: string }[]>({
    queryKey: ["/api/cost-centers"],
  });

  const { data: skills = [] } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const { data: trainings = [] } = useQuery<Training[]>({
    queryKey: ["/api/trainings"],
  });

  const { data: jobProfiles = [] } = useQuery<ExtendedJobProfile[]>({
    queryKey: ["/api/job-profiles"],
  });

  const addSkillMutation = useMutation({
    mutationFn: async ({ employeeId, skillId, level }: { employeeId: string; skillId: string; level: number }) => {
      return apiRequest("POST", `/api/employees/${employeeId}/skills`, { skillId, level, isVerified: false });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      setIsAddSkillOpen(false);
      setNewSkillId("");
      setNewSkillLevel(1);
      toast({ title: "Skill hinzugefügt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Hinzufügen", variant: "destructive" });
    },
  });

  const updateSkillMutation = useMutation({
    mutationFn: async ({ employeeId, skillId, level }: { employeeId: string; skillId: string; level: number }) => {
      return apiRequest("PATCH", `/api/employees/${employeeId}/skills/${skillId}`, { level });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      setIsEditSkillOpen(false);
      setEditingSkill(null);
      toast({ title: "Skill aktualisiert" });
    },
    onError: () => {
      toast({ title: "Fehler beim Aktualisieren", variant: "destructive" });
    },
  });

  const removeSkillMutation = useMutation({
    mutationFn: async ({ employeeId, skillId }: { employeeId: string; skillId: string }) => {
      return apiRequest("DELETE", `/api/employees/${employeeId}/skills/${skillId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({ title: "Skill entfernt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Entfernen des Skills", variant: "destructive" });
    },
  });

  const addTrainingMutation = useMutation({
    mutationFn: async ({ employeeId, trainingId, completedAt }: { employeeId: string; trainingId: string; completedAt: string }) => {
      if (!completedAt) {
        throw new Error("Abschlussdatum ist erforderlich");
      }
      return apiRequest("POST", `/api/employees/${employeeId}/trainings`, { trainingId, completedAt });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      setIsAddTrainingOpen(false);
      setNewTrainingId("");
      setNewTrainingDate("");
      toast({ title: "Unterweisung hinzugefügt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Hinzufügen", variant: "destructive" });
    },
  });

  const addJobProfileMutation = useMutation({
    mutationFn: async ({ employeeId, jobProfileId }: { employeeId: string; jobProfileId: string }) => {
      return apiRequest("POST", `/api/employees/${employeeId}/job-profiles`, { jobProfileId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      setIsAddJobProfileOpen(false);
      setNewJobProfileId("");
      toast({ title: "Tätigkeit zugewiesen" });
    },
    onError: () => {
      toast({ title: "Fehler beim Zuweisen", variant: "destructive" });
    },
  });

  const removeJobProfileMutation = useMutation({
    mutationFn: async ({ employeeId, jobProfileId }: { employeeId: string; jobProfileId: string }) => {
      return apiRequest("DELETE", `/api/employees/${employeeId}/job-profiles/${jobProfileId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({ title: "Tätigkeit entfernt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Entfernen der Tätigkeit", variant: "destructive" });
    },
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

  const availableSkillsForEmployee = (employee: Employee) => {
    const assignedSkillIds = employee.skills.map(s => s.skillId);
    return skills.filter(s => !assignedSkillIds.includes(s.id));
  };

  const availableTrainingsForEmployee = (employee: Employee) => {
    const assignedTrainingIds = employee.trainings.map(t => t.trainingId);
    return trainings.filter(t => !assignedTrainingIds.includes(t.id));
  };

  const availableJobProfilesForEmployee = (employee: Employee) => {
    const assignedJobProfileIds = employee.jobProfiles.map(jp => jp.jobProfileId);
    return jobProfiles.filter(jp => !assignedJobProfileIds.includes(jp.id));
  };

  const getSelectedSkillMaxLevel = () => {
    const skill = skills.find(s => s.id === newSkillId);
    return skill?.maxLevel || 5;
  };

  const handleExportEmployees = () => {
    const exportData = filteredEmployees.map(emp => ({
      firstName: emp.firstName,
      lastName: emp.lastName,
      personnelNumber: emp.personnelNumber,
      costCenter: emp.costCenter || "",
      department: emp.department || "",
      email: emp.email || "",
      skillCount: emp.skills.length,
      trainingCount: emp.trainings.length,
      jobProfileCount: emp.jobProfiles.length,
      validTrainings: emp.trainings.filter(t => t.status === "valid").length,
      expiringTrainings: emp.trainings.filter(t => t.status === "expiring").length,
      expiredTrainings: emp.trainings.filter(t => t.status === "expired").length,
    }));

    const columns = [
      { key: "firstName", header: "Vorname" },
      { key: "lastName", header: "Nachname" },
      { key: "personnelNumber", header: "Personalnummer" },
      { key: "costCenter", header: "Kostenstelle" },
      { key: "department", header: "Abteilung" },
      { key: "email", header: "E-Mail" },
      { key: "skillCount", header: "Skills" },
      { key: "trainingCount", header: "Unterweisungen" },
      { key: "jobProfileCount", header: "Tätigkeiten" },
      { key: "validTrainings", header: "Gültige Unterweisungen" },
      { key: "expiringTrainings", header: "Ablaufende Unterweisungen" },
      { key: "expiredTrainings", header: "Abgelaufene Unterweisungen" },
    ];

    exportToCSV(exportData, columns, "mitarbeiter-export");
  };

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
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportEmployees} data-testid="button-export-employees">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button data-testid="button-add-employee">
            <Plus className="h-4 w-4 mr-2" />
            Mitarbeiter hinzufügen
          </Button>
        </div>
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
            onClick={() => setSelectedEmployee(employee)}
          />
        ))}
      </div>

      <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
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
                        <h3 className="text-sm font-medium">Individuelle Skills</h3>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setIsAddSkillOpen(true)}
                          disabled={availableSkillsForEmployee(selectedEmployee).length === 0}
                        >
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
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => {
                                setEditingSkill(skill);
                                setEditSkillLevel(skill.level);
                                setIsEditSkillOpen(true);
                              }}
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={removeSkillMutation.isPending}
                              onClick={() => removeSkillMutation.mutate({
                                employeeId: selectedEmployee.id,
                                skillId: skill.skillId,
                              })}
                            >
                              {removeSkillMutation.isPending ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <X className="h-3.5 w-3.5" />
                              )}
                            </Button>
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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsAddJobProfileOpen(true)}
                          disabled={availableJobProfilesForEmployee(selectedEmployee).length === 0}
                        >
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
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  disabled={removeJobProfileMutation.isPending}
                                  onClick={() => removeJobProfileMutation.mutate({
                                    employeeId: selectedEmployee.id,
                                    jobProfileId: jobProfile.jobProfileId,
                                  })}
                                >
                                  {removeJobProfileMutation.isPending ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3.5 w-3.5" />
                                  )}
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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsAddTrainingOpen(true)}
                          disabled={availableTrainingsForEmployee(selectedEmployee).length === 0}
                        >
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

      <Dialog open={isAddSkillOpen} onOpenChange={setIsAddSkillOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Skill hinzufügen</DialogTitle>
            <DialogDescription>
              Fügen Sie dem Mitarbeiter einen neuen Skill hinzu
            </DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Skill auswählen</Label>
                <Select value={newSkillId} onValueChange={setNewSkillId}>
                  <SelectTrigger data-testid="select-skill">
                    <SelectValue placeholder="Skill auswählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSkillsForEmployee(selectedEmployee).map((skill) => (
                      <SelectItem key={skill.id} value={skill.id}>
                        {skill.name} ({skill.category})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {newSkillId && (
                <div className="space-y-2">
                  <Label>Skill-Level: {newSkillLevel}/{getSelectedSkillMaxLevel()}</Label>
                  <Slider
                    value={[newSkillLevel]}
                    min={1}
                    max={getSelectedSkillMaxLevel()}
                    step={1}
                    onValueChange={([value]) => setNewSkillLevel(value)}
                  />
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddSkillOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => {
                if (selectedEmployee && newSkillId) {
                  addSkillMutation.mutate({
                    employeeId: selectedEmployee.id,
                    skillId: newSkillId,
                    level: newSkillLevel,
                  });
                }
              }}
              disabled={!newSkillId || addSkillMutation.isPending}
            >
              {addSkillMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Hinzufügen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddTrainingOpen} onOpenChange={setIsAddTrainingOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Unterweisung hinzufügen</DialogTitle>
            <DialogDescription>
              Dokumentieren Sie eine abgeschlossene Unterweisung
            </DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Unterweisung auswählen</Label>
                <Select value={newTrainingId} onValueChange={setNewTrainingId}>
                  <SelectTrigger data-testid="select-training">
                    <SelectValue placeholder="Unterweisung auswählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTrainingsForEmployee(selectedEmployee).map((training) => (
                      <SelectItem key={training.id} value={training.id}>
                        {training.name} ({training.category})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Abschlussdatum</Label>
                <Input
                  type="date"
                  value={newTrainingDate}
                  onChange={(e) => setNewTrainingDate(e.target.value)}
                  data-testid="input-training-date"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddTrainingOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => {
                if (selectedEmployee && newTrainingId && newTrainingDate) {
                  addTrainingMutation.mutate({
                    employeeId: selectedEmployee.id,
                    trainingId: newTrainingId,
                    completedAt: newTrainingDate,
                  });
                }
              }}
              disabled={!newTrainingId || !newTrainingDate || addTrainingMutation.isPending}
            >
              {addTrainingMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Hinzufügen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddJobProfileOpen} onOpenChange={setIsAddJobProfileOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tätigkeit zuweisen</DialogTitle>
            <DialogDescription>
              Weisen Sie dem Mitarbeiter eine Tätigkeitsbeschreibung zu
            </DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Tätigkeitsbeschreibung auswählen</Label>
                <Select value={newJobProfileId} onValueChange={setNewJobProfileId}>
                  <SelectTrigger data-testid="select-job-profile">
                    <SelectValue placeholder="Tätigkeit auswählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableJobProfilesForEmployee(selectedEmployee).map((jp) => (
                      <SelectItem key={jp.id} value={jp.id}>
                        {jp.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {newJobProfileId && (
                <div className="p-3 rounded-lg bg-muted/30 text-sm">
                  <p className="font-medium mb-2">Enthaltene Anforderungen:</p>
                  {(() => {
                    const jp = jobProfiles.find(p => p.id === newJobProfileId);
                    if (!jp) return null;
                    return (
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <p>{jp.skillRequirements?.length || 0} Skills erforderlich</p>
                        <p>{jp.trainingRequirements?.length || 0} Unterweisungen erforderlich</p>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddJobProfileOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => {
                if (selectedEmployee && newJobProfileId) {
                  addJobProfileMutation.mutate({
                    employeeId: selectedEmployee.id,
                    jobProfileId: newJobProfileId,
                  });
                }
              }}
              disabled={!newJobProfileId || addJobProfileMutation.isPending}
            >
              {addJobProfileMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Zuweisen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditSkillOpen} onOpenChange={setIsEditSkillOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Skill bearbeiten</DialogTitle>
            <DialogDescription>
              Passen Sie das Skill-Level an
            </DialogDescription>
          </DialogHeader>
          {editingSkill && selectedEmployee && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                <Award className="h-5 w-5 text-primary" />
                <span className="font-medium">{editingSkill.name}</span>
              </div>
              <div className="space-y-2">
                <Label>Skill-Level: {editSkillLevel}/{editingSkill.maxLevel}</Label>
                <Slider
                  value={[editSkillLevel]}
                  min={1}
                  max={editingSkill.maxLevel}
                  step={1}
                  onValueChange={([value]) => setEditSkillLevel(value)}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditSkillOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => {
                if (selectedEmployee && editingSkill) {
                  updateSkillMutation.mutate({
                    employeeId: selectedEmployee.id,
                    skillId: editingSkill.skillId,
                    level: editSkillLevel,
                  });
                }
              }}
              disabled={updateSkillMutation.isPending}
            >
              {updateSkillMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Speichern
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
