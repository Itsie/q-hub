import { useQuery } from "@tanstack/react-query";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RiskWarningsPanel } from "@/components/RiskWarningsPanel";
import { useTour } from "@/hooks/useTour";
import {
  Users,
  Award,
  Layers,
  GraduationCap,
  AlertTriangle,
  TrendingUp,
  Clock,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Eye,
  CalendarClock,
} from "lucide-react";
import { Link, useLocation } from "wouter";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenterId: string;
  department: string | null;
  email: string | null;
  isActive: boolean;
  skills: EmployeeSkill[];
  trainings: EmployeeTraining[];
  jobProfiles: EmployeeJobProfile[];
}

interface EmployeeSkill {
  id: string;
  skillId: string;
  level: number;
  isVerified: boolean;
}

interface EmployeeTraining {
  id: string;
  trainingId: string;
  completedAt: string | null;
  expiresAt: string | null;
  status: "valid" | "expiring" | "expired" | "pending";
}

interface EmployeeJobProfile {
  jobProfileId: string;
}

interface Skill {
  id: string;
  name: string;
  category: string;
}

interface Training {
  id: string;
  name: string;
  category: string;
  validityMonths: number;
}

interface CostCenter {
  id: string;
  name: string;
  code: string;
  parentId: string | null;
}

interface JobProfile {
  id: string;
  name: string;
  skillRequirements: { skillId: string; requiredLevel: number; isMandatory: boolean }[];
  trainingRequirements: { trainingId: string; isMandatory: boolean }[];
}

