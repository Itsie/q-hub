import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  CheckSquare,
  Check,
  X,
  Edit2,
  Search,
  AlertCircle,
  User,
  Award,
  Loader2,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Skill } from "@shared/schema";

interface EmployeeSkill {
  id: string;
  skillId: string;
  name: string;
  level: number;
  maxLevel: number;
  isVerified: boolean;
  createdAt?: string;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenter: string | null;
  department: string | null;
  skills: EmployeeSkill[];
}

interface PendingApproval {
  employeeId: string;
  employeeSkillId: string;
  employeeName: string;
  personnelNumber: string;
  department: string | null;
  skillName: string;
  skillId: string;
  level: number;
  maxLevel: number;
  createdAt?: string;
}

export default function ApprovalsPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [skillFilter, setSkillFilter] = useState<string>("all");
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<PendingApproval | null>(null);
  const [adjustedLevel, setAdjustedLevel] = useState(1);

  const { data: employees = [], isLoading: loadingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: skills = [] } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const pendingApprovals: PendingApproval[] = employees.flatMap(emp =>
    emp.skills
      .filter(s => !s.isVerified)
      .map(s => ({
        employeeId: emp.id,
        employeeSkillId: s.id,
        employeeName: `${emp.firstName} ${emp.lastName}`,
        personnelNumber: emp.personnelNumber,
        department: emp.department,
        skillName: s.name,
        skillId: s.skillId,
        level: s.level,
        maxLevel: s.maxLevel,
        createdAt: s.createdAt,
      }))
  );

  const uniqueSkillNames = Array.from(new Set(pendingApprovals.map(a => a.skillName))).sort();

  const filteredApprovals = pendingApprovals.filter(approval => {
    const matchesSearch = searchQuery === "" ||
      approval.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      approval.personnelNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      approval.skillName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSkill = skillFilter === "all" || approval.skillName === skillFilter;
    
    return matchesSearch && matchesSkill;
  });

  const approveMutation = useMutation({
    mutationFn: async (approval: PendingApproval) => {
      return apiRequest("PATCH", `/api/employees/${approval.employeeId}/skills/${approval.employeeSkillId}`, {
        isVerified: true,
      });
    },
    onSuccess: (_, approval) => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({
        title: "Qualifikation bestätigt",
        description: `${approval.skillName} für ${approval.employeeName} wurde verifiziert.`,
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Die Bestätigung konnte nicht durchgeführt werden.",
        variant: "destructive",
      });
    },
  });

  const adjustMutation = useMutation({
    mutationFn: async ({ approval, newLevel }: { approval: PendingApproval; newLevel: number }) => {
      return apiRequest("PATCH", `/api/employees/${approval.employeeId}/skills/${approval.employeeSkillId}`, {
        level: newLevel,
        isVerified: true,
        reason: "Level-Anpassung bei Genehmigung",
      });
    },
    onSuccess: (_, { approval, newLevel }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      setIsAdjustDialogOpen(false);
      setSelectedApproval(null);
      toast({
        title: "Qualifikation angepasst",
        description: `${approval.skillName} für ${approval.employeeName} wurde auf Level ${newLevel} angepasst und verifiziert.`,
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Die Anpassung konnte nicht durchgeführt werden.",
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (approval: PendingApproval) => {
      return apiRequest("DELETE", `/api/employees/${approval.employeeId}/skills/${approval.employeeSkillId}`, undefined);
    },
    onSuccess: (_, approval) => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      setIsAdjustDialogOpen(false);
      setSelectedApproval(null);
      toast({
        title: "Qualifikation abgelehnt",
        description: `${approval.skillName} für ${approval.employeeName} wurde entfernt.`,
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Die Ablehnung konnte nicht durchgeführt werden.",
        variant: "destructive",
      });
    },
  });

  const handleOpenAdjustDialog = (approval: PendingApproval) => {
    setSelectedApproval(approval);
    setAdjustedLevel(approval.level);
    setIsAdjustDialogOpen(true);
  };

  const handleApproveAll = async () => {
    for (const approval of filteredApprovals) {
      await approveMutation.mutateAsync(approval);
    }
  };

  if (loadingEmployees) {
    return (
      <div className="space-y-6" data-testid="page-approvals">
        <div>
          <h1 className="text-2xl font-semibold">Genehmigungen</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Selbst gemeldete Qualifikationen prüfen und bestätigen
          </p>
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-approvals">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Genehmigungen</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Selbst gemeldete Qualifikationen prüfen und bestätigen
          </p>
        </div>
        {filteredApprovals.length > 0 && (
          <Button
            onClick={handleApproveAll}
            disabled={approveMutation.isPending}
            data-testid="button-approve-all"
          >
            {approveMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4 mr-2" />
            )}
            Alle bestätigen ({filteredApprovals.length})
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Ausstehende Genehmigungen</CardTitle>
              <Badge variant="secondary" className="ml-2">
                {pendingApprovals.length} offen
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Suche nach Mitarbeiter oder Skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-approvals"
              />
            </div>
            <Select value={skillFilter} onValueChange={setSkillFilter}>
              <SelectTrigger className="w-[200px]" data-testid="select-skill-filter">
                <SelectValue placeholder="Alle Skills" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Skills</SelectItem>
                {uniqueSkillNames.map(name => (
                  <SelectItem key={name} value={name}>{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {filteredApprovals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
              <h3 className="text-lg font-medium mb-1">Keine offenen Genehmigungen</h3>
              <p className="text-sm text-muted-foreground">
                {searchQuery || skillFilter !== "all"
                  ? "Keine Ergebnisse für diese Filterkriterien."
                  : "Alle selbst gemeldeten Qualifikationen wurden bereits geprüft."}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mitarbeiter</TableHead>
                    <TableHead>Qualifikation</TableHead>
                    <TableHead>Angegebenes Level</TableHead>
                    <TableHead>Abteilung</TableHead>
                    <TableHead className="text-right">Aktionen</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApprovals.map((approval) => (
                    <TableRow key={`${approval.employeeId}-${approval.employeeSkillId}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <EmployeeAvatar
                            firstName={approval.employeeName.split(" ")[0]}
                            lastName={approval.employeeName.split(" ").slice(1).join(" ")}
                            size="sm"
                          />
                          <div>
                            <p className="font-medium text-sm">{approval.employeeName}</p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {approval.personnelNumber}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Award className="h-4 w-4 text-blue-500" />
                          <span className="font-medium">{approval.skillName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <SkillLevelBadge level={approval.level} maxLevel={approval.maxLevel} />
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {approval.department || "-"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-green-500/50 text-green-700 dark:text-green-400 hover:bg-green-500/10"
                            onClick={() => approveMutation.mutate(approval)}
                            disabled={approveMutation.isPending}
                            data-testid={`button-approve-${approval.employeeSkillId}`}
                          >
                            {approveMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <>
                                <Check className="h-4 w-4 mr-1" />
                                Bestätigen
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenAdjustDialog(approval)}
                            data-testid={`button-adjust-${approval.employeeSkillId}`}
                          >
                            <Edit2 className="h-4 w-4 mr-1" />
                            Anpassen
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Qualifikation anpassen</DialogTitle>
            <DialogDescription>
              Passen Sie das Level an oder lehnen Sie die Qualifikation ab.
            </DialogDescription>
          </DialogHeader>
          {selectedApproval && (
            <div className="space-y-6 py-4">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/30 border">
                <div className="p-2 rounded-md bg-blue-500/10">
                  <Award className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">{selectedApproval.skillName}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedApproval.employeeName}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">
                    Angegebenes Level: {selectedApproval.level}
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Der Mitarbeiter hat dieses Level selbst angegeben.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Angepasstes Level</Label>
                    <Badge variant="outline">{adjustedLevel} / {selectedApproval.maxLevel}</Badge>
                  </div>
                  <Slider
                    value={[adjustedLevel]}
                    onValueChange={([value]) => setAdjustedLevel(value)}
                    min={1}
                    max={selectedApproval.maxLevel}
                    step={1}
                    className="w-full"
                    data-testid="slider-adjust-level"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>1</span>
                    <span>{selectedApproval.maxLevel}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="destructive"
              onClick={() => selectedApproval && rejectMutation.mutate(selectedApproval)}
              disabled={rejectMutation.isPending}
              data-testid="button-reject-skill"
            >
              {rejectMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4 mr-2" />
              )}
              Ablehnen
            </Button>
            <div className="flex-1" />
            <Button
              variant="outline"
              onClick={() => setIsAdjustDialogOpen(false)}
            >
              Abbrechen
            </Button>
            <Button
              onClick={() => selectedApproval && adjustMutation.mutate({
                approval: selectedApproval,
                newLevel: adjustedLevel,
              })}
              disabled={adjustMutation.isPending}
              data-testid="button-save-adjustment"
            >
              {adjustMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Check className="h-4 w-4 mr-2" />
              )}
              Speichern & Bestätigen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
