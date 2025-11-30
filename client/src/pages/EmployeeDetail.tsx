import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import { AchievementBadges } from "@/components/AchievementBadges";
import { StatusBadge } from "@/components/StatusBadge";
import { FitIndicator } from "@/components/FitIndicator";
import { useToast } from "@/hooks/use-toast";
import { useRecentlyVisited } from "@/hooks/useRecentlyVisited";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  ArrowLeft,
  User,
  Briefcase,
  Award,
  GraduationCap,
  Building2,
  Mail,
  Hash,
  Layers,
  Plus,
  Edit2,
  X,
  Loader2,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Calendar,
  CalendarPlus,
  Clock,
  Star,
  Target,
  Bot,
  History,
  ArrowUp,
  ArrowDown,
  Minus,
  Shield,
  ShieldAlert,
  Ban,
  Trash2,
  FileText,
  Upload,
  ExternalLink,
} from "lucide-react";
import { downloadICS, createTrainingEvent } from "@/lib/icsGenerator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Skill, Training, JobProfile, TrainingSession, SessionParticipant } from "@shared/schema";
import { CareerPathPlanner } from "@/components/CareerPathPlanner";

interface EmployeeSkill {
  id: string;
  skillId: string;
  name: string;
  level: number;
  maxLevel: number;
  isVerified: boolean;
  documentUrl?: string | null;
}

interface EmployeeTraining {
  id: string;
  trainingId: string;
  name: string;
  status: "valid" | "expiring" | "expired" | "pending";
  completedAt: string | null;
  expiresAt: string | null;
  documentUrl?: string | null;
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
  skillRequirements: { skillId: string; requiredLevel: number; isMandatory: boolean; skillName?: string }[];
  trainingRequirements: { trainingId: string; isMandatory: boolean; trainingName?: string }[];
}

interface EmployeeRestriction {
  id: string;
  employeeId: string;
  restrictionId: string;
  validFrom: string;
  validUntil: string | null;
  comment: string | null;
  addedBy: string | null;
  addedAt: string;
  restrictionName?: string;
  restrictionDescription?: string;
  isCritical?: boolean;
}

interface Restriction {
  id: string;
  name: string;
  description: string | null;
  isCritical: boolean;
  isActive: boolean;
}

interface AIRecommendation {
  type: "skill" | "training" | "profile";
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  action?: string;
}

interface SkillHistoryEntry {
  id: string;
  skillId: string;
  skillName: string;
  previousLevel: number | null;
  newLevel: number;
  changedAt: string;
  changedBy: string | null;
  reason: string | null;
  source: "manual" | "job_profile" | "training" | "assessment";
}

interface AuditLogEntry {
  id: string;
  userId: string | null;
  targetId: string;
  targetType: string;
  action: string;
  changes: string | null;
  timestamp: string;
}

