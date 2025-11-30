import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  Award,
  GraduationCap,
  ChevronRight,
  Building2,
  Users,
  AlertTriangle,
} from "lucide-react";
import { Link } from "wouter";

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
  jobProfileName?: string;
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

type StatusFilter = "all" | "green" | "yellow" | "red";

function getEmployeeStatus(
  employee: Employee,
  jobProfiles: JobProfile[],
  skills: Skill[],
  trainings: Training[]
): { status: "green" | "yellow" | "red"; issues: string[]; skillGaps: number; trainingGaps: number; expiringCount: number } {
  const issues: string[] = [];
  let skillGaps = 0;
  let trainingGaps = 0;
  let expiringCount = 0;

  const hasExpiredTraining = employee.trainings.some(t => t.status === "expired");
  const hasExpiringTraining = employee.trainings.some(t => t.status === "expiring");
  const hasPendingTraining = employee.trainings.some(t => t.status === "pending");

  expiringCount = employee.trainings.filter(t => t.status === "expiring").length;

  if (hasExpiredTraining) {
    const expiredCount = employee.trainings.filter(t => t.status === "expired").length;
    issues.push(`${expiredCount} abgelaufene Unterweisung${expiredCount > 1 ? "en" : ""}`);
    trainingGaps += expiredCount;
  }

  if (hasPendingTraining) {
    const pendingCount = employee.trainings.filter(t => t.status === "pending").length;
    issues.push(`${pendingCount} ausstehende Unterweisung${pendingCount > 1 ? "en" : ""}`);
  }

  if (hasExpiringTraining) {
    issues.push(`${expiringCount} Unterweisung${expiringCount > 1 ? "en" : ""} läuft bald ab`);
  }

  employee.jobProfiles.forEach(ejp => {
    const jobProfile = jobProfiles.find(jp => jp.id === ejp.jobProfileId);
    if (!jobProfile) return;

    jobProfile.skillRequirements?.forEach(req => {
      if (!req.isMandatory) return;
      const empSkill = employee.skills.find(s => s.skillId === req.skillId);
      const skill = skills.find(s => s.id === req.skillId);
      if (!empSkill) {
        issues.push(`Skill "${skill?.name}" fehlt`);
        skillGaps++;
      } else if (empSkill.level < req.requiredLevel) {
        issues.push(`Skill "${skill?.name}" Level zu niedrig (${empSkill.level}/${req.requiredLevel})`);
        skillGaps++;
      }
    });

    jobProfile.trainingRequirements?.forEach(req => {
      if (!req.isMandatory) return;
      const empTraining = employee.trainings.find(t => t.trainingId === req.trainingId);
      const training = trainings.find(t => t.id === req.trainingId);
      if (!empTraining) {
        issues.push(`Unterweisung "${training?.name}" fehlt`);
        trainingGaps++;
      }
    });
  });

  let status: "green" | "yellow" | "red" = "green";
  if (hasExpiredTraining || skillGaps > 0 || trainingGaps > 0) {
    status = "red";
  } else if (hasExpiringTraining || hasPendingTraining) {
    status = "yellow";
  }

  return { status, issues, skillGaps, trainingGaps, expiringCount };
}

