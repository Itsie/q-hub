import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrainingCard } from "@/components/TrainingCard";
import {
  Search,
  Plus,
  GraduationCap,
  Users,
  Clock,
  Calendar,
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
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

const mockTrainings = [
  {
    id: "1",
    name: "Gabelstapler-Schulung",
    description: "Sicherheitsunterweisung für die Bedienung von Gabelstaplern gemäß BGV D27.",
    category: "Sicherheit",
    validityMonths: 12,
    priority: "high" as const,
    isRequired: true,
    employeeCount: 89,
    completionRate: 94,
  },
  {
    id: "2",
    name: "Erste-Hilfe-Kurs",
    description: "Grundlegende Erste-Hilfe-Maßnahmen und Notfallversorgung am Arbeitsplatz.",
    category: "Sicherheit",
    validityMonths: 24,
    priority: "high" as const,
    isRequired: true,
    employeeCount: 156,
    completionRate: 87,
  },
  {
    id: "3",
    name: "Brandschutz-Unterweisung",
    description: "Verhalten im Brandfall, Fluchtwege, Umgang mit Feuerlöschern.",
    category: "Sicherheit",
    validityMonths: 12,
    priority: "high" as const,
    isRequired: true,
    employeeCount: 203,
    completionRate: 91,
  },
  {
    id: "4",
    name: "Gefahrstoff-Unterweisung",
    description: "Sicherer Umgang mit Gefahrstoffen gemäß GefStoffV.",
    category: "Sicherheit",
    validityMonths: 12,
    priority: "medium" as const,
    isRequired: true,
    employeeCount: 67,
    completionRate: 82,
  },
  {
    id: "5",
    name: "DSGVO-Schulung",
    description: "Datenschutz-Grundverordnung und betrieblicher Datenschutz.",
    category: "Compliance",
    validityMonths: 24,
    priority: "medium" as const,
    isRequired: true,
    employeeCount: 145,
    completionRate: 78,
  },
  {
    id: "6",
    name: "Arbeitssicherheit Allgemein",
    description: "Allgemeine Unterweisung zur Arbeitssicherheit nach ArbSchG.",
    category: "Sicherheit",
    validityMonths: 12,
    priority: "high" as const,
    isRequired: true,
    employeeCount: 203,
    completionRate: 95,
  },
  {
    id: "7",
    name: "Ladungssicherung",
    description: "Vorschriften und Techniken zur sicheren Ladungssicherung.",
    category: "Logistik",
    validityMonths: 24,
    priority: "medium" as const,
    isRequired: false,
    employeeCount: 34,
    completionRate: 88,
  },
  {
    id: "8",
    name: "Hygiene-Schulung",
    description: "Hygieneanforderungen und -vorschriften am Arbeitsplatz.",
    category: "Qualität",
    validityMonths: 12,
    priority: "low" as const,
    isRequired: false,
    employeeCount: 45,
    completionRate: 92,
  },
];

const categories = ["Alle", "Sicherheit", "Compliance", "Logistik", "Qualität"];

const priorityLabels = {
  high: "Hoch",
  medium: "Mittel",
  low: "Niedrig",
};

export default function Trainings() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Alle");
  const [selectedTraining, setSelectedTraining] = useState<typeof mockTrainings[0] | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const filteredTrainings = mockTrainings.filter((training) => {
    const matchesSearch = training.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Alle" || training.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryCounts = mockTrainings.reduce((acc, training) => {
    acc[training.category] = (acc[training.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6" data-testid="page-trainings">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Unterweisungskatalog</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Unterweisungen und Schulungen verwalten
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-training">
          <Plus className="h-4 w-4 mr-2" />
          Unterweisung erstellen
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Badge
            key={cat}
            variant={selectedCategory === cat ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
            {cat !== "Alle" && categoryCounts[cat] && (
              <span className="ml-1.5 text-[10px] opacity-70">({categoryCounts[cat]})</span>
            )}
          </Badge>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Unterweisungen suchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
            data-testid="input-search-trainings"
          />
        </div>
        <Badge variant="secondary" className="text-xs">
          {filteredTrainings.length} Unterweisungen
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredTrainings.map((training) => (
          <TrainingCard
            key={training.id}
            {...training}
            onEdit={() => console.log("Unterweisung bearbeiten:", training.id)}
            onClick={() => setSelectedTraining(training)}
          />
        ))}
      </div>

      <Dialog open={!!selectedTraining} onOpenChange={() => setSelectedTraining(null)}>
        <DialogContent className="max-w-lg">
          {selectedTraining && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-cyan-500/10">
                    <GraduationCap className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <div>
                    <DialogTitle>{selectedTraining.name}</DialogTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {selectedTraining.category}
                      </Badge>
                      {selectedTraining.isRequired ? (
                        <Badge variant="secondary" className="text-xs">Pflicht</Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs">Optional</Badge>
                      )}
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {selectedTraining.description}
                </p>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Clock className="h-4 w-4" />
                      <span className="text-xs">Gültigkeit</span>
                    </div>
                    <p className="text-sm font-medium">{selectedTraining.validityMonths} Monate</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Calendar className="h-4 w-4" />
                      <span className="text-xs">Priorität</span>
                    </div>
                    <p className="text-sm font-medium">{priorityLabels[selectedTraining.priority]}</p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{selectedTraining.employeeCount} Mitarbeiter zugewiesen</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Abschlussrate</span>
                    <span className="font-medium">{selectedTraining.completionRate}%</span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${selectedTraining.completionRate}%` }}
                    />
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedTraining(null)}>
                  Schließen
                </Button>
                <Button>
                  Unterweisung bearbeiten
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Neue Unterweisung erstellen</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="training-name">Name</Label>
              <Input id="training-name" placeholder="Unterweisungsname eingeben" data-testid="input-training-name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="training-category">Kategorie</Label>
              <Select>
                <SelectTrigger data-testid="select-training-category">
                  <SelectValue placeholder="Kategorie auswählen" />
                </SelectTrigger>
                <SelectContent>
                  {categories.filter(c => c !== "Alle").map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="training-description">Beschreibung</Label>
              <Textarea
                id="training-description"
                placeholder="Unterweisung beschreiben..."
                className="resize-none"
                data-testid="textarea-training-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="training-validity">Gültigkeit (Monate)</Label>
                <Input
                  id="training-validity"
                  type="number"
                  placeholder="z.B. 12"
                  data-testid="input-training-validity"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="training-priority">Priorität</Label>
                <Select>
                  <SelectTrigger data-testid="select-training-priority">
                    <SelectValue placeholder="Auswählen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">Hoch</SelectItem>
                    <SelectItem value="medium">Mittel</SelectItem>
                    <SelectItem value="low">Niedrig</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="training-required" className="rounded" />
              <Label htmlFor="training-required" className="text-sm font-normal cursor-pointer">
                Pflichtunterweisung
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={() => {
              console.log("Unterweisung erstellen");
              setIsCreateDialogOpen(false);
            }}>
              Unterweisung erstellen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
