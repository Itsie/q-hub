import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkillCard } from "@/components/SkillCard";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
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
  ChevronLeft,
  Check,
  Pencil,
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
import type { Skill, SkillLevel } from "@shared/schema";

const categories = ["Alle", "Logistik", "Sicherheit", "Produktion", "IT", "Qualität", "Führung", "Verwaltung"];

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

interface SkillFormData {
  name: string;
  category: string;
  description: string;
  maxLevel: number;
  levelNames: string[];
}

const defaultLevelNames = ["Anfänger", "Grundkenntnisse", "Fortgeschritten", "Erfahren", "Experte"];

function getDefaultFormData(): SkillFormData {
  return {
    name: "",
    category: "",
    description: "",
    maxLevel: 5,
    levelNames: [...defaultLevelNames],
  };
}

interface SkillConfiguratorProps {
  isOpen: boolean;
  onClose: () => void;
  editSkill?: Skill | null;
}

function SkillConfigurator({ isOpen, onClose, editSkill }: SkillConfiguratorProps) {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<SkillFormData>(getDefaultFormData());
  const [isInitialized, setIsInitialized] = useState(false);
  const isEditMode = !!editSkill;

  const { data: existingLevels = [], isFetched: levelsFetched } = useQuery<SkillLevel[]>({
    queryKey: ["/api/skills", editSkill?.id, "levels"],
    enabled: !!editSkill?.id,
  });

  useEffect(() => {
    if (!isOpen) {
      setIsInitialized(false);
      return;
    }

    if (isInitialized) return;

    if (editSkill) {
      if (!levelsFetched) return;
      
      const levelNames = [...defaultLevelNames];
      existingLevels.forEach((lvl) => {
        if (lvl.level >= 1 && lvl.level <= 5) {
          levelNames[lvl.level - 1] = lvl.name;
        }
      });
      setFormData({
        name: editSkill.name,
        category: editSkill.category,
        description: editSkill.description || "",
        maxLevel: editSkill.maxLevel,
        levelNames,
      });
      setIsInitialized(true);
    } else {
      setFormData(getDefaultFormData());
      setIsInitialized(true);
    }
    setStep(1);
  }, [editSkill, existingLevels, isOpen, levelsFetched, isInitialized]);

  const createSkillMutation = useMutation({
    mutationFn: async (data: SkillFormData) => {
      const response = await apiRequest("POST", "/api/skills", {
        name: data.name,
        category: data.category,
        description: data.description || null,
        maxLevel: data.maxLevel,
        isActive: true,
      });
      return response.json();
    },
  });

  const updateSkillMutation = useMutation({
    mutationFn: async (data: SkillFormData) => {
      return apiRequest("PATCH", `/api/skills/${editSkill!.id}`, {
        name: data.name,
        category: data.category,
        description: data.description || null,
        maxLevel: data.maxLevel,
      });
    },
  });

  const saveLevelsMutation = useMutation({
    mutationFn: async ({ skillId, levels }: { skillId: string; levels: { level: number; name: string }[] }) => {
      return apiRequest("PUT", `/api/skills/${skillId}/levels`, { levels });
    },
  });

  const handleSubmit = async () => {
    try {
      let skillId: string;

      if (isEditMode) {
        await updateSkillMutation.mutateAsync(formData);
        skillId = editSkill!.id;
      } else {
        const result = await createSkillMutation.mutateAsync(formData);
        skillId = result.id;
      }

      const levels = formData.levelNames.slice(0, formData.maxLevel).map((name, index) => ({
        level: index + 1,
        name,
      }));
      await saveLevelsMutation.mutateAsync({ skillId, levels });

      queryClient.invalidateQueries({ queryKey: ["/api/skills"] });
      queryClient.invalidateQueries({ queryKey: ["/api/skills", skillId, "levels"] });
      
      toast({
        title: isEditMode ? "Qualifikation aktualisiert" : "Qualifikation erstellt",
        description: `"${formData.name}" wurde erfolgreich ${isEditMode ? "aktualisiert" : "erstellt"}.`,
      });
      onClose();
    } catch (error) {
      toast({
        title: "Fehler",
        description: `Qualifikation konnte nicht ${isEditMode ? "aktualisiert" : "erstellt"} werden.`,
        variant: "destructive",
      });
    }
  };

  const isPending = createSkillMutation.isPending || updateSkillMutation.isPending || saveLevelsMutation.isPending;

  const canProceedStep1 = formData.name.trim().length > 0;
  const canProceedStep2 = formData.category.length > 0;
  const canProceedStep3 = formData.levelNames.slice(0, formData.maxLevel).every((name) => name.trim().length > 0);

  const handleLevelNameChange = (index: number, value: string) => {
    const newNames = [...formData.levelNames];
    newNames[index] = value;
    setFormData({ ...formData, levelNames: newNames });
  };

  const handleMaxLevelChange = (value: number) => {
    const newLevelNames = [...formData.levelNames];
    while (newLevelNames.length < value) {
      newLevelNames.push(defaultLevelNames[newLevelNames.length] || `Stufe ${newLevelNames.length + 1}`);
    }
    setFormData({ ...formData, maxLevel: value, levelNames: newLevelNames });
  };

  const stepTitles = ["Grunddaten", "Kategorie & Beschreibung", "Stufen konfigurieren"];
  const progressPercent = (step / 3) * 100;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isEditMode ? <Pencil className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            {isEditMode ? "Qualifikation bearbeiten" : "Neue Qualifikation erstellen"}
          </DialogTitle>
          <DialogDescription>
            Schritt {step} von 3: {stepTitles[step - 1]}
          </DialogDescription>
        </DialogHeader>

        <Progress value={progressPercent} className="h-1" />

        <div className="py-4 min-h-[200px]">
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="skill-name" className="text-base font-medium">
                  Wie heißt die Qualifikation?
                </Label>
                <Input
                  id="skill-name"
                  placeholder="z.B. Gabelstapler-Bedienung, SAP-Grundlagen..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="text-lg"
                  autoFocus
                  data-testid="input-skill-name"
                />
                <p className="text-xs text-muted-foreground">
                  Wählen Sie einen eindeutigen, beschreibenden Namen.
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="skill-category" className="text-base font-medium">
                  Kategorie
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger data-testid="select-skill-category">
                    <SelectValue placeholder="Kategorie auswählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.filter((c) => c !== "Alle").map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="skill-description" className="text-base font-medium">
                  Beschreibung <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Textarea
                  id="skill-description"
                  placeholder="Beschreiben Sie die Qualifikation und ihre Anforderungen..."
                  className="resize-none min-h-[100px]"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  data-testid="textarea-skill-description"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-base font-medium">Anzahl der Stufen</Label>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <Button
                      key={num}
                      type="button"
                      variant={formData.maxLevel === num ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleMaxLevelChange(num)}
                      data-testid={`button-level-count-${num}`}
                    >
                      {num}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Wählen Sie, wie viele Kompetenzstufen diese Qualifikation haben soll.
                </p>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label className="text-base font-medium">Stufen benennen</Label>
                <div className="space-y-2">
                  {Array.from({ length: formData.maxLevel }, (_, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                        {i + 1}
                      </div>
                      <Input
                        value={formData.levelNames[i] || ""}
                        onChange={(e) => handleLevelNameChange(i, e.target.value)}
                        placeholder={`Stufe ${i + 1} benennen...`}
                        className="flex-1"
                        data-testid={`input-level-name-${i + 1}`}
                      />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Geben Sie jeder Stufe einen aussagekräftigen Namen.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          <div>
            {step > 1 && (
              <Button variant="ghost" onClick={() => setStep(step - 1)} disabled={isPending}>
                <ChevronLeft className="h-4 w-4 mr-1" />
                Zurück
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} disabled={isPending}>
              Abbrechen
            </Button>
            {step < 3 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={(step === 1 && !canProceedStep1) || (step === 2 && !canProceedStep2)}
              >
                Weiter
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={!canProceedStep3 || isPending}>
                {isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 mr-2" />
                )}
                {isEditMode ? "Speichern" : "Erstellen"}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function generateLevels(maxLevel: number, customLevels?: SkillLevel[]) {
  const levelNames = ["Anfänger", "Grundkenntnisse", "Fortgeschritten", "Erfahren", "Experte"];
  return Array.from({ length: maxLevel }, (_, i) => {
    const customLevel = customLevels?.find((l) => l.level === i + 1);
    return {
      id: String(i + 1),
      name: customLevel?.name || levelNames[i] || `Stufe ${i + 1}`,
      sortOrder: i + 1,
    };
  });
}

export default function Skills() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Alle");
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isConfiguratorOpen, setIsConfiguratorOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);

  const { data: skills = [], isLoading } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: selectedSkillLevels = [] } = useQuery<SkillLevel[]>({
    queryKey: ["/api/skills", selectedSkill?.id, "levels"],
    enabled: !!selectedSkill?.id,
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

  const filteredSkills = skills.filter((skill) => {
    const matchesSearch = skill.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Alle" || skill.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryCounts = skills.reduce((acc, skill) => {
    acc[skill.category] = (acc[skill.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleCreateNew = () => {
    setEditingSkill(null);
    setIsConfiguratorOpen(true);
  };

  const handleEdit = (skill: Skill) => {
    setSelectedSkill(null);
    setEditingSkill(skill);
    setIsConfiguratorOpen(true);
  };

  const handleCloseConfigurator = () => {
    setIsConfiguratorOpen(false);
    setEditingSkill(null);
  };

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
        <Button onClick={handleCreateNew} data-testid="button-create-skill">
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
              employeeCount={employees.filter((e) => e.skills.some((s) => s.skillId === skill.id)).length}
              onEdit={() => handleEdit(skill)}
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
          onAction={handleCreateNew}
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
                    {generateLevels(selectedSkill.maxLevel, selectedSkillLevels).map((level) => (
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
                <Button onClick={() => handleEdit(selectedSkill)}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Bearbeiten
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <SkillConfigurator
        isOpen={isConfiguratorOpen}
        onClose={handleCloseConfigurator}
        editSkill={editingSkill}
      />
    </div>
  );
}
