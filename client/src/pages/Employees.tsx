import { useState } from "react";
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
  Users,
  Award,
  Layers,
  GraduationCap,
  X,
  ChevronRight,
  Calendar,
  Clock,
  Edit2,
  Trash2,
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
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

// todo: remove mock functionality
const mockEmployees = [
  {
    id: "1",
    firstName: "Marcus",
    lastName: "Bergmann",
    personnelNumber: "120001",
    costCenter: "Logistik",
    department: "Lager A",
    skills: [
      { id: "1", name: "Gabelstapler", level: 5, maxLevel: 5 },
      { id: "2", name: "Arbeitssicherheit", level: 4, maxLevel: 5 },
      { id: "3", name: "Erste Hilfe", level: 3, maxLevel: 5 },
    ],
    skillsets: [{ id: "1", name: "Lagerist", fit: 92 }],
    trainings: [
      { id: "1", name: "Gabelstapler-Schulung", status: "valid" as const, completedAt: "2024-06-15", expiresAt: "2025-06-15" },
      { id: "2", name: "Brandschutz", status: "expiring" as const, completedAt: "2023-12-20", expiresAt: "2024-12-20" },
      { id: "3", name: "Erste-Hilfe-Kurs", status: "valid" as const, completedAt: "2024-03-10", expiresAt: "2026-03-10" },
    ],
  },
  {
    id: "2",
    firstName: "Elena",
    lastName: "Richter",
    personnelNumber: "120002",
    costCenter: "Logistik",
    department: "Lager A",
    skills: [
      { id: "1", name: "Gabelstapler", level: 4, maxLevel: 5 },
      { id: "4", name: "Lagerverwaltung", level: 5, maxLevel: 5 },
    ],
    skillsets: [{ id: "1", name: "Lagerist", fit: 85 }],
    trainings: [
      { id: "1", name: "Gabelstapler-Schulung", status: "valid" as const, completedAt: "2024-08-20", expiresAt: "2025-08-20" },
      { id: "4", name: "Arbeitssicherheit", status: "valid" as const, completedAt: "2024-05-05", expiresAt: "2025-05-05" },
    ],
  },
  {
    id: "3",
    firstName: "David",
    lastName: "Fischer",
    personnelNumber: "120003",
    costCenter: "Produktion",
    department: "Fertigung 1",
    skills: [
      { id: "5", name: "Qualitätskontrolle", level: 5, maxLevel: 5 },
      { id: "6", name: "Maschinenbedienung", level: 4, maxLevel: 5 },
    ],
    skillsets: [{ id: "2", name: "Produktionsmitarbeiter", fit: 78 }],
    trainings: [
      { id: "3", name: "Arbeitssicherheit", status: "expired" as const, completedAt: "2023-06-01", expiresAt: "2024-06-01" },
      { id: "5", name: "Brandschutz", status: "expired" as const, completedAt: "2023-05-15", expiresAt: "2024-05-15" },
    ],
  },
  {
    id: "4",
    firstName: "Julia",
    lastName: "Wagner",
    personnelNumber: "120004",
    costCenter: "Logistik",
    department: "Versand",
    skills: [
      { id: "7", name: "Fahrzeugführung", level: 5, maxLevel: 5 },
      { id: "8", name: "Navigation", level: 4, maxLevel: 5 },
    ],
    skillsets: [{ id: "3", name: "Fahrer", fit: 95 }],
    trainings: [
      { id: "4", name: "Gefahrgut-Transport", status: "valid" as const, completedAt: "2024-09-12", expiresAt: "2025-09-12" },
      { id: "6", name: "Ladungssicherung", status: "valid" as const, completedAt: "2024-07-08", expiresAt: "2026-07-08" },
    ],
  },
  {
    id: "5",
    firstName: "Stefan",
    lastName: "Baumann",
    personnelNumber: "120005",
    costCenter: "Produktion",
    department: "Fertigung 2",
    skills: [
      { id: "9", name: "Schweißen", level: 5, maxLevel: 5 },
      { id: "10", name: "Mechanik", level: 4, maxLevel: 5 },
    ],
    skillsets: [{ id: "2", name: "Produktionsmitarbeiter", fit: 88 }],
    trainings: [
      { id: "5", name: "Schweißer-Zertifikat", status: "valid" as const, completedAt: "2024-02-28", expiresAt: "2027-02-28" },
      { id: "7", name: "Arbeitssicherheit", status: "expiring" as const, completedAt: "2023-12-01", expiresAt: "2024-12-01" },
    ],
  },
  {
    id: "6",
    firstName: "Lisa",
    lastName: "Kramer",
    personnelNumber: "120006",
    costCenter: "Logistik",
    department: "Lager B",
    skills: [
      { id: "1", name: "Gabelstapler", level: 3, maxLevel: 5 },
      { id: "11", name: "Verpackung", level: 5, maxLevel: 5 },
    ],
    skillsets: [{ id: "1", name: "Lagerist", fit: 72 }],
    trainings: [
      { id: "1", name: "Gabelstapler-Schulung", status: "pending" as const, completedAt: null, expiresAt: null },
      { id: "8", name: "Brandschutz", status: "pending" as const, completedAt: null, expiresAt: null },
    ],
  },
];

const costCenters = ["Alle", "Logistik", "Produktion", "IT", "Verwaltung"];

export default function Employees() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCostCenter, setSelectedCostCenter] = useState("Alle");
  const [selectedEmployee, setSelectedEmployee] = useState<typeof mockEmployees[0] | null>(null);

  const filteredEmployees = mockEmployees.filter((emp) => {
    const matchesSearch =
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.personnelNumber.includes(searchTerm);
    const matchesCostCenter =
      selectedCostCenter === "Alle" || emp.costCenter === selectedCostCenter;
    return matchesSearch && matchesCostCenter;
  });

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
            {costCenters.map((cc) => (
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
            {...employee}
            onClick={() => setSelectedEmployee(employee)}
          />
        ))}
      </div>

      <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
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
                      <span>{selectedEmployee.costCenter}</span>
                      <span>|</span>
                      <span>{selectedEmployee.department}</span>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <Tabs defaultValue="jobprofiles" className="flex-1 overflow-hidden flex flex-col">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="jobprofiles" className="flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5" />
                    Tätigkeiten
                  </TabsTrigger>
                  <TabsTrigger value="skills" className="flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" />
                    Skills
                  </TabsTrigger>
                  <TabsTrigger value="trainings" className="flex items-center gap-1">
                    <GraduationCap className="h-3.5 w-3.5" />
                    Unterweisungen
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
                            <StatusBadge status="verified" size="sm" />
                          </div>
                        </div>
                      ))}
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
                      {selectedEmployee.skillsets.map((skillset) => (
                        <Card
                          key={skillset.id}
                          className="overflow-hidden"
                        >
                          <CardHeader className="p-3 pb-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-3">
                                <Layers className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                <span className="font-medium text-sm">{skillset.name}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FitIndicator percentage={skillset.fit} size="sm" showLabel={false} />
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
                      {selectedEmployee.skillsets.length === 0 && (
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
