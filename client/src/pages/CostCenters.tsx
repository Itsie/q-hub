import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CostCenterTree } from "@/components/CostCenterTree";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  Users,
  Award,
  Layers,
  Plus,
  Search,
  Edit,
  ChevronRight,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// todo: remove mock functionality
const mockCostCenters = [
  {
    id: "1",
    number: "100000",
    name: "Logistik",
    isParent: true,
    employeeCount: 120,
    children: [
      { id: "1-1", number: "110000", name: "Lager A", isParent: false, employeeCount: 45 },
      { id: "1-2", number: "120000", name: "Lager B", isParent: false, employeeCount: 38 },
      { id: "1-3", number: "130000", name: "Versand", isParent: false, employeeCount: 37 },
    ],
  },
  {
    id: "2",
    number: "200000",
    name: "Produktion",
    isParent: true,
    employeeCount: 85,
    children: [
      { id: "2-1", number: "210000", name: "Fertigung 1", isParent: false, employeeCount: 42 },
      { id: "2-2", number: "220000", name: "Fertigung 2", isParent: false, employeeCount: 43 },
    ],
  },
  {
    id: "3",
    number: "300000",
    name: "IT",
    isParent: true,
    employeeCount: 28,
    children: [
      { id: "3-1", number: "310000", name: "Infrastruktur", isParent: false, employeeCount: 12 },
      { id: "3-2", number: "320000", name: "Entwicklung", isParent: false, employeeCount: 16 },
    ],
  },
  {
    id: "4",
    number: "400000",
    name: "Verwaltung",
    isParent: true,
    employeeCount: 15,
    children: [
      { id: "4-1", number: "410000", name: "Personal", isParent: false, employeeCount: 8 },
      { id: "4-2", number: "420000", name: "Finanzen", isParent: false, employeeCount: 7 },
    ],
  },
];

// todo: remove mock functionality
const mockCostCenterDetails = {
  "1-1": {
    employees: [
      { id: "1", firstName: "Marcus", lastName: "Bergmann", personnelNumber: "120001" },
      { id: "2", firstName: "Elena", lastName: "Richter", personnelNumber: "120002" },
      { id: "4", firstName: "Julia", lastName: "Wagner", personnelNumber: "120004" },
    ],
    skillsets: [
      { id: "1", name: "Lagerist", assigned: 35 },
      { id: "2", name: "Staplerfahrer", assigned: 20 },
    ],
    topSkills: [
      { id: "1", name: "Gabelstapler-Bedienung", count: 42 },
      { id: "2", name: "Lagerverwaltung", count: 38 },
      { id: "3", name: "Arbeitssicherheit", count: 45 },
    ],
  },
};

export default function CostCenters() {
  const [selectedCostCenter, setSelectedCostCenter] = useState<any>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const details = selectedCostCenter ? mockCostCenterDetails["1-1"] : null;

  return (
    <div className="space-y-6" data-testid="page-cost-centers">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Kostenstellen</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Organisationsstruktur und Kostenstellen-Hierarchie verwalten
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-cost-center">
          <Plus className="h-4 w-4 mr-2" />
          Kostenstelle hinzufügen
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Organisationsstruktur
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px] pr-3">
              <CostCenterTree
                costCenters={mockCostCenters}
                selectedId={selectedCostCenter?.id}
                onSelect={setSelectedCostCenter}
              />
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium">
                {selectedCostCenter ? (
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    {selectedCostCenter.name}
                    <Badge variant="outline" className="text-xs font-mono">
                      {selectedCostCenter.number}
                    </Badge>
                  </div>
                ) : (
                  "Kostenstelle auswählen"
                )}
              </CardTitle>
              {selectedCostCenter && (
                <Button variant="outline" size="sm">
                  <Edit className="h-3.5 w-3.5 mr-1" />
                  Bearbeiten
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {selectedCostCenter && details ? (
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-2xl font-bold">{selectedCostCenter.employeeCount}</p>
                    <p className="text-xs text-muted-foreground">Mitarbeiter</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Layers className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-2xl font-bold">{details.skillsets.length}</p>
                    <p className="text-xs text-muted-foreground">Skillsets</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Award className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-2xl font-bold">{details.topSkills.length}</p>
                    <p className="text-xs text-muted-foreground">Top Skills</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    Aktuelle Mitarbeiter
                  </h4>
                  <div className="space-y-2">
                    {details.employees.map((employee) => (
                      <div
                        key={employee.id}
                        className="flex items-center justify-between p-2 rounded-md hover-elevate cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <EmployeeAvatar
                            firstName={employee.firstName}
                            lastName={employee.lastName}
                            size="sm"
                          />
                          <div>
                            <p className="text-sm font-medium">
                              {employee.firstName} {employee.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {employee.personnelNumber}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Award className="h-4 w-4 text-muted-foreground" />
                    Top Skills
                  </h4>
                  <div className="space-y-2">
                    {details.topSkills.map((skill) => (
                      <div
                        key={skill.id}
                        className="flex items-center justify-between p-2 rounded-md bg-muted/30"
                      >
                        <span className="text-sm">{skill.name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {skill.count} Mitarbeiter
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] text-muted-foreground">
                <Building2 className="h-12 w-12 mb-4 opacity-20" />
                <p className="text-sm">Wählen Sie eine Kostenstelle zur Detailansicht</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Kostenstelle hinzufügen</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cc-number">Kostenstellennummer</Label>
              <Input id="cc-number" placeholder="z.B. 150000" data-testid="input-cc-number" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cc-name">Name</Label>
              <Input id="cc-name" placeholder="z.B. Lager C" data-testid="input-cc-name" />
            </div>
            <div className="space-y-2">
              <Label>Übergeordnete Kostenstelle</Label>
              <Select>
                <SelectTrigger data-testid="select-parent-cc">
                  <SelectValue placeholder="Übergeordnete auswählen (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Keine (Oberste Ebene)</SelectItem>
                  <SelectItem value="1">100000 - Logistik</SelectItem>
                  <SelectItem value="2">200000 - Produktion</SelectItem>
                  <SelectItem value="3">300000 - IT</SelectItem>
                  <SelectItem value="4">400000 - Verwaltung</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={() => {
              console.log("Kostenstelle erstellen");
              setIsCreateDialogOpen(false);
            }}>
              Erstellen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
