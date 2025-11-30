import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmployeeCard } from "@/components/EmployeeCard";
import {
  Search,
  Filter,
  Plus,
  Loader2,
  Download,
  Users,
  UserPlus,
  FilterX,
} from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { exportToCSV } from "@/lib/export";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCostCenter, setSelectedCostCenter] = useState("Alle");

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
            onClick={() => setLocation(`/employees/${employee.id}`)}
          />
        ))}
      </div>

      {filteredEmployees.length === 0 && employees.length === 0 && (
        <EmptyState
          icon={Users}
          title="Noch keine Mitarbeiter angelegt"
          description="Beginnen Sie mit dem Aufbau Ihres Teams, indem Sie den ersten Mitarbeiter hinzufügen."
          actionLabel="Mitarbeiter hinzufügen"
          onAction={() => console.log("Add employee")}
          testId="empty-state-employees"
        />
      )}

      {filteredEmployees.length === 0 && employees.length > 0 && (
        <EmptyState
          icon={FilterX}
          title="Keine Treffer für Ihre Suche"
          description="Versuchen Sie andere Suchbegriffe oder setzen Sie die Filter zurück."
          actionLabel="Filter zurücksetzen"
          onAction={() => {
            setSearchTerm("");
            setSelectedCostCenter("Alle");
          }}
          testId="empty-state-employees-filter"
        />
      )}
    </div>
  );
}
