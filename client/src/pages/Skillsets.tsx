import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkillsetCard } from "@/components/SkillsetCard";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import {
  Search,
  Plus,
  Layers,
  Award,
  Users,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// todo: remove mock functionality
const mockSkillsets = [
  {
    id: "1",
    name: "Lagerist",
    description: "Komplettes Skillset für Lageroperationen einschließlich Gabelstaplerbedienung, Sicherheitsprotokolle und Lagerverwaltung.",
    version: "2.1",
    skillCount: 8,
    requiredSkillCount: 5,
    employeeCount: 45,
    isActive: true,
    skills: [
      { id: "1", name: "Gabelstapler-Bedienung", minLevel: 3, maxLevel: 5, isRequired: true },
      { id: "2", name: "Erste Hilfe", minLevel: 2, maxLevel: 3, isRequired: true },
      { id: "3", name: "Arbeitssicherheit", minLevel: 3, maxLevel: 5, isRequired: true },
      { id: "4", name: "Lagerverwaltung", minLevel: 2, maxLevel: 5, isRequired: true },
      { id: "5", name: "Verpackung", minLevel: 2, maxLevel: 5, isRequired: true },
      { id: "6", name: "Cross-Docking", minLevel: 1, maxLevel: 5, isRequired: false },
      { id: "7", name: "RFID-Systeme", minLevel: 1, maxLevel: 3, isRequired: false },
      { id: "8", name: "Qualitätskontrolle", minLevel: 1, maxLevel: 5, isRequired: false },
    ],
  },
  {
    id: "2",
    name: "Produktionsmitarbeiter",
    description: "Skills für Produktionslinienbetrieb einschließlich Maschinenbedienung, Qualitätskontrolle und Wartung.",
    version: "1.3",
    skillCount: 6,
    requiredSkillCount: 4,
    employeeCount: 32,
    isActive: true,
    skills: [
      { id: "1", name: "Maschinenbedienung", minLevel: 3, maxLevel: 5, isRequired: true },
      { id: "2", name: "Qualitätskontrolle", minLevel: 3, maxLevel: 5, isRequired: true },
      { id: "3", name: "Arbeitssicherheit", minLevel: 3, maxLevel: 5, isRequired: true },
      { id: "4", name: "Grundwartung", minLevel: 2, maxLevel: 5, isRequired: true },
      { id: "5", name: "Prozessoptimierung", minLevel: 1, maxLevel: 5, isRequired: false },
      { id: "6", name: "Dokumentation", minLevel: 1, maxLevel: 3, isRequired: false },
    ],
  },
  {
    id: "3",
    name: "Fahrer",
    description: "Umfassendes Skillset für Transport- und Lieferoperationen.",
    version: "3.0",
    skillCount: 5,
    requiredSkillCount: 4,
    employeeCount: 28,
    isActive: true,
    skills: [
      { id: "1", name: "Führerschein", minLevel: 3, maxLevel: 3, isRequired: true },
      { id: "2", name: "Navigation", minLevel: 2, maxLevel: 5, isRequired: true },
      { id: "3", name: "Ladungssicherung", minLevel: 3, maxLevel: 5, isRequired: true },
      { id: "4", name: "Kundenservice", minLevel: 2, maxLevel: 5, isRequired: true },
      { id: "5", name: "Gefahrgut-Transport", minLevel: 1, maxLevel: 4, isRequired: false },
    ],
  },
  {
    id: "4",
    name: "IT-Support-Spezialist",
    description: "Technischer Support und Systemadministrationskenntnisse für IT-Operationen.",
    version: "1.0",
    skillCount: 7,
    requiredSkillCount: 5,
    employeeCount: 12,
    isActive: true,
    skills: [
      { id: "1", name: "Hardware-Support", minLevel: 3, maxLevel: 5, isRequired: true },
      { id: "2", name: "Software-Fehlerbehebung", minLevel: 3, maxLevel: 5, isRequired: true },
      { id: "3", name: "Netzwerk-Grundlagen", minLevel: 2, maxLevel: 5, isRequired: true },
      { id: "4", name: "SAP-Bedienung", minLevel: 2, maxLevel: 3, isRequired: true },
      { id: "5", name: "Sicherheitsbewusstsein", minLevel: 2, maxLevel: 5, isRequired: true },
      { id: "6", name: "Scripting", minLevel: 1, maxLevel: 5, isRequired: false },
      { id: "7", name: "Cloud-Dienste", minLevel: 1, maxLevel: 5, isRequired: false },
    ],
  },
];

export default function Skillsets() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSkillset, setSelectedSkillset] = useState<typeof mockSkillsets[0] | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const filteredSkillsets = mockSkillsets.filter((skillset) =>
    skillset.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6" data-testid="page-skillsets">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Tätigkeitsbeschreibungen</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tätigkeitsprofile und Rollenbeschreibungen definieren und verwalten
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-skillset">
          <Plus className="h-4 w-4 mr-2" />
          Tätigkeitsbeschreibung erstellen
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tätigkeitsbeschreibungen suchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
            data-testid="input-search-skillsets"
          />
        </div>
        <Badge variant="secondary" className="text-xs">
          {filteredSkillsets.length} Tätigkeitsbeschreibungen
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredSkillsets.map((skillset) => (
          <SkillsetCard
            key={skillset.id}
            {...skillset}
            onEdit={() => console.log("Skillset bearbeiten:", skillset.id)}
            onClick={() => setSelectedSkillset(skillset)}
          />
        ))}
      </div>

      <Dialog open={!!selectedSkillset} onOpenChange={() => setSelectedSkillset(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          {selectedSkillset && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-purple-500/10">
                    <Layers className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <DialogTitle className="flex items-center gap-2">
                      {selectedSkillset.name}
                      {selectedSkillset.isActive && (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      )}
                    </DialogTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        Version {selectedSkillset.version}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        <Users className="h-3 w-3 mr-1" />
                        {selectedSkillset.employeeCount} zugewiesen
                      </Badge>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <ScrollArea className="flex-1">
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    {selectedSkillset.description}
                  </p>

                  <Separator />

                  <div>
                    <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                      <Award className="h-4 w-4 text-primary" />
                      Erforderliche Qualifikationen ({selectedSkillset.requiredSkillCount})
                    </h4>
                    <div className="space-y-2">
                      {selectedSkillset.skills
                        .filter((s) => s.isRequired)
                        .map((skill) => (
                          <div
                            key={skill.id}
                            className="flex items-center justify-between p-3 rounded-md bg-muted/30"
                          >
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                              <span className="text-sm font-medium">{skill.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">Min. Stufe:</span>
                              <SkillLevelBadge
                                level={skill.minLevel}
                                maxLevel={skill.maxLevel}
                                size="sm"
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-muted-foreground" />
                      Optionale Qualifikationen ({selectedSkillset.skillCount - selectedSkillset.requiredSkillCount})
                    </h4>
                    <div className="space-y-2">
                      {selectedSkillset.skills
                        .filter((s) => !s.isRequired)
                        .map((skill) => (
                          <div
                            key={skill.id}
                            className="flex items-center justify-between p-3 rounded-md bg-muted/30"
                          >
                            <div className="flex items-center gap-2">
                              <div className="h-4 w-4" />
                              <span className="text-sm">{skill.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">Min. Stufe:</span>
                              <SkillLevelBadge
                                level={skill.minLevel}
                                maxLevel={skill.maxLevel}
                                size="sm"
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </ScrollArea>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedSkillset(null)}>
                  Schließen
                </Button>
                <Button>
                  Tätigkeitsbeschreibung bearbeiten
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Neue Tätigkeitsbeschreibung erstellen</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="skillset-name">Name</Label>
              <Input id="skillset-name" placeholder="z.B. Lagerist" data-testid="input-skillset-name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skillset-description">Beschreibung</Label>
              <Textarea
                id="skillset-description"
                placeholder="Tätigkeitsprofil beschreiben..."
                className="resize-none"
                data-testid="textarea-skillset-description"
              />
            </div>
            <div className="space-y-2">
              <Label>Kostenstelle</Label>
              <Select>
                <SelectTrigger data-testid="select-skillset-cost-center">
                  <SelectValue placeholder="Kostenstelle auswählen" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="global">Global (Alle Kostenstellen)</SelectItem>
                  <SelectItem value="logistics">Logistik</SelectItem>
                  <SelectItem value="production">Produktion</SelectItem>
                  <SelectItem value="it">IT</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={() => {
              console.log("Tätigkeitsbeschreibung erstellen");
              setIsCreateDialogOpen(false);
            }}>
              Tätigkeitsbeschreibung erstellen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
