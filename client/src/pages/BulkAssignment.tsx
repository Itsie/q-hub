import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BulkAssignmentPanel } from "@/components/BulkAssignmentPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Award,
  Layers,
  GraduationCap,
  Users,
  Search,
  Check,
  Calendar,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Skill, Training, JobProfile } from "@shared/schema";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenterId: string;
  department: string;
  email: string;
  isActive: boolean;
  costCenter: string;
  skills: Array<{
    id: string;
    skillId: string;
    level: number;
    name: string;
  }>;
  trainings: Array<{
    id: string;
    trainingId: string;
    name: string;
  }>;
  jobProfiles: Array<{
    id: string;
    jobProfileId: string;
    name: string;
  }>;
}

interface ExtendedJobProfile extends JobProfile {
  skillRequirements: Array<{
    id: string;
    skillId: string;
    requiredLevel: number;
    isMandatory: boolean;
    skillName: string;
  }>;
  trainingRequirements: Array<{
    id: string;
    trainingId: string;
    isMandatory: boolean;
    trainingName: string;
  }>;
}

export default function BulkAssignment() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("skills");
  const [trainingSearchTerm, setTrainingSearchTerm] = useState("");
  const [skillsetSearchTerm, setSkillsetSearchTerm] = useState("");
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState("");
  const [selectedEmployeesForTraining, setSelectedEmployeesForTraining] = useState<Set<string>>(new Set());
  const [selectedTraining, setSelectedTraining] = useState<string>("");
  const [selectedEmployeesForSkillset, setSelectedEmployeesForSkillset] = useState<Set<string>>(new Set());
  const [selectedSkillset, setSelectedSkillset] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignmentProgress, setAssignmentProgress] = useState(0);

  const { data: employees = [], isLoading: isLoadingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: skills = [], isLoading: isLoadingSkills } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const { data: trainings = [], isLoading: isLoadingTrainings } = useQuery<Training[]>({
    queryKey: ["/api/trainings"],
  });

  const { data: jobProfiles = [], isLoading: isLoadingJobProfiles } = useQuery<ExtendedJobProfile[]>({
    queryKey: ["/api/job-profiles"],
  });

  const categories = Array.from(new Set(skills.map(s => s.category)));

  const filteredTrainings = trainings.filter((t) =>
    t.name.toLowerCase().includes(trainingSearchTerm.toLowerCase())
  );

  const filteredEmployeesForTraining = employees.filter((emp) =>
    `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(employeeSearchTerm.toLowerCase())
  );

  const filteredJobProfiles = jobProfiles.filter((jp) =>
    jp.name.toLowerCase().includes(skillsetSearchTerm.toLowerCase())
  );

  const toggleEmployeeForTraining = (id: string) => {
    const newSelected = new Set(selectedEmployeesForTraining);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedEmployeesForTraining(newSelected);
  };

  const toggleEmployeeForSkillset = (id: string) => {
    const newSelected = new Set(selectedEmployeesForSkillset);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedEmployeesForSkillset(newSelected);
  };

  const handleAssignSkills = async (
    employeeIds: string[],
    assignments: { skillId: string; level: number }[]
  ) => {
    if (employeeIds.length === 0 || assignments.length === 0) return;

    setIsAssigning(true);
    setAssignmentProgress(0);

    const totalOperations = employeeIds.length * assignments.length;
    let completedOperations = 0;
    let successCount = 0;
    let errorCount = 0;

    try {
      const promises = employeeIds.flatMap((employeeId) =>
        assignments.map(async (assignment) => {
          try {
            await apiRequest("POST", `/api/employees/${employeeId}/skills`, {
              skillId: assignment.skillId,
              level: assignment.level,
            });
            successCount++;
          } catch {
            errorCount++;
          } finally {
            completedOperations++;
            setAssignmentProgress(Math.round((completedOperations / totalOperations) * 100));
          }
        })
      );

      await Promise.all(promises);

      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });

      if (errorCount === 0) {
        toast({
          title: "Qualifikationen zugewiesen",
          description: `${assignments.length} Qualifikation(en) wurden erfolgreich ${employeeIds.length} Mitarbeiter(n) zugewiesen.`,
        });
      } else {
        toast({
          title: "Zuweisung teilweise erfolgreich",
          description: `${successCount} erfolgreich, ${errorCount} fehlgeschlagen (evtl. bereits vorhanden).`,
          variant: errorCount > successCount ? "destructive" : "default",
        });
      }
    } catch {
      toast({
        title: "Fehler bei der Zuweisung",
        description: "Es ist ein unerwarteter Fehler aufgetreten.",
        variant: "destructive",
      });
    } finally {
      setIsAssigning(false);
      setAssignmentProgress(0);
    }
  };

  const handleAssignTraining = async () => {
    if (!selectedTraining || selectedEmployeesForTraining.size === 0) return;

    setIsAssigning(true);
    setAssignmentProgress(0);

    const employeeIds = Array.from(selectedEmployeesForTraining);
    const totalOperations = employeeIds.length;
    let completedOperations = 0;
    let successCount = 0;
    let errorCount = 0;

    const today = new Date().toISOString().split("T")[0];

    try {
      const promises = employeeIds.map(async (employeeId) => {
        try {
          await apiRequest("POST", `/api/employees/${employeeId}/trainings`, {
            trainingId: selectedTraining,
            completedAt: today,
          });
          successCount++;
        } catch {
          errorCount++;
        } finally {
          completedOperations++;
          setAssignmentProgress(Math.round((completedOperations / totalOperations) * 100));
        }
      });

      await Promise.all(promises);

      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });

      if (errorCount === 0) {
        toast({
          title: "Unterweisung zugewiesen",
          description: `Unterweisung wurde erfolgreich ${employeeIds.length} Mitarbeiter(n) zugewiesen.`,
        });
      } else {
        toast({
          title: "Zuweisung teilweise erfolgreich",
          description: `${successCount} erfolgreich, ${errorCount} fehlgeschlagen (evtl. bereits vorhanden).`,
          variant: errorCount > successCount ? "destructive" : "default",
        });
      }

      setSelectedEmployeesForTraining(new Set());
      setSelectedTraining("");
    } catch {
      toast({
        title: "Fehler bei der Zuweisung",
        description: "Es ist ein unerwarteter Fehler aufgetreten.",
        variant: "destructive",
      });
    } finally {
      setIsAssigning(false);
      setAssignmentProgress(0);
    }
  };

  const handleAssignSkillset = async () => {
    if (!selectedSkillset || selectedEmployeesForSkillset.size === 0) return;

    setIsAssigning(true);
    setAssignmentProgress(0);

    const employeeIds = Array.from(selectedEmployeesForSkillset);
    const totalOperations = employeeIds.length;
    let completedOperations = 0;
    let successCount = 0;
    let errorCount = 0;

    try {
      const promises = employeeIds.map(async (employeeId) => {
        try {
          await apiRequest("POST", `/api/employees/${employeeId}/job-profiles`, {
            jobProfileId: selectedSkillset,
          });
          successCount++;
        } catch {
          errorCount++;
        } finally {
          completedOperations++;
          setAssignmentProgress(Math.round((completedOperations / totalOperations) * 100));
        }
      });

      await Promise.all(promises);

      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });

      if (errorCount === 0) {
        toast({
          title: "Tätigkeitsprofil zugewiesen",
          description: `Tätigkeitsprofil wurde erfolgreich ${employeeIds.length} Mitarbeiter(n) zugewiesen.`,
        });
      } else {
        toast({
          title: "Zuweisung teilweise erfolgreich",
          description: `${successCount} erfolgreich, ${errorCount} fehlgeschlagen (evtl. bereits vorhanden).`,
          variant: errorCount > successCount ? "destructive" : "default",
        });
      }

      setSelectedEmployeesForSkillset(new Set());
      setSelectedSkillset("");
    } catch {
      toast({
        title: "Fehler bei der Zuweisung",
        description: "Es ist ein unerwarteter Fehler aufgetreten.",
        variant: "destructive",
      });
    } finally {
      setIsAssigning(false);
      setAssignmentProgress(0);
    }
  };

  const isLoading = isLoadingEmployees || isLoadingSkills || isLoadingTrainings || isLoadingJobProfiles;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="page-bulk-assignment-loading">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-bulk-assignment">
      <div>
        <h1 className="text-2xl font-semibold">Schnellzuweisung</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Qualifikationen, Unterweisungen oder Tätigkeitsprofile schnell mehreren Mitarbeitern zuweisen
        </p>
      </div>

      {isAssigning && (
        <Card className="border-primary/50">
          <CardContent className="py-4">
            <div className="flex items-center gap-4">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <div className="flex-1">
                <p className="text-sm font-medium">Zuweisung läuft...</p>
                <Progress value={assignmentProgress} className="mt-2 h-2" />
              </div>
              <span className="text-sm text-muted-foreground">{assignmentProgress}%</span>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList>
          <TabsTrigger value="skills" className="flex items-center gap-1.5" data-testid="tab-bulk-skills">
            <Award className="h-4 w-4" />
            Qualifikationen
          </TabsTrigger>
          <TabsTrigger value="trainings" className="flex items-center gap-1.5" data-testid="tab-bulk-trainings">
            <GraduationCap className="h-4 w-4" />
            Unterweisungen
          </TabsTrigger>
          <TabsTrigger value="skillsets" className="flex items-center gap-1.5" data-testid="tab-bulk-skillsets">
            <Layers className="h-4 w-4" />
            Tätigkeitsprofile
          </TabsTrigger>
        </TabsList>

        <TabsContent value="skills" className="mt-6">
          <BulkAssignmentPanel
            employees={employees.map(e => ({
              id: e.id,
              firstName: e.firstName,
              lastName: e.lastName,
              personnelNumber: e.personnelNumber,
              costCenter: e.costCenter,
            }))}
            skills={skills.map(s => ({
              id: s.id,
              name: s.name,
              category: s.category,
              maxLevel: s.maxLevel,
            }))}
            categories={categories}
            onAssign={handleAssignSkills}
          />
        </TabsContent>

        <TabsContent value="trainings" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-sm font-medium">Unterweisung auswählen</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Unterweisungen suchen..."
                    value={trainingSearchTerm}
                    onChange={(e) => setTrainingSearchTerm(e.target.value)}
                    className="pl-8"
                    data-testid="input-search-trainings"
                  />
                </div>
                <ScrollArea className="h-[calc(100vh-400px)] min-h-[280px] pr-3">
                  <div className="space-y-1">
                    {filteredTrainings.map((training) => (
                      <div
                        key={training.id}
                        className={`flex items-center gap-3 p-3 rounded-md cursor-pointer transition-colors ${
                          selectedTraining === training.id ? "bg-primary/10" : "hover:bg-muted"
                        }`}
                        onClick={() => setSelectedTraining(training.id)}
                        data-testid={`training-item-${training.id}`}
                      >
                        <div className="h-8 w-8 rounded-md bg-cyan-500/10 flex items-center justify-center">
                          <GraduationCap className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{training.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="outline" className="text-[10px]">
                              {training.category}
                            </Badge>
                            {training.validityMonths && (
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <Calendar className="h-2.5 w-2.5" />
                                {training.validityMonths} Monate
                              </span>
                            )}
                          </div>
                        </div>
                        {selectedTraining === training.id && (
                          <Check className="h-4 w-4 text-primary" />
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-sm font-medium">Mitarbeiter auswählen</CardTitle>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {selectedEmployeesForTraining.size} ausgewählt
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Mitarbeiter suchen..."
                    value={employeeSearchTerm}
                    onChange={(e) => setEmployeeSearchTerm(e.target.value)}
                    className="pl-8"
                    data-testid="input-search-employees-training"
                  />
                </div>
                <ScrollArea className="h-[calc(100vh-460px)] min-h-[220px] pr-3">
                  <div className="space-y-1">
                    {filteredEmployeesForTraining.map((employee) => (
                      <div
                        key={employee.id}
                        className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition-colors ${
                          selectedEmployeesForTraining.has(employee.id) ? "bg-primary/10" : "hover:bg-muted"
                        }`}
                        onClick={() => toggleEmployeeForTraining(employee.id)}
                        data-testid={`employee-training-${employee.id}`}
                      >
                        <Checkbox
                          checked={selectedEmployeesForTraining.has(employee.id)}
                          onCheckedChange={() => toggleEmployeeForTraining(employee.id)}
                        />
                        <EmployeeAvatar
                          firstName={employee.firstName}
                          lastName={employee.lastName}
                          size="sm"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {employee.firstName} {employee.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">{employee.costCenter}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <Separator />
                <div className="flex justify-end">
                  <Button
                    onClick={handleAssignTraining}
                    disabled={!selectedTraining || selectedEmployeesForTraining.size === 0 || isAssigning}
                    data-testid="button-assign-training"
                  >
                    {isAssigning ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4 mr-2" />
                    )}
                    Unterweisung zuweisen
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="skillsets" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-sm font-medium">Tätigkeitsprofil auswählen</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Tätigkeitsprofile suchen..."
                    value={skillsetSearchTerm}
                    onChange={(e) => setSkillsetSearchTerm(e.target.value)}
                    className="pl-8"
                    data-testid="input-search-skillsets"
                  />
                </div>
                <ScrollArea className="h-[calc(100vh-400px)] min-h-[280px] pr-3">
                  <div className="space-y-1">
                    {filteredJobProfiles.map((jobProfile) => (
                      <div
                        key={jobProfile.id}
                        className={`flex items-center gap-3 p-3 rounded-md cursor-pointer transition-colors ${
                          selectedSkillset === jobProfile.id ? "bg-primary/10" : "hover:bg-muted"
                        }`}
                        onClick={() => setSelectedSkillset(jobProfile.id)}
                        data-testid={`jobprofile-item-${jobProfile.id}`}
                      >
                        <div className="h-8 w-8 rounded-md bg-purple-500/10 flex items-center justify-center">
                          <Layers className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{jobProfile.name}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {jobProfile.skillRequirements?.length || 0} Qualifikationen, {jobProfile.trainingRequirements?.length || 0} Unterweisungen
                          </p>
                        </div>
                        {selectedSkillset === jobProfile.id && (
                          <Check className="h-4 w-4 text-primary" />
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-sm font-medium">Mitarbeiter auswählen</CardTitle>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {selectedEmployeesForSkillset.size} ausgewählt
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <ScrollArea className="h-[calc(100vh-400px)] min-h-[280px] pr-3">
                  <div className="space-y-1">
                    {employees.map((employee) => (
                      <div
                        key={employee.id}
                        className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition-colors ${
                          selectedEmployeesForSkillset.has(employee.id) ? "bg-primary/10" : "hover:bg-muted"
                        }`}
                        onClick={() => toggleEmployeeForSkillset(employee.id)}
                        data-testid={`employee-skillset-${employee.id}`}
                      >
                        <Checkbox
                          checked={selectedEmployeesForSkillset.has(employee.id)}
                          onCheckedChange={() => toggleEmployeeForSkillset(employee.id)}
                        />
                        <EmployeeAvatar
                          firstName={employee.firstName}
                          lastName={employee.lastName}
                          size="sm"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {employee.firstName} {employee.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">{employee.costCenter}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <Separator />
                <div className="flex justify-end">
                  <Button
                    onClick={handleAssignSkillset}
                    disabled={!selectedSkillset || selectedEmployeesForSkillset.size === 0 || isAssigning}
                    data-testid="button-assign-skillset"
                  >
                    {isAssigning ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4 mr-2" />
                    )}
                    Tätigkeitsprofil zuweisen
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
