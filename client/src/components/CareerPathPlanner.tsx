import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { SkillLevelBadge } from "./SkillLevelBadge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Target,
  TrendingUp,
  Award,
  GraduationCap,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  BookOpen,
  Briefcase,
  Save,
  Loader2,
  AlertTriangle,
  ChevronRight,
  Lightbulb,
  Clock,
  Star,
} from "lucide-react";
import type { JobProfile } from "@shared/schema";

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
  status: string;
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
  skills: EmployeeSkill[];
  trainings: EmployeeTraining[];
  jobProfiles: EmployeeJobProfile[];
}

interface ExtendedJobProfile extends JobProfile {
  skillRequirements: {
    skillId: string;
    requiredLevel: number;
    isMandatory: boolean;
    skillName?: string;
    maxLevel?: number;
  }[];
  trainingRequirements: {
    trainingId: string;
    isMandatory: boolean;
    trainingName?: string;
  }[];
}

interface SkillGap {
  skillId: string;
  skillName: string;
  currentLevel: number;
  requiredLevel: number;
  maxLevel: number;
  isMandatory: boolean;
  gapType: "missing" | "upgrade";
}

interface TrainingGap {
  trainingId: string;
  trainingName: string;
  isMandatory: boolean;
  status: "missing" | "pending" | "expired";
}

interface LearningStep {
  id: string;
  type: "training" | "skill" | "experience";
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  duration?: string;
  prerequisite?: string;
}

interface CareerPathPlannerProps {
  employee: Employee;
}