export default function TeamOverview() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [costCenterFilter, setCostCenterFilter] = useState<string>("all");

  const { data: employees = [], isLoading: loadingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: skills = [] } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const { data: trainings = [] } = useQuery<Training[]>({
    queryKey: ["/api/trainings"],
  });

  const { data: costCenters = [] } = useQuery<CostCenter[]>({
    queryKey: ["/api/cost-centers"],
  });

  const { data: jobProfiles = [] } = useQuery<JobProfile[]>({
    queryKey: ["/api/job-profiles"],
  });

  const employeesWithStatus = useMemo(() => {
    return employees.map(employee => {
      const statusInfo = getEmployeeStatus(employee, jobProfiles, skills, trainings);
      const costCenter = costCenters.find(cc => cc.id === employee.costCenterId);
      return {
        ...employee,
        ...statusInfo,
        costCenterName: costCenter?.name || "Unbekannt",
        costCenterCode: costCenter?.code || "",
      };
    });
  }, [employees, jobProfiles, skills, trainings, costCenters]);

  const filteredEmployees = useMemo(() => {
    return employeesWithStatus.filter(employee => {
      const matchesSearch = searchTerm === "" ||
        `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.personnelNumber.includes(searchTerm) ||
        employee.department?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === "all" || employee.status === statusFilter;

      const matchesCostCenter = costCenterFilter === "all" || employee.costCenterId === costCenterFilter;

      return matchesSearch && matchesStatus && matchesCostCenter;
    });
  }, [employeesWithStatus, searchTerm, statusFilter, costCenterFilter]);

  const statusCounts = useMemo(() => {
    return employeesWithStatus.reduce(
      (acc, emp) => {
        acc[emp.status]++;
        acc.total++;
        return acc;
      },
      { green: 0, yellow: 0, red: 0, total: 0 }
    );
  }, [employeesWithStatus]);

  const leafCostCenters = costCenters.filter(cc => cc.parentId !== null);

  if (loadingEmployees) {
    return (
      <div className="space-y-6" data-testid="page-team-overview">
        <div>
          <h1 className="text-2xl font-semibold">Team-Übersicht</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Qualifikationsstatus aller Mitarbeiter
          </p>
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-team-overview">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Team-Übersicht</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Qualifikationsstatus aller Mitarbeiter auf einen Blick
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover-elevate" onClick={() => setStatusFilter("all")}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Gesamt</p>
                <p className="text-2xl font-bold">{statusCounts.total}</p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card className={`cursor-pointer hover-elevate ${statusFilter === "green" ? "ring-2 ring-green-500" : ""}`} onClick={() => setStatusFilter(statusFilter === "green" ? "all" : "green")}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Vollständig</p>
                <p className="text-2xl font-bold text-green-600">{statusCounts.green}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card className={`cursor-pointer hover-elevate ${statusFilter === "yellow" ? "ring-2 ring-yellow-500" : ""}`} onClick={() => setStatusFilter(statusFilter === "yellow" ? "all" : "yellow")}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Läuft ab</p>
                <p className="text-2xl font-bold text-yellow-600">{statusCounts.yellow}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card className={`cursor-pointer hover-elevate ${statusFilter === "red" ? "ring-2 ring-red-500" : ""}`} onClick={() => setStatusFilter(statusFilter === "red" ? "all" : "red")}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Handlungsbedarf</p>
                <p className="text-2xl font-bold text-red-600">{statusCounts.red}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Suche nach Name, Personalnummer oder Abteilung..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
            <Select value={costCenterFilter} onValueChange={setCostCenterFilter}>
              <SelectTrigger className="w-full sm:w-[200px]" data-testid="select-cost-center">
                <Building2 className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Kostenstelle" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Kostenstellen</SelectItem>
                {leafCostCenters.map((cc) => (
                  <SelectItem key={cc.id} value={cc.id}>
                    {cc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Status</TableHead>
                  <TableHead>Mitarbeiter</TableHead>
                  <TableHead>Kostenstelle</TableHead>
                  <TableHead>Tätigkeitsbeschreibung</TableHead>
                  <TableHead className="text-center">Skills</TableHead>
                  <TableHead className="text-center">Unterweisungen</TableHead>
                  <TableHead>Probleme</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmployees.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      Keine Mitarbeiter gefunden
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredEmployees.map((employee) => (
                    <TableRow key={employee.id} data-testid={`row-employee-${employee.id}`}>
                      <TableCell>
                        {employee.status === "green" && (
                          <div className="h-3 w-3 rounded-full bg-green-500" title="Vollständig qualifiziert" />
                        )}
                        {employee.status === "yellow" && (
                          <div className="h-3 w-3 rounded-full bg-yellow-500" title="Unterweisung läuft ab" />
                        )}
                        {employee.status === "red" && (
                          <div className="h-3 w-3 rounded-full bg-red-500" title="Handlungsbedarf" />
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <EmployeeAvatar
                            firstName={employee.firstName}
                            lastName={employee.lastName}
                            size="sm"
                          />
                          <div>
                            <p className="font-medium">
                              {employee.firstName} {employee.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {employee.personnelNumber}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs font-mono">
                            {employee.costCenterCode}
                          </Badge>
                          <span className="text-sm text-muted-foreground truncate max-w-[120px]">
                            {employee.costCenterName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {employee.jobProfiles.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {employee.jobProfiles.map((jp, i) => {
                              const profile = jobProfiles.find(p => p.id === jp.jobProfileId);
                              return (
                                <Badge key={i} variant="secondary" className="text-xs">
                                  {profile?.name || "Unbekannt"}
                                </Badge>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">Keine</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Award className="h-3 w-3 text-muted-foreground" />
                          <span className={employee.skillGaps > 0 ? "text-red-600 font-medium" : ""}>
                            {employee.skills.length}
                          </span>
                          {employee.skillGaps > 0 && (
                            <Badge variant="destructive" className="text-[10px] ml-1">
                              -{employee.skillGaps}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <GraduationCap className="h-3 w-3 text-muted-foreground" />
                          <span className={employee.trainingGaps > 0 ? "text-red-600 font-medium" : ""}>
                            {employee.trainings.filter(t => t.status === "valid").length}
                          </span>
                          {employee.expiringCount > 0 && (
                            <Badge variant="outline" className="text-[10px] ml-1 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/30">
                              <Clock className="h-2 w-2 mr-0.5" />
                              {employee.expiringCount}
                            </Badge>
                          )}
                          {employee.trainingGaps > 0 && (
                            <Badge variant="destructive" className="text-[10px] ml-1">
                              -{employee.trainingGaps}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {employee.issues.length > 0 ? (
                          <div className="flex flex-wrap gap-1 max-w-[250px]">
                            {employee.issues.slice(0, 2).map((issue, i) => (
                              <Badge
                                key={i}
                                variant="outline"
                                className={`text-[10px] ${
                                  issue.includes("abgelaufen") || issue.includes("fehlt") || issue.includes("niedrig")
                                    ? "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30"
                                    : "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/30"
                                }`}
                              >
                                {issue}
                              </Badge>
                            ))}
                            {employee.issues.length > 2 && (
                              <Badge variant="secondary" className="text-[10px]">
                                +{employee.issues.length - 2}
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <Badge variant="outline" className="text-[10px] bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30">
                            <CheckCircle2 className="h-2 w-2 mr-1" />
                            OK
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Link href={`/employees`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
            <span>
              {filteredEmployees.length} von {employees.length} Mitarbeitern angezeigt
            </span>
            {(statusFilter !== "all" || costCenterFilter !== "all" || searchTerm) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStatusFilter("all");
                  setCostCenterFilter("all");
                  setSearchTerm("");
                }}
              >
                Filter zurücksetzen
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
