import { useState } from "react";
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
import {
  Award,
  Layers,
  GraduationCap,
  Users,
  Search,
  Check,
  Calendar,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockEmployees = [
  { id: "1", firstName: "Marcus", lastName: "Bergmann", personnelNumber: "120001", costCenter: "Logistik" },
  { id: "2", firstName: "Elena", lastName: "Richter", personnelNumber: "120002", costCenter: "Logistik" },
  { id: "3", firstName: "David", lastName: "Fischer", personnelNumber: "120003", costCenter: "Produktion" },
  { id: "4", firstName: "Julia", lastName: "Wagner", personnelNumber: "120004", costCenter: "Logistik" },
  { id: "5", firstName: "Stefan", lastName: "Baumann", personnelNumber: "120005", costCenter: "Produktion" },
  { id: "6", firstName: "Lisa", lastName: "Kramer", personnelNumber: "120006", costCenter: "Logistik" },
];

// todo: remove mock functionality
const mockSkills = [
  { id: "1", name: "Gabelstapler-Bedienung", category: "Logistik", maxLevel: 5 },
  { id: "2", name: "Erste Hilfe", category: "Sicherheit", maxLevel: 5 },
  { id: "3", name: "Gefahrstoffe", category: "Sicherheit", maxLevel: 5 },
  { id: "4", name: "IT-Systeme", category: "IT", maxLevel: 5 },
  { id: "5", name: "Lagerverwaltung", category: "Logistik", maxLevel: 5 },
  { id: "6", name: "Verpackung", category: "Logistik", maxLevel: 5 },
];

// todo: remove mock functionality
const mockTrainings = [
  { id: "1", name: "Gabelstapler-Schulung", category: "Sicherheit", validityMonths: 24 },
  { id: "2", name: "Erste-Hilfe-Zertifizierung", category: "Sicherheit", validityMonths: 12 },
  { id: "3", name: "Brandschutz-Schulung", category: "Sicherheit", validityMonths: 12 },
  { id: "4", name: "Gefahrgut-Unterweisung", category: "Compliance", validityMonths: 24 },
  { id: "5", name: "DSGVO-Schulung", category: "Compliance", validityMonths: 12 },
];

// todo: remove mock functionality
const mockSkillsets = [
  { id: "1", name: "Lagerist", skills: 8 },
  { id: "2", name: "Produktionsmitarbeiter", skills: 6 },
  { id: "3", name: "Fahrer", skills: 5 },
  { id: "4", name: "IT-Support-Spezialist", skills: 7 },
];

const categories = ["Logistik", "Sicherheit", "IT", "Compliance"];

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

  const filteredTrainings = mockTrainings.filter((t) =>
    t.name.toLowerCase().includes(trainingSearchTerm.toLowerCase())
  );

  const filteredEmployeesForTraining = mockEmployees.filter((emp) =>
    `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(employeeSearchTerm.toLowerCase())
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

  const handleAssignTraining = () => {
    if (selectedTraining && selectedEmployeesForTraining.size > 0) {
      toast({
        title: "Unterweisung zugewiesen",
        description: `Unterweisung wurde ${selectedEmployeesForTraining.size} Mitarbeiter(n) zugewiesen.`,
      });
      setSelectedEmployeesForTraining(new Set());
      setSelectedTraining("");
    }
  };

  const handleAssignSkillset = () => {
    if (selectedSkillset && selectedEmployeesForSkillset.size > 0) {
      toast({
        title: "Tätigkeitsbeschreibung zugewiesen",
        description: `Tätigkeitsbeschreibung wurde ${selectedEmployeesForSkillset.size} Mitarbeiter(n) zugewiesen.`,
      });
      setSelectedEmployeesForSkillset(new Set());
      setSelectedSkillset("");
    }
  };

  return (
    <div className="space-y-6" data-testid="page-bulk-assignment">
      <div>
        <h1 className="text-2xl font-semibold">Schnellzuweisung</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Qualifikationen, Unterweisungen oder Tätigkeitsbeschreibungen schnell mehreren Mitarbeitern zuweisen
        </p>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList>
          <TabsTrigger value="skills" className="flex items-center gap-1.5">
            <Award className="h-4 w-4" />
            Qualifikationen
          </TabsTrigger>
          <TabsTrigger value="trainings" className="flex items-center gap-1.5">
            <GraduationCap className="h-4 w-4" />
            Unterweisungen
          </TabsTrigger>
          <TabsTrigger value="skillsets" className="flex items-center gap-1.5">
            <Layers className="h-4 w-4" />
            Tätigkeitsbeschreibungen
          </TabsTrigger>
        </TabsList>

        <TabsContent value="skills" className="mt-6">
          <BulkAssignmentPanel
            employees={mockEmployees}
            skills={mockSkills}
            categories={categories}
            onAssign={(employees, skills) => {
              toast({
                title: "Qualifikationen zugewiesen",
                description: `${skills.length} Qualifikation(en) wurden ${employees.length} Mitarbeiter(n) zugewiesen.`,
              });
            }}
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
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-2.5 w-2.5" />
                              {training.validityMonths} Monate
                            </span>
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
                    disabled={!selectedTraining || selectedEmployeesForTraining.size === 0}
                  >
                    <Check className="h-4 w-4 mr-2" />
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
                    <CardTitle className="text-sm font-medium">Tätigkeitsbeschreibung auswählen</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Tätigkeitsbeschreibungen suchen..."
                    value={skillsetSearchTerm}
                    onChange={(e) => setSkillsetSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
                <ScrollArea className="h-[calc(100vh-400px)] min-h-[280px] pr-3">
                  <div className="space-y-1">
                    {mockSkillsets.map((skillset) => (
                      <div
                        key={skillset.id}
                        className={`flex items-center gap-3 p-3 rounded-md cursor-pointer transition-colors ${
                          selectedSkillset === skillset.id ? "bg-primary/10" : "hover:bg-muted"
                        }`}
                        onClick={() => setSelectedSkillset(skillset.id)}
                      >
                        <div className="h-8 w-8 rounded-md bg-purple-500/10 flex items-center justify-center">
                          <Layers className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{skillset.name}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {skillset.skills} Qualifikationen
                          </p>
                        </div>
                        {selectedSkillset === skillset.id && (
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
                    {mockEmployees.map((employee) => (
                      <div
                        key={employee.id}
                        className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition-colors ${
                          selectedEmployeesForSkillset.has(employee.id) ? "bg-primary/10" : "hover:bg-muted"
                        }`}
                        onClick={() => toggleEmployeeForSkillset(employee.id)}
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
                    disabled={!selectedSkillset || selectedEmployeesForSkillset.size === 0}
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Tätigkeitsbeschreibung zuweisen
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