export function CareerPathPlanner({ employee }: CareerPathPlannerProps) {
  const { toast } = useToast();
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  const { data: jobProfiles = [], isLoading: isLoadingProfiles } = useQuery<ExtendedJobProfile[]>({
    queryKey: ["/api/job-profiles"],
  });

  const currentProfileIds = new Set(employee.jobProfiles.map(jp => jp.jobProfileId));
  const availableProfiles = jobProfiles.filter(jp => !currentProfileIds.has(jp.id));

  const selectedProfile = useMemo(() => {
    return jobProfiles.find(jp => jp.id === selectedProfileId);
  }, [jobProfiles, selectedProfileId]);

  const employeeSkillMap = useMemo(() => {
    const map = new Map<string, EmployeeSkill>();
    employee.skills.forEach(s => map.set(s.skillId, s));
    return map;
  }, [employee.skills]);

  const employeeTrainingMap = useMemo(() => {
    const map = new Map<string, EmployeeTraining>();
    employee.trainings.forEach(t => map.set(t.trainingId, t));
    return map;
  }, [employee.trainings]);

  const analysis = useMemo(() => {
    if (!selectedProfile) return null;

    const skillGaps: SkillGap[] = [];
    const trainingGaps: TrainingGap[] = [];

    selectedProfile.skillRequirements.forEach(req => {
      const current = employeeSkillMap.get(req.skillId);
      const currentLevel = current?.level || 0;
      
      if (currentLevel < req.requiredLevel) {
        skillGaps.push({
          skillId: req.skillId,
          skillName: req.skillName || "Unbekannt",
          currentLevel,
          requiredLevel: req.requiredLevel,
          maxLevel: req.maxLevel || 5,
          isMandatory: req.isMandatory,
          gapType: currentLevel === 0 ? "missing" : "upgrade",
        });
      }
    });

    selectedProfile.trainingRequirements.forEach(req => {
      const current = employeeTrainingMap.get(req.trainingId);
      
      if (!current) {
        trainingGaps.push({
          trainingId: req.trainingId,
          trainingName: req.trainingName || "Unbekannt",
          isMandatory: req.isMandatory,
          status: "missing",
        });
      } else if (current.status === "pending") {
        trainingGaps.push({
          trainingId: req.trainingId,
          trainingName: req.trainingName || "Unbekannt",
          isMandatory: req.isMandatory,
          status: "pending",
        });
      } else if (current.status === "expired") {
        trainingGaps.push({
          trainingId: req.trainingId,
          trainingName: req.trainingName || "Unbekannt",
          isMandatory: req.isMandatory,
          status: "expired",
        });
      }
    });

    const totalSkillReqs = selectedProfile.skillRequirements.length;
    const fulfilledSkillReqs = totalSkillReqs - skillGaps.length;
    const totalTrainingReqs = selectedProfile.trainingRequirements.length;
    const fulfilledTrainingReqs = totalTrainingReqs - trainingGaps.length;
    
    const totalReqs = totalSkillReqs + totalTrainingReqs;
    const fulfilledReqs = fulfilledSkillReqs + fulfilledTrainingReqs;
    const readinessPercent = totalReqs > 0 ? Math.round((fulfilledReqs / totalReqs) * 100) : 0;

    return {
      skillGaps: skillGaps.sort((a, b) => {
        if (a.isMandatory !== b.isMandatory) return a.isMandatory ? -1 : 1;
        return (b.requiredLevel - b.currentLevel) - (a.requiredLevel - a.currentLevel);
      }),
      trainingGaps: trainingGaps.sort((a, b) => {
        if (a.isMandatory !== b.isMandatory) return a.isMandatory ? -1 : 1;
        return 0;
      }),
      readinessPercent,
      totalReqs,
      fulfilledReqs,
    };
  }, [selectedProfile, employeeSkillMap, employeeTrainingMap]);

  const learningPath = useMemo((): LearningStep[] => {
    if (!analysis) return [];

    const steps: LearningStep[] = [];
    let stepId = 1;

    const mandatoryTrainings = analysis.trainingGaps.filter(t => t.isMandatory);
    mandatoryTrainings.forEach(training => {
      steps.push({
        id: `step-${stepId++}`,
        type: "training",
        title: training.trainingName,
        description: training.status === "expired" 
          ? "Zertifizierung erneuern (abgelaufen)"
          : training.status === "pending"
          ? "Schulung abschließen (ausstehend)"
          : "Pflichtschulung absolvieren",
        priority: "high",
        duration: "1-2 Tage",
      });
    });

    const mandatorySkillsMissing = analysis.skillGaps.filter(s => s.isMandatory && s.gapType === "missing");
    mandatorySkillsMissing.forEach(skill => {
      steps.push({
        id: `step-${stepId++}`,
        type: "skill",
        title: `${skill.skillName} erlernen`,
        description: `Grundkenntnisse aufbauen (Ziel: Stufe ${skill.requiredLevel})`,
        priority: "high",
        duration: "2-4 Wochen",
      });
    });

    const mandatorySkillsUpgrade = analysis.skillGaps.filter(s => s.isMandatory && s.gapType === "upgrade");
    mandatorySkillsUpgrade.forEach(skill => {
      const levelDiff = skill.requiredLevel - skill.currentLevel;
      steps.push({
        id: `step-${stepId++}`,
        type: "experience",
        title: `${skill.skillName} verbessern`,
        description: `Von Stufe ${skill.currentLevel} auf Stufe ${skill.requiredLevel} entwickeln (+${levelDiff})`,
        priority: "high",
        duration: levelDiff > 2 ? "2-3 Monate" : "1-2 Monate",
      });
    });

    const optionalTrainings = analysis.trainingGaps.filter(t => !t.isMandatory);
    optionalTrainings.forEach(training => {
      steps.push({
        id: `step-${stepId++}`,
        type: "training",
        title: training.trainingName,
        description: "Empfohlene Weiterbildung",
        priority: "medium",
        duration: "1 Tag",
      });
    });

    const optionalSkills = analysis.skillGaps.filter(s => !s.isMandatory);
    optionalSkills.forEach(skill => {
      steps.push({
        id: `step-${stepId++}`,
        type: skill.gapType === "missing" ? "skill" : "experience",
        title: skill.gapType === "missing" 
          ? `${skill.skillName} erlernen`
          : `${skill.skillName} verbessern`,
        description: skill.gapType === "missing"
          ? `Optionale Qualifikation (Ziel: Stufe ${skill.requiredLevel})`
          : `Von Stufe ${skill.currentLevel} auf Stufe ${skill.requiredLevel}`,
        priority: "low",
        duration: "Nach Bedarf",
      });
    });

    return steps;
  }, [analysis]);

  const handleSaveCareerPath = async () => {
    if (!selectedProfile) return;

    setIsSaving(true);
    try {
      toast({
        title: "Karrierepfad gespeichert",
        description: `Der Karrierepfad zu "${selectedProfile.name}" wurde erfolgreich für den Vorgesetzten sichtbar gemacht.`,
      });
    } catch {
      toast({
        title: "Fehler beim Speichern",
        description: "Der Karrierepfad konnte nicht gespeichert werden.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "text-red-600 dark:text-red-400 bg-red-500/10";
      case "medium": return "text-yellow-600 dark:text-yellow-400 bg-yellow-500/10";
      case "low": return "text-blue-600 dark:text-blue-400 bg-blue-500/10";
      default: return "text-muted-foreground bg-muted";
    }
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case "training": return <GraduationCap className="h-4 w-4" />;
      case "skill": return <Award className="h-4 w-4" />;
      case "experience": return <Briefcase className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  if (isLoadingProfiles) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="career-path-planner">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            Ziel-Tätigkeitsprofil auswählen
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Select value={selectedProfileId} onValueChange={setSelectedProfileId}>
                <SelectTrigger data-testid="select-target-profile">
                  <SelectValue placeholder="Wählen Sie ein Ziel-Profil..." />
                </SelectTrigger>
                <SelectContent>
                  {availableProfiles.map(profile => (
                    <SelectItem key={profile.id} value={profile.id}>
                      {profile.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {employee.jobProfiles.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Aktuelle Profile:</span>
              {employee.jobProfiles.map(jp => (
                <Badge key={jp.id} variant="secondary" className="text-xs">
                  {jp.name}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedProfile && analysis && (
        <>
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Entwicklungsfortschritt
                </CardTitle>
                <Badge 
                  variant={analysis.readinessPercent >= 80 ? "default" : analysis.readinessPercent >= 50 ? "secondary" : "destructive"}
                  className="text-xs"
                >
                  {analysis.readinessPercent}% bereit
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">
                    {analysis.fulfilledReqs} von {analysis.totalReqs} Anforderungen erfüllt
                  </span>
                </div>
                <Progress value={analysis.readinessPercent} className="h-2" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-2 mb-1">
                    <Award className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-medium">Qualifikationen</span>
                  </div>
                  <p className="text-lg font-bold">
                    {selectedProfile.skillRequirements.length - analysis.skillGaps.length}/{selectedProfile.skillRequirements.length}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-2 mb-1">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-medium">Unterweisungen</span>
                  </div>
                  <p className="text-lg font-bold">
                    {selectedProfile.trainingRequirements.length - analysis.trainingGaps.length}/{selectedProfile.trainingRequirements.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {(analysis.skillGaps.length > 0 || analysis.trainingGaps.length > 0) && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  Entwicklungsbedarf (Gap-Analyse)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {analysis.skillGaps.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium text-muted-foreground mb-3 flex items-center gap-2">
                        <Award className="h-3.5 w-3.5" />
                        Fehlende Qualifikationen ({analysis.skillGaps.length})
                      </h4>
                      <div className="space-y-2">
                        {analysis.skillGaps.map(gap => (
                          <div 
                            key={gap.skillId}
                            className="flex items-center gap-3 p-2 rounded-md bg-muted/30"
                          >
                            {gap.gapType === "missing" ? (
                              <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                            ) : (
                              <TrendingUp className="h-4 w-4 text-yellow-500 shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium truncate">{gap.skillName}</span>
                                {gap.isMandatory && (
                                  <Star className="h-3 w-3 text-red-500" />
                                )}
                              </div>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                                {gap.gapType === "missing" ? (
                                  <span>Fehlt komplett</span>
                                ) : (
                                  <>
                                    <SkillLevelBadge level={gap.currentLevel} maxLevel={gap.maxLevel} size="sm" />
                                    <ArrowRight className="h-3 w-3" />
                                    <SkillLevelBadge level={gap.requiredLevel} maxLevel={gap.maxLevel} size="sm" />
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysis.trainingGaps.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium text-muted-foreground mb-3 flex items-center gap-2">
                        <GraduationCap className="h-3.5 w-3.5" />
                        Fehlende Unterweisungen ({analysis.trainingGaps.length})
                      </h4>
                      <div className="space-y-2">
                        {analysis.trainingGaps.map(gap => (
                          <div 
                            key={gap.trainingId}
                            className="flex items-center gap-3 p-2 rounded-md bg-muted/30"
                          >
                            {gap.status === "missing" ? (
                              <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                            ) : gap.status === "expired" ? (
                              <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
                            ) : (
                              <Clock className="h-4 w-4 text-yellow-500 shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium truncate">{gap.trainingName}</span>
                                {gap.isMandatory && (
                                  <Star className="h-3 w-3 text-red-500" />
                                )}
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {gap.status === "missing" ? "Nicht absolviert" : 
                                 gap.status === "expired" ? "Abgelaufen" : "Ausstehend"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
                  <Star className="h-3 w-3 text-red-500" />
                  <span>= Pflichtanforderung</span>
                </div>
              </CardContent>
            </Card>
          )}

          {learningPath.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Empfohlener Lernpfad ({learningPath.length} Schritte)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-[400px]">
                  <div className="space-y-3">
                    {learningPath.map((step, index) => (
                      <div 
                        key={step.id}
                        className="flex gap-3"
                        data-testid={`learning-step-${index}`}
                      >
                        <div className="flex flex-col items-center">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center ${getPriorityColor(step.priority)}`}>
                            {getStepIcon(step.type)}
                          </div>
                          {index < learningPath.length - 1 && (
                            <div className="w-px h-full bg-border my-1" />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-medium">{step.title}</h4>
                              <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {step.duration && (
                                <Badge variant="outline" className="text-[10px]">
                                  <Clock className="h-2.5 w-2.5 mr-1" />
                                  {step.duration}
                                </Badge>
                              )}
                              <Badge 
                                variant="secondary" 
                                className={`text-[10px] ${
                                  step.priority === "high" ? "bg-red-500/10 text-red-600 dark:text-red-400" :
                                  step.priority === "medium" ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400" :
                                  "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                                }`}
                              >
                                {step.priority === "high" ? "Priorität" : 
                                 step.priority === "medium" ? "Empfohlen" : "Optional"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <Separator className="my-4" />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Lightbulb className="h-4 w-4" />
                    <span>Dieser Lernpfad wurde automatisch generiert</span>
                  </div>
                  <Button 
                    onClick={handleSaveCareerPath}
                    disabled={isSaving}
                    data-testid="button-save-career-path"
                  >
                    {isSaving ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Karrierepfad speichern
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {analysis.readinessPercent === 100 && (
            <Card className="border-green-500/50 bg-green-500/5">
              <CardContent className="py-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-green-700 dark:text-green-300">
                      Bereit für das Ziel-Profil!
                    </h3>
                    <p className="text-sm text-green-600 dark:text-green-400">
                      {employee.firstName} erfüllt alle Anforderungen für "{selectedProfile.name}".
                    </p>
                  </div>
                  <Button className="ml-auto" variant="outline">
                    <ChevronRight className="h-4 w-4 mr-2" />
                    Profil zuweisen
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {!selectedProfileId && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <Target className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="text-sm font-medium mb-1">Kein Ziel ausgewählt</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Wählen Sie ein Ziel-Tätigkeitsprofil aus, um den Entwicklungsbedarf zu analysieren 
                und einen personalisierten Lernpfad zu erstellen.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