export default function EmployeeDetail() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/employees/:id");
  const employeeId = params?.id;

  const [activeTab, setActiveTab] = useState("uebersicht");
  const [isAddSkillOpen, setIsAddSkillOpen] = useState(false);
  const [isAddTrainingOpen, setIsAddTrainingOpen] = useState(false);
  const [isAddJobProfileOpen, setIsAddJobProfileOpen] = useState(false);
  const [isEditSkillOpen, setIsEditSkillOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<EmployeeSkill | null>(null);
  const [editSkillLevel, setEditSkillLevel] = useState(1);
  const [newSkillId, setNewSkillId] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState(1);
  const [newTrainingId, setNewTrainingId] = useState("");
  const [newTrainingDate, setNewTrainingDate] = useState("");
  const [newJobProfileId, setNewJobProfileId] = useState("");
  const [newRestriction, setNewRestriction] = useState({ restrictionId: "", validFrom: "", validUntil: "", comment: "" });
  const [editSkillDocumentUrl, setEditSkillDocumentUrl] = useState("");
  const [newTrainingDocumentUrl, setNewTrainingDocumentUrl] = useState("");
  const [selectedRadarProfileId, setSelectedRadarProfileId] = useState<string | null>(null);
  const [isBookSessionOpen, setIsBookSessionOpen] = useState(false);

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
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

  const { data: skillHistory = [] } = useQuery<SkillHistoryEntry[]>({
    queryKey: ["/api/employees", employeeId, "skill-history"],
    enabled: !!employeeId,
  });

  const { data: auditLogs = [] } = useQuery<AuditLogEntry[]>({
    queryKey: ["/api/employees", employeeId, "audit-logs"],
    enabled: !!employeeId,
  });

  const { data: employeeRestrictions = [] } = useQuery<EmployeeRestriction[]>({
    queryKey: ["/api/employees", employeeId, "restrictions"],
    enabled: !!employeeId,
  });

  const { data: allRestrictions = [] } = useQuery<Restriction[]>({
    queryKey: ["/api/restrictions"],
  });

  const { data: costCenters = [] } = useQuery<{ id: string; name: string; code: string; parentId: string | null }[]>({
    queryKey: ["/api/cost-centers"],
  });

  const { data: allTrainingSessions = [] } = useQuery<TrainingSession[]>({
    queryKey: ["/api/training-sessions"],
  });

  const { data: employeeSessionParticipations = [] } = useQuery<SessionParticipant[]>({
    queryKey: ["/api/employees", employeeId, "training-sessions"],
    enabled: !!employeeId,
  });

  const { addVisit } = useRecentlyVisited();

  const addRestrictionMutation = useMutation({
    mutationFn: async (data: { restrictionId: string; validFrom: string; validUntil?: string; comment?: string }) => {
      return apiRequest("POST", `/api/employees/${employeeId}/restrictions`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "restrictions"] });
      toast({ title: "Einschränkung hinzugefügt", description: "Die Einschränkung wurde erfolgreich zugewiesen." });
    },
    onError: () => {
      toast({ title: "Fehler", description: "Die Einschränkung konnte nicht hinzugefügt werden.", variant: "destructive" });
    },
  });

  const deleteRestrictionMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/employee-restrictions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "restrictions"] });
      toast({ title: "Einschränkung entfernt", description: "Die Einschränkung wurde erfolgreich entfernt." });
    },
    onError: () => {
      toast({ title: "Fehler", description: "Die Einschränkung konnte nicht entfernt werden.", variant: "destructive" });
    },
  });

  const addSkillMutation = useMutation({
    mutationFn: async (data: { skillId: string; level: number }) => {
      return apiRequest("POST", `/api/employees/${employeeId}/skills`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "skill-history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "audit-logs"] });
      setIsAddSkillOpen(false);
      setNewSkillId("");
      setNewSkillLevel(1);
      toast({ title: "Qualifikation hinzugefügt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Hinzufügen", variant: "destructive" });
    },
  });

  const updateSkillMutation = useMutation({
    mutationFn: async (data: { employeeSkillId: string; level: number; isVerified?: boolean; documentUrl?: string }) => {
      const payload: { level: number; isVerified?: boolean; verifiedAt?: string; documentUrl?: string } = { level: data.level };
      if (data.isVerified !== undefined) {
        payload.isVerified = data.isVerified;
        payload.verifiedAt = new Date().toISOString();
      }
      if (data.documentUrl) {
        payload.documentUrl = data.documentUrl;
      }
      return apiRequest("PATCH", `/api/employees/${employeeId}/skills/${data.employeeSkillId}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "skill-history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "audit-logs"] });
      setIsEditSkillOpen(false);
      setEditingSkill(null);
      setEditSkillDocumentUrl("");
      toast({ title: "Qualifikation aktualisiert" });
    },
    onError: () => {
      toast({ title: "Fehler beim Aktualisieren", variant: "destructive" });
    },
  });

  const deleteSkillMutation = useMutation({
    mutationFn: async (employeeSkillId: string) => {
      return apiRequest("DELETE", `/api/employees/${employeeId}/skills/${employeeSkillId}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "skill-history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "audit-logs"] });
      toast({ title: "Qualifikation entfernt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Entfernen", variant: "destructive" });
    },
  });

  const addTrainingMutation = useMutation({
    mutationFn: async (data: { trainingId: string; completedAt: string; documentUrl?: string }) => {
      return apiRequest("POST", `/api/employees/${employeeId}/trainings`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "audit-logs"] });
      setIsAddTrainingOpen(false);
      setNewTrainingId("");
      setNewTrainingDate("");
      setNewTrainingDocumentUrl("");
      toast({ title: "Unterweisung hinzugefügt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Hinzufügen", variant: "destructive" });
    },
  });

  const deleteTrainingMutation = useMutation({
    mutationFn: async (employeeTrainingId: string) => {
      return apiRequest("DELETE", `/api/employees/${employeeId}/trainings/${employeeTrainingId}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "audit-logs"] });
      toast({ title: "Unterweisung entfernt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Entfernen", variant: "destructive" });
    },
  });

  const bookSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      return apiRequest("POST", `/api/training-sessions/${sessionId}/participants`, { employeeId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "training-sessions"] });
      toast({ title: "Schulungstermin gebucht" });
      setIsBookSessionOpen(false);
    },
    onError: () => {
      toast({ title: "Fehler beim Buchen", variant: "destructive" });
    },
  });

  const cancelSessionMutation = useMutation({
    mutationFn: async (participationId: string) => {
      return apiRequest("DELETE", `/api/session-participants/${participationId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId, "training-sessions"] });
      toast({ title: "Buchung storniert" });
    },
    onError: () => {
      toast({ title: "Fehler beim Stornieren", variant: "destructive" });
    },
  });

  const addJobProfileMutation = useMutation({
    mutationFn: async (data: { jobProfileId: string }) => {
      return apiRequest("POST", `/api/employees/${employeeId}/job-profiles`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      setIsAddJobProfileOpen(false);
      setNewJobProfileId("");
      toast({ title: "Tätigkeitsprofil zugewiesen" });
    },
    onError: () => {
      toast({ title: "Fehler beim Zuweisen", variant: "destructive" });
    },
  });

  const deleteJobProfileMutation = useMutation({
    mutationFn: async (employeeJobProfileId: string) => {
      return apiRequest("DELETE", `/api/employees/${employeeId}/job-profiles/${employeeJobProfileId}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({ title: "Tätigkeitsprofil entfernt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Entfernen", variant: "destructive" });
    },
  });

  const handleOpenEditSkill = (skill: EmployeeSkill) => {
    setEditingSkill(skill);
    setEditSkillLevel(skill.level);
    setIsEditSkillOpen(true);
  };

  const employee = employees.find(e => e.id === employeeId);

  useEffect(() => {
    if (employee) {
      addVisit({
        id: employee.id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        personnelNumber: employee.personnelNumber,
        costCenterName: employee.costCenter || undefined,
      });
    }
  }, [employee?.id, addVisit]);

  const effectiveRadarProfileId = selectedRadarProfileId || employee?.jobProfiles[0]?.jobProfileId || null;
  const selectedRadarProfile = effectiveRadarProfileId 
    ? jobProfiles.find(jp => jp.id === effectiveRadarProfileId) 
    : null;

  const radarChartData = useMemo(() => {
    if (!employee || !selectedRadarProfile?.skillRequirements || selectedRadarProfile.skillRequirements.length === 0) {
      return [];
    }

    return selectedRadarProfile.skillRequirements.map(req => {
      const skill = skills.find(s => s.id === req.skillId);
      const employeeSkill = employee.skills.find(es => es.skillId === req.skillId);
      const skillName = skill?.name || req.skillName || "Unbekannt";
      const shortName = skillName.length > 15 ? skillName.substring(0, 12) + "..." : skillName;
      
      return {
        skill: shortName,
        fullName: skillName,
        istLevel: employeeSkill?.level || 0,
        sollLevel: req.requiredLevel,
        maxLevel: skill?.maxLevel || 5,
        gap: req.requiredLevel - (employeeSkill?.level || 0),
      };
    });
  }, [selectedRadarProfile, employee, skills]);

  if (!employee) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="page-employee-detail-loading">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const availableSkills = skills.filter(
    s => !employee.skills.some(es => es.skillId === s.id)
  );
  const availableTrainings = trainings.filter(
    t => !employee.trainings.some(et => et.trainingId === t.id)
  );
  const availableJobProfiles = jobProfiles.filter(
    jp => !employee.jobProfiles.some(ejp => ejp.jobProfileId === jp.id)
  );

  const now = new Date();
  const upcomingSessionIds = new Set(employeeSessionParticipations.map(p => p.sessionId));
  const upcomingSessions = allTrainingSessions
    .filter(s => new Date(s.scheduledDate) >= now && upcomingSessionIds.has(s.id))
    .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
  
  const availableSessions = allTrainingSessions
    .filter(s => new Date(s.scheduledDate) >= now && !upcomingSessionIds.has(s.id) && s.status === "scheduled")
    .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());

  const calculateProfileFit = (profile: ExtendedJobProfile): number => {
    if (!profile.skillRequirements || profile.skillRequirements.length === 0) return 100;
    
    let fulfilled = 0;
    let total = profile.skillRequirements.length;
    
    profile.skillRequirements.forEach(req => {
      const empSkill = employee.skills.find(s => s.skillId === req.skillId);
      if (empSkill && empSkill.level >= req.requiredLevel) {
        fulfilled++;
      }
    });
    
    return Math.round((fulfilled / total) * 100);
  };

  const generateAIRecommendations = (): AIRecommendation[] => {
    const recommendations: AIRecommendation[] = [];

    const expiringTrainings = employee.trainings.filter(t => t.status === "expiring");
    const expiredTrainings = employee.trainings.filter(t => t.status === "expired");

    if (expiredTrainings.length > 0) {
      recommendations.push({
        type: "training",
        title: "Abgelaufene Unterweisungen erneuern",
        description: `${expiredTrainings.length} Unterweisung(en) sind abgelaufen und müssen dringend erneuert werden: ${expiredTrainings.map(t => t.name).join(", ")}`,
        priority: "high",
        action: "Unterweisungen planen",
      });
    }

    if (expiringTrainings.length > 0) {
      recommendations.push({
        type: "training",
        title: "Unterweisungen bald fällig",
        description: `${expiringTrainings.length} Unterweisung(en) laufen demnächst ab: ${expiringTrainings.map(t => t.name).join(", ")}`,
        priority: "medium",
        action: "Termine planen",
      });
    }

    employee.jobProfiles.forEach(ejp => {
      const profile = jobProfiles.find(jp => jp.id === ejp.jobProfileId);
      if (profile?.skillRequirements) {
        profile.skillRequirements.forEach(req => {
          const empSkill = employee.skills.find(s => s.skillId === req.skillId);
          if (!empSkill) {
            const skillInfo = skills.find(s => s.id === req.skillId);
            recommendations.push({
              type: "skill",
              title: `Fehlende Qualifikation: ${skillInfo?.name || req.skillId}`,
              description: `Für das Profil "${profile.name}" wird diese Qualifikation benötigt (mindestens Level ${req.requiredLevel})`,
              priority: req.isMandatory ? "high" : "medium",
              action: "Qualifikation hinzufügen",
            });
          } else if (empSkill.level < req.requiredLevel) {
            recommendations.push({
              type: "skill",
              title: `Qualifikation verbessern: ${empSkill.name}`,
              description: `Aktuelles Level ${empSkill.level}/${empSkill.maxLevel}, benötigt wird Level ${req.requiredLevel} für "${profile.name}"`,
              priority: req.isMandatory ? "high" : "low",
              action: "Level erhöhen",
            });
          }
        });
      }
    });

    const unverifiedSkills = employee.skills.filter(s => !s.isVerified);
    if (unverifiedSkills.length > 0) {
      recommendations.push({
        type: "skill",
        title: "Selbst gemeldete Qualifikationen verifizieren",
        description: `${unverifiedSkills.length} Qualifikation(en) sind noch nicht durch einen Vorgesetzten bestätigt`,
        priority: "low",
        action: "Qualifikationen prüfen",
      });
    }

    return recommendations.slice(0, 5);
  };

  const aiRecommendations = generateAIRecommendations();

  const getStatusCounts = () => {
    const validTrainings = employee.trainings.filter(t => t.status === "valid").length;
    const expiringTrainings = employee.trainings.filter(t => t.status === "expiring").length;
    const expiredTrainings = employee.trainings.filter(t => t.status === "expired").length;
    const pendingTrainings = employee.trainings.filter(t => t.status === "pending").length;
    return { valid: validTrainings, expiring: expiringTrainings, expired: expiredTrainings, pending: pendingTrainings };
  };

  const statusCounts = getStatusCounts();

  const hasSkillGaps = radarChartData.some(d => d.gap > 0);

  const overallFit = (() => {
    if (employee.jobProfiles.length === 0) return 0;
    
    let totalRequirements = 0;
    let fulfilledRequirements = 0;

    employee.jobProfiles.forEach(jp => {
      const profile = jobProfiles.find(p => p.id === jp.jobProfileId);
      if (!profile) return;

      profile.skillRequirements?.forEach(req => {
        totalRequirements++;
        const empSkill = employee.skills.find(s => s.skillId === req.skillId);
        if (empSkill && empSkill.level >= req.requiredLevel) {
          fulfilledRequirements++;
        }
      });

      profile.trainingRequirements?.forEach(req => {
        totalRequirements++;
        const empTraining = employee.trainings.find(t => t.trainingId === req.trainingId);
        if (empTraining && (empTraining.status === "valid" || empTraining.status === "expiring")) {
          fulfilledRequirements++;
        }
      });
    });

    return totalRequirements > 0 ? Math.round((fulfilledRequirements / totalRequirements) * 100) : 100;
  })();

  const getCostCenterHierarchy = () => {
    if (!employee?.costCenterId) return [];
    
    const hierarchy: { id: string; name: string }[] = [];
    let currentId: string | null = employee.costCenterId;
    
    while (currentId) {
      const cc = costCenters.find(c => c.id === currentId);
      if (cc) {
        hierarchy.unshift({ id: cc.id, name: cc.name });
        currentId = cc.parentId;
      } else {
        break;
      }
    }
    
    return hierarchy;
  };

  const costCenterHierarchy = getCostCenterHierarchy();

  return (
    <div className="space-y-6" data-testid="page-employee-detail">
      <Breadcrumb data-testid="breadcrumb-employee">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/employees">Mitarbeiter</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {costCenterHierarchy.map((cc) => (
            <span key={cc.id} className="contents">
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={`/cost-centers?selected=${cc.id}`}>{cc.name}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </span>
          ))}
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{employee.firstName} {employee.lastName}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/employees")}
          data-testid="button-back-to-employees"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold">Mitarbeiter-Akte</h1>
          <p className="text-sm text-muted-foreground">
            Detailansicht und Verwaltung
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <EmployeeAvatar
                firstName={employee.firstName}
                lastName={employee.lastName}
                size="lg"
              />
              <h2 className="text-xl font-semibold mt-4">
                {employee.firstName} {employee.lastName}
              </h2>
              <p className="text-sm text-muted-foreground font-mono">
                {employee.personnelNumber}
              </p>
              <Badge
                variant={employee.isActive ? "default" : "secondary"}
                className="mt-2"
              >
                {employee.isActive ? "Aktiv" : "Inaktiv"}
              </Badge>
              
              <div className="mt-4">
                <AchievementBadges 
                  employee={employee} 
                  overallFitPercent={overallFit} 
                  compact 
                />
              </div>
            </div>

            <Separator className="my-6" />

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Kostenstelle</p>
                  <p className="text-sm font-medium">{employee.costCenter || "-"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Abteilung</p>
                  <p className="text-sm font-medium">{employee.department || "-"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">E-Mail</p>
                  <p className="text-sm font-medium">{employee.email || "-"}</p>
                </div>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <Award className="h-5 w-5 mx-auto text-blue-500" />
                <p className="text-2xl font-bold mt-1">{employee.skills.length}</p>
                <p className="text-xs text-muted-foreground">Qualifikationen</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <GraduationCap className="h-5 w-5 mx-auto text-cyan-500" />
                <p className="text-2xl font-bold mt-1">{employee.trainings.length}</p>
                <p className="text-xs text-muted-foreground">Unterweisungen</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <Layers className="h-5 w-5 mx-auto text-purple-500" />
                <p className="text-2xl font-bold mt-1">{employee.jobProfiles.length}</p>
                <p className="text-xs text-muted-foreground">Tätigkeitsprofile</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <CheckCircle className="h-5 w-5 mx-auto text-green-500" />
                <p className="text-2xl font-bold mt-1">{statusCounts.valid}</p>
                <p className="text-xs text-muted-foreground">Gültige Unterw.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          {aiRecommendations.length > 0 && (
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="flex flex-row items-center gap-2 pb-2">
                <div className="p-2 rounded-md bg-primary/10">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">KI-Empfehlungen</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Basierend auf Profil-Anforderungen und Status
                  </p>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="space-y-3">
                  {aiRecommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3 rounded-lg bg-background border"
                    >
                      <div className={`p-1.5 rounded-md ${
                        rec.priority === "high" ? "bg-red-500/10" :
                        rec.priority === "medium" ? "bg-yellow-500/10" : "bg-green-500/10"
                      }`}>
                        {rec.type === "skill" ? (
                          <Award className={`h-4 w-4 ${
                            rec.priority === "high" ? "text-red-600" :
                            rec.priority === "medium" ? "text-yellow-600" : "text-green-600"
                          }`} />
                        ) : rec.type === "training" ? (
                          <GraduationCap className={`h-4 w-4 ${
                            rec.priority === "high" ? "text-red-600" :
                            rec.priority === "medium" ? "text-yellow-600" : "text-green-600"
                          }`} />
                        ) : (
                          <Layers className={`h-4 w-4 ${
                            rec.priority === "high" ? "text-red-600" :
                            rec.priority === "medium" ? "text-yellow-600" : "text-green-600"
                          }`} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{rec.title}</p>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${
                              rec.priority === "high" ? "border-red-500/50 text-red-600" :
                              rec.priority === "medium" ? "border-yellow-500/50 text-yellow-600" :
                              "border-green-500/50 text-green-600"
                            }`}
                          >
                            {rec.priority === "high" ? "Dringend" : rec.priority === "medium" ? "Mittel" : "Niedrig"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {rec.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <CardHeader className="pb-0">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="uebersicht" data-testid="tab-overview">
                    <Target className="h-4 w-4 mr-2" />
                    Übersicht
                  </TabsTrigger>
                  <TabsTrigger value="qualifikationen" data-testid="tab-skills">
                    <Award className="h-4 w-4 mr-2" />
                    Qualifikationen ({employee.skills.length})
                  </TabsTrigger>
                  <TabsTrigger value="unterweisungen" data-testid="tab-trainings">
                    <GraduationCap className="h-4 w-4 mr-2" />
                    Unterweisungen ({employee.trainings.length})
                  </TabsTrigger>
                  <TabsTrigger value="profile" data-testid="tab-profiles">
                    <Layers className="h-4 w-4 mr-2" />
                    Tätigkeitsprofile ({employee.jobProfiles.length})
                  </TabsTrigger>
                  <TabsTrigger value="entwicklung" data-testid="tab-development">
                    <History className="h-4 w-4 mr-2" />
                    Entwicklung ({skillHistory.length})
                  </TabsTrigger>
                  <TabsTrigger value="historie" data-testid="tab-audit-history">
                    <Clock className="h-4 w-4 mr-2" />
                    Historie ({auditLogs.length})
                  </TabsTrigger>
                  <TabsTrigger value="karriere" data-testid="tab-career">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Karrierepfad
                  </TabsTrigger>
                  <TabsTrigger value="einschraenkungen" data-testid="tab-restrictions" className="text-amber-600 dark:text-amber-400">
                    <ShieldAlert className="h-4 w-4 mr-2" />
                    Einschränkungen {employeeRestrictions.length > 0 && `(${employeeRestrictions.length})`}
                  </TabsTrigger>
                </TabsList>
              </CardHeader>

              <CardContent className="pt-6">
                <TabsContent value="uebersicht" className="mt-0 space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-lg border bg-green-500/5 border-green-500/20">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-green-700 dark:text-green-400">Gültig</span>
                      </div>
                      <p className="text-2xl font-bold">{statusCounts.valid}</p>
                    </div>
                    <div className="p-4 rounded-lg border bg-yellow-500/5 border-yellow-500/20">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="h-4 w-4 text-yellow-600" />
                        <span className="text-sm font-medium text-yellow-700 dark:text-yellow-400">Läuft ab</span>
                      </div>
                      <p className="text-2xl font-bold">{statusCounts.expiring}</p>
                    </div>
                    <div className="p-4 rounded-lg border bg-red-500/5 border-red-500/20">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <span className="text-sm font-medium text-red-700 dark:text-red-400">Abgelaufen</span>
                      </div>
                      <p className="text-2xl font-bold">{statusCounts.expired}</p>
                    </div>
                    <div className="p-4 rounded-lg border bg-muted/50">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Ausstehend</span>
                      </div>
                      <p className="text-2xl font-bold">{statusCounts.pending}</p>
                    </div>
                  </div>

                  {employee.jobProfiles.length > 0 && radarChartData.length > 0 && (
                    <div className="p-4 rounded-lg border" data-testid="skill-radar-chart">
                      <div className="flex items-center justify-between gap-4 mb-4">
                        <div className="flex items-center gap-2">
                          <Target className="h-5 w-5 text-primary" />
                          <h3 className="text-sm font-medium">Skill-Vergleich: Ist vs. Soll</h3>
                          {hasSkillGaps && (
                            <Badge variant="outline" className="text-xs bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/30">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Lücken vorhanden
                            </Badge>
                          )}
                        </div>
                        {employee.jobProfiles.length > 1 && (
                          <Select
                            value={effectiveRadarProfileId || ""}
                            onValueChange={(value) => setSelectedRadarProfileId(value)}
                          >
                            <SelectTrigger className="w-[220px]" data-testid="select-radar-profile">
                              <SelectValue placeholder="Profil auswählen" />
                            </SelectTrigger>
                            <SelectContent>
                              {employee.jobProfiles.map((ejp) => (
                                <SelectItem key={ejp.jobProfileId} value={ejp.jobProfileId}>
                                  {ejp.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                      <div className="h-[320px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarChartData}>
                            <PolarGrid strokeDasharray="3 3" className="stroke-muted-foreground/30" />
                            <PolarAngleAxis 
                              dataKey="skill" 
                              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                              tickLine={false}
                            />
                            <PolarRadiusAxis 
                              angle={90} 
                              domain={[0, 5]} 
                              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                              tickCount={6}
                              axisLine={false}
                            />
                            <Radar
                              name="Soll-Level"
                              dataKey="sollLevel"
                              stroke="hsl(var(--primary))"
                              fill="transparent"
                              strokeWidth={2}
                              strokeDasharray="5 5"
                            />
                            <Radar
                              name="Ist-Level"
                              dataKey="istLevel"
                              stroke="hsl(142, 76%, 36%)"
                              fill="hsl(142, 76%, 36%)"
                              fillOpacity={0.3}
                              strokeWidth={2}
                            />
                            <Legend 
                              wrapperStyle={{ fontSize: 12 }}
                              iconType="line"
                            />
                            <Tooltip
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  const data = payload[0].payload;
                                  return (
                                    <div className="bg-popover border rounded-md p-3 shadow-lg">
                                      <p className="font-medium text-sm mb-1">{data.fullName}</p>
                                      <div className="space-y-1 text-xs">
                                        <div className="flex items-center gap-2">
                                          <div className="h-2 w-2 rounded-full bg-green-500" />
                                          <span>Ist-Level: {data.istLevel}/{data.maxLevel}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <div className="h-2 w-2 rounded-full bg-primary" />
                                          <span>Soll-Level: {data.sollLevel}/{data.maxLevel}</span>
                                        </div>
                                        {data.gap > 0 && (
                                          <div className="flex items-center gap-2 text-yellow-600 dark:text-yellow-400">
                                            <AlertTriangle className="h-3 w-3" />
                                            <span>Lücke: {data.gap} Level</span>
                                          </div>
                                        )}
                                        {data.gap <= 0 && (
                                          <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                                            <CheckCircle className="h-3 w-3" />
                                            <span>Anforderung erfüllt</span>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {radarChartData.filter(d => d.gap > 0).map((item, idx) => (
                          <Badge 
                            key={idx} 
                            variant="outline" 
                            className="text-xs bg-red-500/5 text-red-700 dark:text-red-400 border-red-500/30"
                          >
                            <TrendingUp className="h-3 w-3 mr-1" />
                            {item.fullName}: +{item.gap} Level benötigt
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {employee.jobProfiles.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium mb-3">Zugewiesene Tätigkeitsprofile</h3>
                      <div className="space-y-3">
                        {employee.jobProfiles.map(ejp => {
                          const profile = jobProfiles.find(jp => jp.id === ejp.jobProfileId);
                          const fit = profile ? calculateProfileFit(profile) : 0;
                          return (
                            <div
                              key={ejp.id}
                              className="p-4 rounded-lg border flex items-center justify-between"
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-2 rounded-md bg-purple-500/10">
                                  <Layers className="h-4 w-4 text-purple-600" />
                                </div>
                                <div>
                                  <p className="font-medium">{ejp.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {profile?.skillRequirements?.length || 0} Skills, {profile?.trainingRequirements?.length || 0} Unterweisungen
                                  </p>
                                </div>
                              </div>
                              <FitIndicator percentage={fit} size="sm" />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="qualifikationen" className="mt-0 space-y-4">
                  <div className="flex justify-end">
                    <Button onClick={() => setIsAddSkillOpen(true)} data-testid="button-add-skill">
                      <Plus className="h-4 w-4 mr-2" />
                      Qualifikation hinzufügen
                    </Button>
                  </div>
                  
                  {employee.skills.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Keine Qualifikationen zugewiesen
                    </div>
                  ) : (
                    <div className="grid gap-3">
                      {employee.skills.map(skill => (
                        <div
                          key={skill.id}
                          className="p-4 rounded-lg border flex items-center justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-md bg-blue-500/10">
                              <Award className="h-4 w-4 text-blue-600" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium">{skill.name}</p>
                                {skill.isVerified ? (
                                  <Badge variant="outline" className="text-[10px] border-green-500/50 text-green-600">
                                    <CheckCircle className="h-2.5 w-2.5 mr-1" />
                                    Verifiziert
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-[10px]">
                                    Selbst gemeldet
                                  </Badge>
                                )}
                                {skill.documentUrl && skill.documentUrl.trim() !== '' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 px-2"
                                    onClick={() => {
                                      if (skill.documentUrl) {
                                        window.open(skill.documentUrl, '_blank');
                                      }
                                    }}
                                    title="Qualifikationsnachweis anzeigen"
                                    data-testid={`button-view-skill-document-${skill.id}`}
                                  >
                                    <FileText className="h-3.5 w-3.5 text-blue-600" />
                                    <ExternalLink className="h-2.5 w-2.5 ml-0.5 text-blue-600" />
                                  </Button>
                                )}
                              </div>
                              <SkillLevelBadge level={skill.level} maxLevel={skill.maxLevel} />
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenEditSkill(skill)}
                              data-testid={`button-edit-skill-${skill.id}`}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteSkillMutation.mutate(skill.id)}
                              data-testid={`button-delete-skill-${skill.id}`}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="unterweisungen" className="mt-0 space-y-4">
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsBookSessionOpen(true)} data-testid="button-book-session">
                      <Calendar className="h-4 w-4 mr-2" />
                      Schulungstermin buchen
                    </Button>
                    <Button onClick={() => setIsAddTrainingOpen(true)} data-testid="button-add-training">
                      <Plus className="h-4 w-4 mr-2" />
                      Unterweisung hinzufügen
                    </Button>
                  </div>

                  {upcomingSessions.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        Geplante Schulungstermine
                      </h4>
                      <div className="grid gap-2">
                        {upcomingSessions.map(session => {
                          const training = trainings.find(t => t.id === session.trainingId);
                          const participation = employeeSessionParticipations.find(p => p.sessionId === session.id);
                          return (
                            <div
                              key={session.id}
                              className="p-3 rounded-lg border bg-blue-50/50 dark:bg-blue-950/20 flex items-center justify-between"
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-2 rounded-md bg-blue-500/10">
                                  <Calendar className="h-4 w-4 text-blue-600" />
                                </div>
                                <div>
                                  <p className="font-medium text-sm">{session.title}</p>
                                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span>{new Date(session.scheduledDate).toLocaleDateString("de-DE")} • {session.startTime}</span>
                                    {session.location && <span>• {session.location}</span>}
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    {training?.name}
                                  </p>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => participation && cancelSessionMutation.mutate(participation.id)}
                                data-testid={`button-cancel-session-${session.id}`}
                              >
                                <X className="h-4 w-4 mr-1" />
                                Stornieren
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  {employee.trainings.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Keine Unterweisungen zugewiesen
                    </div>
                  ) : (
                    <div className="grid gap-3">
                      {employee.trainings.map(training => (
                        <div
                          key={training.id}
                          className="p-4 rounded-lg border flex items-center justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-md bg-cyan-500/10">
                              <GraduationCap className="h-4 w-4 text-cyan-600" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium">{training.name}</p>
                                {training.documentUrl && training.documentUrl.trim() !== '' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 px-2"
                                    onClick={() => {
                                      if (training.documentUrl) {
                                        window.open(training.documentUrl, '_blank');
                                      }
                                    }}
                                    title="Unterweisungsnachweis anzeigen"
                                    data-testid={`button-view-training-document-${training.id}`}
                                  >
                                    <FileText className="h-3.5 w-3.5 text-cyan-600" />
                                    <ExternalLink className="h-2.5 w-2.5 ml-0.5 text-cyan-600" />
                                  </Button>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <StatusBadge status={training.status} />
                                {training.expiresAt && (
                                  <span className="text-xs text-muted-foreground">
                                    Ablauf: {new Date(training.expiresAt).toLocaleDateString("de-DE")}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            {training.expiresAt && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  const event = createTrainingEvent(
                                    training.name,
                                    `${employee.firstName} ${employee.lastName}`,
                                    training.expiresAt!
                                  );
                                  downloadICS(event, `${training.name.replace(/[^a-zA-Z0-9]/g, '_')}_Erinnerung.ics`);
                                }}
                                title="Zum Kalender hinzufügen"
                                data-testid={`button-calendar-training-${training.id}`}
                              >
                                <CalendarPlus className="h-4 w-4 text-cyan-600" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteTrainingMutation.mutate(training.id)}
                              data-testid={`button-delete-training-${training.id}`}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="profile" className="mt-0 space-y-4">
                  <div className="flex justify-end">
                    <Button onClick={() => setIsAddJobProfileOpen(true)} data-testid="button-add-profile">
                      <Plus className="h-4 w-4 mr-2" />
                      Tätigkeitsprofil zuweisen
                    </Button>
                  </div>
                  
                  {employee.jobProfiles.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Keine Tätigkeitsprofile zugewiesen
                    </div>
                  ) : (
                    <div className="grid gap-3">
                      {employee.jobProfiles.map(ejp => {
                        const profile = jobProfiles.find(jp => jp.id === ejp.jobProfileId);
                        const fit = profile ? calculateProfileFit(profile) : 0;
                        return (
                          <div
                            key={ejp.id}
                            className="p-4 rounded-lg border"
                          >
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="p-2 rounded-md bg-purple-500/10">
                                  <Layers className="h-4 w-4 text-purple-600" />
                                </div>
                                <div>
                                  <p className="font-medium">{ejp.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    Profilerfüllung: {fit}%
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <FitIndicator percentage={fit} size="sm" />
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => deleteJobProfileMutation.mutate(ejp.id)}
                                  data-testid={`button-delete-profile-${ejp.id}`}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                            
                            {profile?.skillRequirements && profile.skillRequirements.length > 0 && (
                              <div className="space-y-2">
                                <p className="text-xs font-medium text-muted-foreground">Skill-Anforderungen</p>
                                <div className="flex flex-wrap gap-2">
                                  {profile.skillRequirements.map((req, idx) => {
                                    const empSkill = employee.skills.find(s => s.skillId === req.skillId);
                                    const fulfilled = empSkill && empSkill.level >= req.requiredLevel;
                                    const skillName = req.skillName || skills.find(s => s.id === req.skillId)?.name || req.skillId;
                                    return (
                                      <Badge
                                        key={idx}
                                        variant="outline"
                                        className={`text-xs ${
                                          fulfilled
                                            ? "border-green-500/50 bg-green-500/10 text-green-700"
                                            : "border-red-500/50 bg-red-500/10 text-red-700"
                                        }`}
                                      >
                                        {fulfilled ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertTriangle className="h-3 w-3 mr-1" />}
                                        {skillName} (Level {req.requiredLevel})
                                      </Badge>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="entwicklung" className="mt-0 space-y-4">
                  <div>
                    <h3 className="text-sm font-medium mb-3">Qualifikations-Entwicklung</h3>
                    <p className="text-xs text-muted-foreground mb-4">
                      Übersicht aller Änderungen an den Qualifikationen dieses Mitarbeiters
                    </p>
                  </div>
                  
                  {skillHistory.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Noch keine Entwicklungshistorie vorhanden
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {skillHistory.map(entry => {
                        const levelChange = entry.previousLevel !== null 
                          ? entry.newLevel - entry.previousLevel 
                          : null;
                        return (
                          <div
                            key={entry.id}
                            className="p-4 rounded-lg border"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3">
                                <div className={`p-2 rounded-md ${
                                  entry.previousLevel === null 
                                    ? "bg-green-500/10" 
                                    : levelChange && levelChange > 0 
                                      ? "bg-blue-500/10" 
                                      : levelChange && levelChange < 0 
                                        ? "bg-red-500/10" 
                                        : "bg-muted"
                                }`}>
                                  {entry.previousLevel === null ? (
                                    <Plus className="h-4 w-4 text-green-600" />
                                  ) : levelChange && levelChange > 0 ? (
                                    <ArrowUp className="h-4 w-4 text-blue-600" />
                                  ) : levelChange && levelChange < 0 ? (
                                    <ArrowDown className="h-4 w-4 text-red-600" />
                                  ) : (
                                    <Minus className="h-4 w-4 text-muted-foreground" />
                                  )}
                                </div>
                                <div>
                                  <p className="font-medium">{entry.skillName}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    {entry.previousLevel !== null ? (
                                      <>
                                        <SkillLevelBadge level={entry.previousLevel} maxLevel={5} size="sm" />
                                        <span className="text-xs text-muted-foreground">→</span>
                                        <SkillLevelBadge level={entry.newLevel} maxLevel={5} size="sm" />
                                      </>
                                    ) : (
                                      <>
                                        <Badge variant="outline" className="text-[10px] border-green-500/50 text-green-600">
                                          Neu hinzugefügt
                                        </Badge>
                                        <SkillLevelBadge level={entry.newLevel} maxLevel={5} size="sm" />
                                      </>
                                    )}
                                  </div>
                                  {entry.reason && (
                                    <p className="text-xs text-muted-foreground mt-2">
                                      {entry.reason}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-muted-foreground">
                                  {new Date(entry.changedAt).toLocaleDateString("de-DE", {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </p>
                                <Badge variant="outline" className="text-[10px] mt-1">
                                  {entry.source === "manual" ? "Manuell" 
                                    : entry.source === "job_profile" ? "Tätigkeitsprofil"
                                    : entry.source === "training" ? "Schulung"
                                    : "Bewertung"}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="historie" className="mt-0 space-y-4">
                  <div>
                    <h3 className="text-sm font-medium mb-3">Änderungshistorie</h3>
                    <p className="text-xs text-muted-foreground mb-4">
                      Chronologische Übersicht aller Änderungen an diesem Mitarbeiter für Compliance-Zwecke
                    </p>
                  </div>
                  
                  {auditLogs.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Noch keine Änderungshistorie vorhanden
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {auditLogs.map(log => {
                        let changes: Record<string, unknown> = {};
                        try {
                          changes = log.changes ? JSON.parse(log.changes) : {};
                        } catch {
                          changes = {};
                        }
                        
                        const getActionLabel = (action: string) => {
                          switch (action) {
                            case "create": return "Hinzugefügt";
                            case "update": return "Geändert";
                            case "delete": return "Entfernt";
                            default: return action;
                          }
                        };
                        
                        const getTypeLabel = (type: string) => {
                          switch (type) {
                            case "employee_skill": return "Qualifikation";
                            case "employee_training": return "Unterweisung";
                            case "employee_job_profile": return "Tätigkeitsprofil";
                            default: return type;
                          }
                        };
                        
                        const getActionIcon = (action: string) => {
                          switch (action) {
                            case "create": return <Plus className="h-4 w-4 text-green-600" />;
                            case "update": return <Edit2 className="h-4 w-4 text-blue-600" />;
                            case "delete": return <X className="h-4 w-4 text-red-600" />;
                            default: return <History className="h-4 w-4 text-muted-foreground" />;
                          }
                        };
                        
                        const getActionColor = (action: string) => {
                          switch (action) {
                            case "create": return "bg-green-500/10";
                            case "update": return "bg-blue-500/10";
                            case "delete": return "bg-red-500/10";
                            default: return "bg-muted";
                          }
                        };
                        
                        const formatChanges = () => {
                          const parts: string[] = [];
                          
                          if (changes.skillName || changes.trainingName) {
                            parts.push(`"${changes.skillName || changes.trainingName}"`);
                          }
                          
                          if (log.action === "update") {
                            if (changes.previousLevel !== undefined && changes.newLevel !== undefined) {
                              parts.push(`Level von ${changes.previousLevel} auf ${changes.newLevel}`);
                            }
                            if (changes.previousVerified !== undefined && changes.newVerified !== undefined) {
                              parts.push(changes.newVerified ? "verifiziert" : "Verifizierung entfernt");
                            }
                          } else if (log.action === "create" && changes.level !== undefined) {
                            parts.push(`mit Level ${changes.level}`);
                          }
                          
                          return parts.join(" ");
                        };
                        
                        return (
                          <div
                            key={log.id}
                            className="p-4 rounded-lg border"
                            data-testid={`audit-log-entry-${log.id}`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3">
                                <div className={`p-2 rounded-md ${getActionColor(log.action)}`}>
                                  {getActionIcon(log.action)}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium">{getTypeLabel(log.targetType)}</p>
                                    <Badge 
                                      variant="outline" 
                                      className={`text-[10px] ${
                                        log.action === "create" ? "border-green-500/50 text-green-600" :
                                        log.action === "update" ? "border-blue-500/50 text-blue-600" :
                                        log.action === "delete" ? "border-red-500/50 text-red-600" :
                                        ""
                                      }`}
                                    >
                                      {getActionLabel(log.action)}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {formatChanges()}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-muted-foreground">
                                  {new Date(log.timestamp).toLocaleDateString("de-DE", {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </p>
                                {log.userId && (
                                  <Badge variant="outline" className="text-[10px] mt-1">
                                    {log.userId}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="karriere" className="mt-0">
                  <CareerPathPlanner employee={employee} />
                </TabsContent>

                <TabsContent value="einschraenkungen" className="mt-0">
                  <div className="space-y-6">
                    <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/5">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                        <h3 className="font-semibold text-amber-700 dark:text-amber-300">
                          Geschützter Bereich - HR / Arbeitssicherheit
                        </h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Dieser Bereich enthält vertrauliche medizinische und rechtliche Einschränkungen. 
                        Nur HR-Personal und Arbeitssicherheitsbeauftragte haben Zugriff.
                      </p>
                    </div>

                    {employeeRestrictions.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Shield className="h-12 w-12 mx-auto mb-3 opacity-30" />
                        <p>Keine Einschränkungen dokumentiert</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {employeeRestrictions.map((restriction) => {
                          const isExpired = restriction.validUntil && new Date(restriction.validUntil) < new Date();
                          const isActive = !isExpired && new Date(restriction.validFrom) <= new Date();
                          
                          return (
                            <div
                              key={restriction.id}
                              className={`p-4 rounded-lg border ${
                                restriction.isCritical 
                                  ? "border-red-500/30 bg-red-500/5" 
                                  : "border-amber-500/30 bg-amber-500/5"
                              } ${isExpired ? "opacity-50" : ""}`}
                              data-testid={`restriction-${restriction.id}`}
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-3">
                                  {restriction.isCritical ? (
                                    <ShieldAlert className="h-5 w-5 text-red-500 mt-0.5" />
                                  ) : (
                                    <Shield className="h-5 w-5 text-amber-500 mt-0.5" />
                                  )}
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{restriction.restrictionName}</span>
                                      {restriction.isCritical && (
                                        <Badge variant="destructive" className="text-xs">Kritisch</Badge>
                                      )}
                                      {isExpired && (
                                        <Badge variant="secondary" className="text-xs">Abgelaufen</Badge>
                                      )}
                                      {isActive && !isExpired && (
                                        <Badge variant="default" className="text-xs bg-amber-500">Aktiv</Badge>
                                      )}
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {restriction.restrictionDescription}
                                    </p>
                                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                      <span>Gültig ab: {new Date(restriction.validFrom).toLocaleDateString("de-DE")}</span>
                                      {restriction.validUntil && (
                                        <span>Bis: {new Date(restriction.validUntil).toLocaleDateString("de-DE")}</span>
                                      )}
                                      {restriction.addedBy && (
                                        <span>Erfasst von: {restriction.addedBy}</span>
                                      )}
                                    </div>
                                    {restriction.comment && (
                                      <p className="text-sm mt-2 italic text-muted-foreground">
                                        "{restriction.comment}"
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => deleteRestrictionMutation.mutate(restriction.id)}
                                  disabled={deleteRestrictionMutation.isPending}
                                  data-testid={`button-delete-restriction-${restriction.id}`}
                                >
                                  <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <Separator />

                    <div className="space-y-4">
                      <h4 className="font-medium flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        Einschränkung hinzufügen
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Einschränkungstyp</Label>
                          <Select
                            value={newRestriction.restrictionId}
                            onValueChange={(val) => setNewRestriction({ ...newRestriction, restrictionId: val })}
                          >
                            <SelectTrigger data-testid="select-restriction-type">
                              <SelectValue placeholder="Einschränkung wählen..." />
                            </SelectTrigger>
                            <SelectContent>
                              {allRestrictions
                                .filter((r) => r.isActive)
                                .map((restriction) => (
                                  <SelectItem key={restriction.id} value={restriction.id}>
                                    <div className="flex items-center gap-2">
                                      {restriction.isCritical ? (
                                        <ShieldAlert className="h-4 w-4 text-red-500" />
                                      ) : (
                                        <Shield className="h-4 w-4 text-amber-500" />
                                      )}
                                      {restriction.name}
                                    </div>
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Gültig ab</Label>
                          <Input
                            type="date"
                            value={newRestriction.validFrom}
                            onChange={(e) => setNewRestriction({ ...newRestriction, validFrom: e.target.value })}
                            data-testid="input-restriction-valid-from"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Gültig bis (optional)</Label>
                          <Input
                            type="date"
                            value={newRestriction.validUntil}
                            onChange={(e) => setNewRestriction({ ...newRestriction, validUntil: e.target.value })}
                            data-testid="input-restriction-valid-until"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Kommentar</Label>
                          <Input
                            placeholder="Begründung / Ärztliche Bescheinigung..."
                            value={newRestriction.comment}
                            onChange={(e) => setNewRestriction({ ...newRestriction, comment: e.target.value })}
                            data-testid="input-restriction-comment"
                          />
                        </div>
                      </div>
                      <Button
                        onClick={() => {
                          if (newRestriction.restrictionId && newRestriction.validFrom) {
                            addRestrictionMutation.mutate({
                              restrictionId: newRestriction.restrictionId,
                              validFrom: newRestriction.validFrom,
                              validUntil: newRestriction.validUntil || undefined,
                              comment: newRestriction.comment || undefined,
                            });
                            setNewRestriction({ restrictionId: "", validFrom: "", validUntil: "", comment: "" });
                          }
                        }}
                        disabled={!newRestriction.restrictionId || !newRestriction.validFrom || addRestrictionMutation.isPending}
                        data-testid="button-add-restriction"
                      >
                        {addRestrictionMutation.isPending ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Plus className="h-4 w-4 mr-2" />
                        )}
                        Einschränkung zuweisen
                      </Button>
                    </div>

                    {employeeRestrictions.length > 0 && (
                      <>
                        <Separator />
                        <div className="space-y-3">
                          <h4 className="font-medium flex items-center gap-2">
                            <Ban className="h-4 w-4 text-red-500" />
                            Blockierte Qualifikationen
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            Die folgenden Qualifikationen können aufgrund der aktiven Einschränkungen nicht ausgeübt werden:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {skills
                              .filter((skill) => {
                                const activeRestrictionIds = employeeRestrictions
                                  .filter((er) => {
                                    const isExpired = er.validUntil && new Date(er.validUntil) < new Date();
                                    return !isExpired && new Date(er.validFrom) <= new Date();
                                  })
                                  .map((er) => er.restrictionId);
                                return skill.blockedByRestrictionId && activeRestrictionIds.includes(skill.blockedByRestrictionId);
                              })
                              .map((skill) => (
                                <Badge
                                  key={skill.id}
                                  variant="destructive"
                                  className="line-through opacity-75"
                                  data-testid={`blocked-skill-${skill.id}`}
                                >
                                  <Ban className="h-3 w-3 mr-1" />
                                  {skill.name}
                                </Badge>
                              ))}
                            {skills.filter((skill) => {
                              const activeRestrictionIds = employeeRestrictions
                                .filter((er) => {
                                  const isExpired = er.validUntil && new Date(er.validUntil) < new Date();
                                  return !isExpired && new Date(er.validFrom) <= new Date();
                                })
                                .map((er) => er.restrictionId);
                              return skill.blockedByRestrictionId && activeRestrictionIds.includes(skill.blockedByRestrictionId);
                            }).length === 0 && (
                              <span className="text-sm text-muted-foreground">Keine Qualifikationen blockiert</span>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>
      </div>

      <Dialog open={isAddSkillOpen} onOpenChange={setIsAddSkillOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Qualifikation hinzufügen</DialogTitle>
            <DialogDescription>Wählen Sie eine Qualifikation und das Level</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Qualifikation</Label>
              <Select value={newSkillId} onValueChange={setNewSkillId}>
                <SelectTrigger data-testid="select-skill">
                  <SelectValue placeholder="Qualifikation auswählen" />
                </SelectTrigger>
                <SelectContent>
                  {availableSkills.map(skill => (
                    <SelectItem key={skill.id} value={skill.id}>
                      {skill.name} ({skill.category})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Level: {newSkillLevel}</Label>
              <Slider
                value={[newSkillLevel]}
                onValueChange={([val]) => setNewSkillLevel(val)}
                min={1}
                max={skills.find(s => s.id === newSkillId)?.maxLevel || 5}
                step={1}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddSkillOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => addSkillMutation.mutate({ skillId: newSkillId, level: newSkillLevel })}
              disabled={!newSkillId || addSkillMutation.isPending}
            >
              {addSkillMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Hinzufügen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditSkillOpen} onOpenChange={(open) => {
        setIsEditSkillOpen(open);
        if (!open) {
          setEditSkillDocumentUrl("");
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Qualifikation bearbeiten</DialogTitle>
            <DialogDescription>Level für {editingSkill?.name} anpassen und Nachweis hochladen</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Level: {editSkillLevel}</Label>
              <Slider
                value={[editSkillLevel]}
                onValueChange={([val]) => setEditSkillLevel(val)}
                min={1}
                max={editingSkill?.maxLevel || 5}
                step={1}
                data-testid="slider-skill-level"
              />
            </div>
            <Separator />
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Qualifikationsnachweis (optional)
              </Label>
              <div className="flex gap-2">
                <Input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const mockUrl = `/documents/skills/${employee?.personnelNumber}_${editingSkill?.skillId}_${Date.now()}.${file.name.split('.').pop()}`;
                      setEditSkillDocumentUrl(mockUrl);
                    }
                  }}
                  className="flex-1"
                  data-testid="input-skill-document"
                />
              </div>
              {editSkillDocumentUrl && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Upload className="h-3 w-3" />
                  Dokument wird hochgeladen: {editSkillDocumentUrl.split('/').pop()}
                </p>
              )}
              {editingSkill?.documentUrl && !editSkillDocumentUrl && (
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  Vorhandenes Dokument: {editingSkill.documentUrl.split('/').pop()}
                </p>
              )}
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsEditSkillOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => editingSkill && updateSkillMutation.mutate({ 
                employeeSkillId: editingSkill.id, 
                level: editSkillLevel,
                documentUrl: editSkillDocumentUrl || undefined
              })}
              disabled={updateSkillMutation.isPending}
              data-testid="button-save-skill"
            >
              {updateSkillMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Speichern
            </Button>
            {!editingSkill?.isVerified && (
              <Button
                variant="default"
                onClick={() => editingSkill && updateSkillMutation.mutate({ 
                  employeeSkillId: editingSkill.id, 
                  level: editSkillLevel,
                  isVerified: true,
                  documentUrl: editSkillDocumentUrl || undefined
                })}
                disabled={updateSkillMutation.isPending}
                data-testid="button-verify-skill"
              >
                {updateSkillMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                <CheckCircle className="h-4 w-4 mr-2" />
                Bestätigen
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddTrainingOpen} onOpenChange={(open) => {
        setIsAddTrainingOpen(open);
        if (!open) {
          setNewTrainingDocumentUrl("");
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Unterweisung hinzufügen</DialogTitle>
            <DialogDescription>Wählen Sie eine Unterweisung, das Abschlussdatum und laden Sie ggf. einen Nachweis hoch</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Unterweisung</Label>
              <Select value={newTrainingId} onValueChange={setNewTrainingId}>
                <SelectTrigger data-testid="select-training">
                  <SelectValue placeholder="Unterweisung auswählen" />
                </SelectTrigger>
                <SelectContent>
                  {availableTrainings.map(training => (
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
                onChange={e => setNewTrainingDate(e.target.value)}
                data-testid="input-training-date"
              />
            </div>
            <Separator />
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Unterweisungsnachweis (optional)
              </Label>
              <Input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const mockUrl = `/documents/trainings/${employee?.personnelNumber}_${newTrainingId}_${Date.now()}.${file.name.split('.').pop()}`;
                    setNewTrainingDocumentUrl(mockUrl);
                  }
                }}
                data-testid="input-training-document"
              />
              {newTrainingDocumentUrl && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Upload className="h-3 w-3" />
                  Dokument wird hochgeladen: {newTrainingDocumentUrl.split('/').pop()}
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddTrainingOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => addTrainingMutation.mutate({ 
                trainingId: newTrainingId, 
                completedAt: newTrainingDate,
                documentUrl: newTrainingDocumentUrl || undefined
              })}
              disabled={!newTrainingId || !newTrainingDate || addTrainingMutation.isPending}
              data-testid="button-add-training"
            >
              {addTrainingMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Hinzufügen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddJobProfileOpen} onOpenChange={setIsAddJobProfileOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tätigkeitsprofil zuweisen</DialogTitle>
            <DialogDescription>Wählen Sie ein Tätigkeitsprofil</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tätigkeitsprofil</Label>
              <Select value={newJobProfileId} onValueChange={setNewJobProfileId}>
                <SelectTrigger data-testid="select-job-profile">
                  <SelectValue placeholder="Tätigkeitsprofil auswählen" />
                </SelectTrigger>
                <SelectContent>
                  {availableJobProfiles.map(profile => (
                    <SelectItem key={profile.id} value={profile.id}>
                      {profile.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddJobProfileOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => addJobProfileMutation.mutate({ jobProfileId: newJobProfileId })}
              disabled={!newJobProfileId || addJobProfileMutation.isPending}
            >
              {addJobProfileMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Zuweisen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isBookSessionOpen} onOpenChange={setIsBookSessionOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Schulungstermin buchen</DialogTitle>
            <DialogDescription>
              Wählen Sie einen verfügbaren Schulungstermin
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[400px] overflow-y-auto space-y-2">
            {availableSessions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Keine verfügbaren Schulungstermine</p>
                <p className="text-xs mt-1">
                  Erstellen Sie neue Termine im Schulungskalender
                </p>
              </div>
            ) : (
              availableSessions.map(session => {
                const training = trainings.find(t => t.id === session.trainingId);
                return (
                  <button
                    key={session.id}
                    className="w-full p-3 rounded-lg border hover-elevate text-left"
                    onClick={() => bookSessionMutation.mutate(session.id)}
                    disabled={bookSessionMutation.isPending}
                    data-testid={`button-book-session-${session.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-md bg-blue-500/10">
                        <Calendar className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{session.title}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{new Date(session.scheduledDate).toLocaleDateString("de-DE")}</span>
                          <span>•</span>
                          <span>{session.startTime}</span>
                          {session.location && (
                            <>
                              <span>•</span>
                              <span className="truncate">{session.location}</span>
                            </>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {training?.name}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
