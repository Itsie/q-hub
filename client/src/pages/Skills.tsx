import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkillCard } from "@/components/SkillCard";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Search,
  Plus,
  Award,
  Star,
  Users,
  Loader2,
  Sparkles,
  FilterX,
  ChevronRight,
} from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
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
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Skill } from "@shared/schema";

const categories = ["Alle", "Logistik", "Sicherheit", "Produktion", "IT"];

interface EmployeeSkill {
  id: string;
  skillId: string;
  name: string;
  level: number;
  maxLevel: number;
  isVerified: boolean;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenter: string | null;
  skills: EmployeeSkill[];
}

function generateLevels(maxLevel: number) {
  const levelNames = ["Anfänger", "Grundkenntnisse", "Fortgeschritten", "Erfahren", "Experte"];
  return Array.from({ length: maxLevel }, (_, i) => ({
    id: String(i + 1),
    name: levelNames[i] || `Stufe ${i + 1}`,
    sortOrder: i + 1,
  }));
}

export default function Skills() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Alle");
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  const [newSkill, setNewSkill] = useState({
    name: "",
    category: "",
    description: "",
    maxLevel: 5,
  });

  const { data: skills = [], isLoading } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const employeesWithSelectedSkill = selectedSkill
    ? employees
        .map((emp) => {
          const skill = emp.skills.find((s) => s.skillId === selectedSkill.id);
          return skill ? { ...emp, skillLevel: skill.level, isVerified: skill.isVerified } : null;
        })
        .filter((emp): emp is Employee & { skillLevel: number; isVerified: boolean } => emp !== null)
        .sort((a, b) => b.skillLevel - a.skillLevel)
    : [];

  const createMutation = useMutation({
    mutationFn: async (skill: typeof newSkill) => {
      return apiRequest("POST", "/api/skills", {
        name: skill.name,
        category: skill.category,
        description: skill.description || null,
        maxLevel: skill.maxLevel,
        isActive: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/skills"] });
      setIsCreateDialogOpen(false);
      setNewSkill({ name: "", category: "", description: "", maxLevel: 5 });
      toast({ title: "Qualifikation erstellt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Erstellen", variant: "destructive" });
    },
  });

  const filteredSkills = skills.filter((skill) => {
    const matchesSearch = skill.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Alle" || skill.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryCounts = skills.reduce((acc, skill) => {
    acc[skill.category] = (acc[skill.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="page-skills-loading">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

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

      {filteredSkills.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredSkills.map((skill) => (
            <SkillCard
              key={skill.id}
              id={skill.id}
              name={skill.name}
              description={skill.description || ""}
              category={skill.category}
              levels={generateLevels(skill.maxLevel)}
              isGlobal={true}
              employeeCount={0}
              onEdit={() => console.log("Skill bearbeiten:", skill.id)}
              onClick={() => setSelectedSkill(skill)}
            />
          ))}
        </div>
      ) : skills.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Noch keine Qualifikationen definiert"
          description="Erstellen Sie die erste Qualifikation, um Mitarbeiter-Skills zu tracken."
          actionLabel="Qualifikation erstellen"
          onAction={() => setIsCreateDialogOpen(true)}
          testId="empty-state-skills"
        />
      ) : (
        <EmptyState
          icon={FilterX}
          title="Keine Treffer für Ihre Suche"
          description="Versuchen Sie andere Suchbegriffe oder wählen Sie eine andere Kategorie."
          actionLabel="Filter zurücksetzen"
          onAction={() => {
            setSearchTerm("");
            setSelectedCategory("Alle");
          }}
          testId="empty-state-skills-filter"
        />
      )}

      <Dialog open={!!selectedSkill} onOpenChange={() => setSelectedSkill(null)}>
        <DialogContent className="max-w-lg">
          <DialogDescription className="sr-only">Details zur ausgewählten Qualifikation</DialogDescription>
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
                      <Badge variant="secondary" className="text-xs">Global</Badge>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {selectedSkill.description || "Keine Beschreibung"}
                </p>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    Level-Definitionen
                  </h4>
                  <div className="space-y-2">
                    {generateLevels(selectedSkill.maxLevel).map((level) => (
                      <div
                        key={level.id}
                        className="flex items-center justify-between p-2 rounded-md bg-muted/30"
                      >
                        <span className="text-sm">{level.name}</span>
                        <SkillLevelBadge
                          level={level.sortOrder}
                          maxLevel={selectedSkill.maxLevel}
                          size="sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>Mitarbeiter mit dieser Qualifikation</span>
                    <Badge variant="secondary" className="text-xs ml-auto">
                      {employeesWithSelectedSkill.length}
                    </Badge>
                  </h4>
                  
                  {employeesWithSelectedSkill.length > 0 ? (
                    <ScrollArea className="h-[200px] rounded-md border">
                      <div className="p-2 space-y-1">
                        {employeesWithSelectedSkill.map((emp) => (
                          <div
                            key={emp.id}
                            className="flex items-center gap-3 p-2 rounded-md hover-elevate cursor-pointer"
                            onClick={() => {
                              setSelectedSkill(null);
                              setLocation(`/employees/${emp.id}`);
                            }}
                            data-testid={`employee-skill-item-${emp.id}`}
                          >
                            <EmployeeAvatar
                              firstName={emp.firstName}
                              lastName={emp.lastName}
                              size="sm"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {emp.firstName} {emp.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground font-mono">
                                {emp.personnelNumber}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <SkillLevelBadge
                                level={emp.skillLevel}
                                maxLevel={selectedSkill.maxLevel}
                                size="sm"
                              />
                              {emp.isVerified && (
                                <Badge variant="outline" className="text-[10px] px-1.5">
                                  Verifiziert
                                </Badge>
                              )}
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  ) : (
                    <div className="py-6 text-center text-sm text-muted-foreground border rounded-md">
                      <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>Noch keine Mitarbeiter mit dieser Qualifikation</p>
                    </div>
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
            <DialogDescription>Erstellen Sie eine neue Qualifikation für den Katalog</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="skill-name">Name</Label>
              <Input
                id="skill-name"
                placeholder="Qualifikationsname eingeben"
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                data-testid="input-skill-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-category">Kategorie</Label>
              <Select
                value={newSkill.category}
                onValueChange={(value) => setNewSkill({ ...newSkill, category: value })}
              >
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
                value={newSkill.description}
                onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })}
                data-testid="textarea-skill-description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-max-level">Maximale Stufe</Label>
              <Input
                id="skill-max-level"
                type="number"
                min={1}
                max={10}
                value={newSkill.maxLevel}
                onChange={(e) => setNewSkill({ ...newSkill, maxLevel: parseInt(e.target.value) || 5 })}
                data-testid="input-skill-max-level"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => createMutation.mutate(newSkill)}
              disabled={!newSkill.name || !newSkill.category || createMutation.isPending}
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Qualifikation erstellen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