export default function Dashboard() {
  useTour("dashboard");

  const { data: employees = [], isLoading: loadingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: skills = [], isLoading: loadingSkills } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const { data: trainings = [], isLoading: loadingTrainings } = useQuery<Training[]>({
    queryKey: ["/api/trainings"],
  });

  const { data: costCenters = [], isLoading: loadingCostCenters } = useQuery<CostCenter[]>({
    queryKey: ["/api/cost-centers"],
  });

  const { data: jobProfiles = [], isLoading: loadingJobProfiles } = useQuery<JobProfile[]>({
    queryKey: ["/api/job-profiles"],
  });

  const isLoading = loadingEmployees || loadingSkills || loadingTrainings || loadingCostCenters || loadingJobProfiles;

  const [, navigate] = useLocation();

  const getDaysUntilExpiry = (expiresAt: string | null) => {
    if (!expiresAt) return 999;
    const now = new Date();
    const expiry = new Date(expiresAt);
    return Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  };

  const stats = {
    totalEmployees: employees.length,
    activeSkills: skills.length,
    jobProfiles: jobProfiles.length,
    trainings: trainings.length,
  };

  const allEmployeeTrainings = employees.flatMap(e => 
    e.trainings.map(t => ({
      ...t,
      employee: e,
      trainingName: trainings.find(tr => tr.id === t.trainingId)?.name || "Unbekannt"
    }))
  );

  const expiringTrainings = allEmployeeTrainings
    .filter(t => t.status === "expiring")
    .sort((a, b) => {
      if (!a.expiresAt) return 1;
      if (!b.expiresAt) return -1;
      return new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime();
    })
    .slice(0, 5);

  const expiredTrainings = allEmployeeTrainings.filter(t => t.status === "expired");
  const validTrainings = allEmployeeTrainings.filter(t => t.status === "valid");
  const pendingTrainings = allEmployeeTrainings.filter(t => t.status === "pending");

  const unverifiedSkills = employees.flatMap(emp =>
    emp.skills.filter(s => !s.isVerified).map(s => ({
      id: `${emp.id}-${s.skillId}`,
      employee: emp,
      skill: skills.find(sk => sk.id === s.skillId),
      level: s.level,
    }))
  );

  const dueSoonTrainings = allEmployeeTrainings.filter(t => {
    if (t.status !== "expiring" && t.status !== "valid") return false;
    const days = getDaysUntilExpiry(t.expiresAt);
    return days > 0 && days <= 30;
  });

  const trainingStats = {
    valid: validTrainings.length,
    expiring: expiringTrainings.length,
    expired: expiredTrainings.length,
    pending: pendingTrainings.length,
    total: allEmployeeTrainings.length,
  };

  const complianceRate = trainingStats.total > 0
    ? Math.round((trainingStats.valid / trainingStats.total) * 100)
    : 0;

  const skillCounts = skills.map(skill => {
    const count = employees.filter(e => 
      e.skills.some(s => s.skillId === skill.id)
    ).length;
    return {
      ...skill,
      employeeCount: count,
      percentage: employees.length > 0 ? Math.round((count / employees.length) * 100) : 0,
    };
  }).sort((a, b) => b.employeeCount - a.employeeCount).slice(0, 5);

  const employeesWithGaps = employees.map(employee => {
    const gaps: { type: "skill" | "training"; name: string; reason: string }[] = [];
    
    employee.jobProfiles.forEach(ejp => {
      const jobProfile = jobProfiles.find(jp => jp.id === ejp.jobProfileId);
      if (!jobProfile) return;

      jobProfile.skillRequirements?.forEach(req => {
        if (!req.isMandatory) return;
        const empSkill = employee.skills.find(s => s.skillId === req.skillId);
        const skill = skills.find(s => s.id === req.skillId);
        if (!empSkill) {
          gaps.push({ type: "skill", name: skill?.name || "Unbekannt", reason: "Fehlt" });
        } else if (empSkill.level < req.requiredLevel) {
          gaps.push({ type: "skill", name: skill?.name || "Unbekannt", reason: `Level ${empSkill.level}/${req.requiredLevel}` });
        }
      });

      jobProfile.trainingRequirements?.forEach(req => {
        if (!req.isMandatory) return;
        const empTraining = employee.trainings.find(t => t.trainingId === req.trainingId);
        const training = trainings.find(t => t.id === req.trainingId);
        if (!empTraining) {
          gaps.push({ type: "training", name: training?.name || "Unbekannt", reason: "Fehlt" });
        } else if (empTraining.status === "expired") {
          gaps.push({ type: "training", name: training?.name || "Unbekannt", reason: "Abgelaufen" });
        } else if (empTraining.status === "pending") {
          gaps.push({ type: "training", name: training?.name || "Unbekannt", reason: "Ausstehend" });
        }
      });
    });

    return { employee, gaps, hasGaps: gaps.length > 0 };
  }).filter(e => e.hasGaps).slice(0, 4);

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="page-dashboard">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Übersicht der Qualifikationen in Ihrer Organisation
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-dashboard">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Übersicht der Qualifikationen in Ihrer Organisation
        </p>
      </div>

      {(unverifiedSkills.length > 0 || dueSoonTrainings.length > 0 || expiredTrainings.length > 0) && (
        <div className="flex flex-wrap gap-2" data-testid="quick-alerts">
          {expiredTrainings.length > 0 && (
            <Badge variant="destructive" className="cursor-pointer" onClick={() => navigate("/matrix/trainings")} data-testid="badge-expired-alert">
              <XCircle className="h-3 w-3 mr-1" />
              {expiredTrainings.length} abgelaufene Unterweisungen
            </Badge>
          )}
          {unverifiedSkills.length > 0 && (
            <Badge className="bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border-yellow-500/30 cursor-pointer" onClick={() => navigate("/employees")} data-testid="badge-unverified-alert">
              <Eye className="h-3 w-3 mr-1" />
              {unverifiedSkills.length} unverifizierte Skills
            </Badge>
          )}
          {dueSoonTrainings.length > 0 && (
            <Badge className="bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-500/30 cursor-pointer" onClick={() => navigate("/matrix/trainings")} data-testid="badge-due-soon-alert">
              <CalendarClock className="h-3 w-3 mr-1" />
              {dueSoonTrainings.length} fällig in 30 Tagen
            </Badge>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Mitarbeiter"
          value={stats.totalEmployees}
          subtitle={`In ${costCenters.filter(cc => cc.parentId !== null).length} Kostenstellen`}
          icon={Users}
          color="primary"
        />
        <StatCard
          title="Skills"
          value={stats.activeSkills}
          subtitle="Im Katalog"
          icon={Award}
          color="success"
        />
        <StatCard
          title="Tätigkeitsprofile"
          value={stats.jobProfiles}
          subtitle="Profile definiert"
          icon={Layers}
          color="default"
        />
        <StatCard
          title="Unterweisungen"
          value={stats.trainings}
          subtitle="Definiert"
          icon={GraduationCap}
          color="default"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Compliance-Quote
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold mb-2">{complianceRate}%</div>
            <Progress value={complianceRate} className="h-2 mb-4" />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span className="text-muted-foreground">Gültig:</span>
                <span className="font-medium">{trainingStats.valid}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-yellow-500" />
                <span className="text-muted-foreground">Läuft ab:</span>
                <span className="font-medium">{trainingStats.expiring}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-red-500" />
                <span className="text-muted-foreground">Abgelaufen:</span>
                <span className="font-medium">{trainingStats.expired}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-gray-400" />
                <span className="text-muted-foreground">Ausstehend:</span>
                <span className="font-medium">{trainingStats.pending}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <div>
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                Ablaufende Unterweisungen
              </CardTitle>
            </div>
            <Link href="/matrix/trainings">
              <Button variant="ghost" size="sm" data-testid="link-view-all-trainings">
                Alle anzeigen
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {expiringTrainings.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <CheckCircle2 className="h-8 w-8 text-green-500 mb-2" />
                <p className="text-sm text-muted-foreground">Keine ablaufenden Unterweisungen</p>
              </div>
            ) : (
              <ScrollArea className="h-[180px]">
                <div className="space-y-2">
                  {expiringTrainings.map((item) => {
                    const daysLeft = getDaysUntilExpiry(item.expiresAt);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-2 rounded-lg bg-muted/30 hover-elevate cursor-pointer"
                        onClick={() => navigate(`/employees/${item.employee.id}`)}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <EmployeeAvatar
                            firstName={item.employee.firstName}
                            lastName={item.employee.lastName}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">
                              {item.employee.firstName} {item.employee.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">{item.trainingName}</p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-xs shrink-0 ${
                            daysLeft <= 7
                              ? "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30"
                              : "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/30"
                          }`}
                        >
                          <Clock className="h-3 w-3 mr-1" />
                          {daysLeft} Tage
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>

      <RiskWarningsPanel compact />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <div>
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                Soll-Ist-Abweichungen
              </CardTitle>
            </div>
            <Link href="/employees">
              <Button variant="ghost" size="sm" data-testid="link-view-employees">
                Alle
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {employeesWithGaps.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <CheckCircle2 className="h-8 w-8 text-green-500 mb-2" />
                <p className="text-sm text-muted-foreground">Alle Mitarbeiter vollständig qualifiziert</p>
              </div>
            ) : (
              <div className="space-y-2">
                {employeesWithGaps.map(({ employee, gaps }) => (
                  <div
                    key={employee.id}
                    className="flex items-center gap-3 p-2 rounded-lg bg-muted/30 hover-elevate cursor-pointer"
                    onClick={() => navigate(`/employees/${employee.id}`)}
                  >
                    <EmployeeAvatar
                      firstName={employee.firstName}
                      lastName={employee.lastName}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">
                        {employee.firstName} {employee.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{employee.department}</p>
                    </div>
                    <Badge variant="outline" className="text-xs bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30">
                      {gaps.length} {gaps.length === 1 ? "Lücke" : "Lücken"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Top Skills
            </CardTitle>
            <Link href="/skills">
              <Button variant="ghost" size="sm" data-testid="link-view-skills">
                Alle
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {skillCounts.map((skill) => (
                <div key={skill.id}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium truncate">{skill.name}</span>
                    <span className="text-xs text-muted-foreground shrink-0 ml-2">
                      {skill.employeeCount} MA
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${skill.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {expiredTrainings.length > 0 && (
        <Card className="border-red-200 dark:border-red-900 bg-red-50/30 dark:bg-red-950/10">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                Abgelaufene Unterweisungen
              </CardTitle>
              <Badge variant="destructive" className="text-xs">
                {expiredTrainings.length} überfällig
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-[120px]">
              <div className="flex flex-wrap gap-2">
                {expiredTrainings.slice(0, 8).map((item) => (
                  <Badge
                    key={item.id}
                    variant="outline"
                    className="cursor-pointer hover-elevate border-red-500/30"
                    onClick={() => navigate(`/employees/${item.employee.id}`)}
                    data-testid={`badge-expired-${item.id}`}
                  >
                    {item.employee.firstName} {item.employee.lastName.charAt(0)}. - {item.trainingName}
                  </Badge>
                ))}
                {expiredTrainings.length > 8 && (
                  <Badge variant="secondary">
                    +{expiredTrainings.length - 8} weitere
                  </Badge>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
