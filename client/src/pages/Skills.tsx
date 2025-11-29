import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkillCard } from "@/components/SkillCard";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import {
  Search,
  Filter,
  Plus,
  Award,
  Star,
  Users,
  X,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

// todo: remove mock functionality
const mockSkills = [
  {
    id: "1",
    name: "Gabelstapler-Bedienung",
    description: "Zertifizierte Bedienung von Gabelstaplern einschließlich Be- und Entladen sowie sicheres Manövrieren in Lagerumgebungen.",
    category: "Logistik",
    validityMonths: 24,
    isGlobal: true,
    levels: [
      { id: "1", name: "Anfänger", sortOrder: 1 },
      { id: "2", name: "Grundkenntnisse", sortOrder: 2 },
      { id: "3", name: "Fortgeschritten", sortOrder: 3 },
      { id: "4", name: "Erfahren", sortOrder: 4 },
      { id: "5", name: "Experte", sortOrder: 5 },
    ],
    employeeCount: 89,
  },
  {
    id: "2",
    name: "Erste Hilfe",
    description: "Grundlegende Erste-Hilfe-Kenntnisse einschließlich HLW, Wundversorgung und Notfallprotokolle.",
    category: "Sicherheit",
    validityMonths: 12,
    isGlobal: true,
    levels: [
      { id: "1", name: "Grundkenntnisse", sortOrder: 1 },
      { id: "2", name: "Zertifiziert", sortOrder: 2 },
      { id: "3", name: "Fortgeschritten", sortOrder: 3 },
    ],
    employeeCount: 156,
  },
  {
    id: "3",
    name: "Gefahrstoffe",
    description: "Handhabung, Lagerung und Transport von Gefahrstoffen gemäß Sicherheitsvorschriften.",
    category: "Sicherheit",
    validityMonths: 12,
    isGlobal: true,
    levels: [
      { id: "1", name: "Sensibilisierung", sortOrder: 1 },
      { id: "2", name: "Betrieblich", sortOrder: 2 },
      { id: "3", name: "Techniker", sortOrder: 3 },
      { id: "4", name: "Spezialist", sortOrder: 4 },
    ],
    employeeCount: 42,
  },
  {
    id: "4",
    name: "Qualitätskontrolle",
    description: "Qualitätssicherungs- und Kontrollverfahren für Fertigungs- und Produktionsprozesse.",
    category: "Produktion",
    isGlobal: true,
    levels: [
      { id: "1", name: "Stufe 1", sortOrder: 1 },
      { id: "2", name: "Stufe 2", sortOrder: 2 },
      { id: "3", name: "Stufe 3", sortOrder: 3 },
      { id: "4", name: "Stufe 4", sortOrder: 4 },
      { id: "5", name: "Stufe 5", sortOrder: 5 },
    ],
    employeeCount: 67,
  },
  {
    id: "5",
    name: "SAP-Bedienung",
    description: "Bedienung und Verwaltung des Enterprise-Resource-Planning-Systems.",
    category: "IT",
    isGlobal: true,
    levels: [
      { id: "1", name: "Anwender", sortOrder: 1 },
      { id: "2", name: "Power-User", sortOrder: 2 },
      { id: "3", name: "Administrator", sortOrder: 3 },
    ],
    employeeCount: 34,
  },
  {
    id: "6",
    name: "Schweißen",
    description: "Metallschweißtechniken einschließlich MIG, TIG und Lichtbogenschweißen.",
    category: "Produktion",
    validityMonths: 36,
    isGlobal: false,
    levels: [
      { id: "1", name: "Lehrling", sortOrder: 1 },
      { id: "2", name: "Geselle", sortOrder: 2 },
      { id: "3", name: "Meister", sortOrder: 3 },
    ],
    employeeCount: 28,
  },
];

const categories = ["Alle", "Logistik", "Sicherheit", "Produktion", "IT"];

export default function Skills() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Alle");
  const [selectedSkill, setSelectedSkill] = useState<typeof mockSkills[0] | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const filteredSkills = mockSkills.filter((skill) => {
    const matchesSearch = skill.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Alle" || skill.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryCounts = mockSkills.reduce((acc, skill) => {
    acc[skill.category] = (acc[skill.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6" data-testid="page-skills">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Qualifikationskatalog</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Qualifikationen der Organisation verwalten
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-skill">
          <Plus className="h-4 w-4 mr-2" />
          Qualifikation erstellen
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
            placeholder="Qualifikationen suchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
            data-testid="input-search-skills"
          />
        </div>
        <Badge variant="secondary" className="text-xs">
          {filteredSkills.length} Qualifikationen
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredSkills.map((skill) => (
          <SkillCard
            key={skill.id}
            {...skill}
            onEdit={() => console.log("Skill bearbeiten:", skill.id)}
            onClick={() => setSelectedSkill(skill)}
          />
        ))}
      </div>

      <Dialog open={!!selectedSkill} onOpenChange={() => setSelectedSkill(null)}>
        <DialogContent className="max-w-lg">
          {selectedSkill && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-primary/10">
                    <Award className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <DialogTitle>{selectedSkill.name}</DialogTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {selectedSkill.category}
                      </Badge>
                      {selectedSkill.isGlobal ? (
                        <Badge variant="secondary" className="text-xs">Global</Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs">Kostenstellenspezifisch</Badge>
                      )}
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {selectedSkill.description}
                </p>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    Level-Definitionen
                  </h4>
                  <div className="space-y-2">
                    {selectedSkill.levels.map((level, idx) => (
                      <div
                        key={level.id}
                        className="flex items-center justify-between p-2 rounded-md bg-muted/30"
                      >
                        <span className="text-sm">{level.name}</span>
                        <SkillLevelBadge
                          level={level.sortOrder}
                          maxLevel={selectedSkill.levels.length}
                          size="sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{selectedSkill.employeeCount} Mitarbeiter haben diese Qualifikation</span>
                  </div>
                  {selectedSkill.validityMonths && (
                    <Badge variant="outline" className="text-xs">
                      Gültigkeit: {selectedSkill.validityMonths} Monate
                    </Badge>
                  )}
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedSkill(null)}>
                  Schließen
                </Button>
                <Button>
                  Qualifikation bearbeiten
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Neue Qualifikation erstellen</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="skill-name">Name</Label>
              <Input id="skill-name" placeholder="Qualifikationsname eingeben" data-testid="input-skill-name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-category">Kategorie</Label>
              <Select>
                <SelectTrigger data-testid="select-skill-category">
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
              <Label htmlFor="skill-description">Beschreibung</Label>
              <Textarea
                id="skill-description"
                placeholder="Qualifikation beschreiben..."
                className="resize-none"
                data-testid="textarea-skill-description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-validity">Gültigkeitsdauer (Monate)</Label>
              <Input
                id="skill-validity"
                type="number"
                placeholder="Leer lassen für unbegrenzte Gültigkeit"
                data-testid="input-skill-validity"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={() => {
              console.log("Qualifikation erstellen");
              setIsCreateDialogOpen(false);
            }}>
              Qualifikation erstellen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
