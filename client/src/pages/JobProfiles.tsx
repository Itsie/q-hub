import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Search,
  Plus,
  Layers,
  Award,
  GraduationCap,
  Users,
  Edit2,
  X,
  Loader2,
  Filter,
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
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Skill, Training } from "@shared/schema";

interface SkillRequirement {
  skillId: string;
  skillName: string;
  requiredLevel: number;
  maxLevel: number;
  isMandatory: boolean;
}

interface TrainingRequirement {
  trainingId: string;
  trainingName: string;
  isMandatory: boolean;
}

interface JobProfile {
  id: string;
  name: string;
  description: string | null;
  skillRequirements: SkillRequirement[];
  trainingRequirements: TrainingRequirement[];
  isActive: boolean;
}

export default function JobProfiles() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProfileFilter, setSelectedProfileFilter] = useState("all");
  const [selectedProfile, setSelectedProfile] = useState<JobProfile | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<JobProfile | null>(null);
  const [activeEditTab, setActiveEditTab] = useState("info");
  const [skillSearchTerm, setSkillSearchTerm] = useState("");
  const [selectedSkillCategory, setSelectedSkillCategory] = useState("all");
  const [trainingSearchTerm, setTrainingSearchTerm] = useState("");
  const [selectedTrainingCategory, setSelectedTrainingCategory] = useState("all");

  const { data: jobProfiles = [], isLoading: loadingProfiles } = useQuery<JobProfile[]>({
    queryKey: ["/api/job-profiles"],
  });

  const { data: skills = [] } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const { data: trainings = [] } = useQuery<Training[]>({
    queryKey: ["/api/trainings"],
  });

  const createMutation = useMutation({
    mutationFn: async (profile: JobProfile) => {
      return apiRequest("POST", "/api/job-profiles", {
        name: profile.name,
        description: profile.description,
        isActive: profile.isActive,
        skillRequirements: profile.skillRequirements.map(sr => ({
          skillId: sr.skillId,
          requiredLevel: sr.requiredLevel,
          isMandatory: sr.isMandatory,
        })),
        trainingRequirements: profile.trainingRequirements.map(tr => ({
          trainingId: tr.trainingId,
          isMandatory: tr.isMandatory,
        })),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/job-profiles"] });
      setIsEditDialogOpen(false);
      setEditingProfile(null);
      toast({ title: "Tätigkeitsprofil erstellt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Erstellen", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (profile: JobProfile) => {
      return apiRequest("PATCH", `/api/job-profiles/${profile.id}`, {
        name: profile.name,
        description: profile.description,
        isActive: profile.isActive,
        skillRequirements: profile.skillRequirements.map(sr => ({
          skillId: sr.skillId,
          requiredLevel: sr.requiredLevel,
          isMandatory: sr.isMandatory,
        })),
        trainingRequirements: profile.trainingRequirements.map(tr => ({
          trainingId: tr.trainingId,
          isMandatory: tr.isMandatory,
        })),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/job-profiles"] });
      setIsEditDialogOpen(false);
      setEditingProfile(null);
      toast({ title: "Tätigkeitsprofil aktualisiert" });
    },
    onError: () => {
      toast({ title: "Fehler beim Aktualisieren", variant: "destructive" });
    },
  });

  const skillCategoryMap = useMemo(() => {
    const map = new Map<string, string>();
    skills.forEach(s => map.set(s.id, s.category));
    return map;
  }, [skills]);

  const profileCategories = useMemo(() => {
    const categories = new Set<string>();
    jobProfiles.forEach(profile => {
      profile.skillRequirements.forEach(sr => {
        const category = skillCategoryMap.get(sr.skillId);
        if (category) categories.add(category);
      });
    });
    return Array.from(categories).sort();
  }, [jobProfiles, skillCategoryMap]);

  useEffect(() => {
    if (selectedProfileFilter !== "all" && !profileCategories.includes(selectedProfileFilter)) {
      setSelectedProfileFilter("all");
    }
  }, [profileCategories, selectedProfileFilter]);

  const filteredProfiles = useMemo(() => {
    return jobProfiles.filter((profile) => {
      const matchesSearch = profile.name.toLowerCase().includes(searchTerm.toLowerCase());
      if (selectedProfileFilter === "all") return matchesSearch;
      
      const hasCategory = profile.skillRequirements.some(sr => {
        return skillCategoryMap.get(sr.skillId) === selectedProfileFilter;
      });
      return matchesSearch && hasCategory;
    });
  }, [jobProfiles, searchTerm, selectedProfileFilter, skillCategoryMap]);

  const skillCategories = useMemo(() => {
    const cats = new Set(skills.map(s => s.category));
    return Array.from(cats).sort();
  }, [skills]);

  const trainingCategories = useMemo(() => {
    const cats = new Set(trainings.map(t => t.category));
    return Array.from(cats).sort();
  }, [trainings]);

  const filteredAvailableSkills = useMemo(() => {
    if (!editingProfile) return [];
    return skills
      .filter(s => !editingProfile.skillRequirements.some(sr => sr.skillId === s.id))
      .filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(skillSearchTerm.toLowerCase());
        const matchesCategory = selectedSkillCategory === "all" || s.category === selectedSkillCategory;
        return matchesSearch && matchesCategory;
      });
  }, [skills, editingProfile, skillSearchTerm, selectedSkillCategory]);

  const filteredAvailableTrainings = useMemo(() => {
    if (!editingProfile) return [];
    return trainings
      .filter(t => !editingProfile.trainingRequirements.some(tr => tr.trainingId === t.id))
      .filter(t => {
        const matchesSearch = t.name.toLowerCase().includes(trainingSearchTerm.toLowerCase());
        const matchesCategory = selectedTrainingCategory === "all" || t.category === selectedTrainingCategory;
        return matchesSearch && matchesCategory;
      });
  }, [trainings, editingProfile, trainingSearchTerm, selectedTrainingCategory]);

  const openEditDialog = (profile?: JobProfile) => {
    if (profile) {
      setEditingProfile({ ...profile });
    } else {
      setEditingProfile({
        id: "",
        name: "",
        description: "",
        skillRequirements: [],
        trainingRequirements: [],
        isActive: true,
      });
    }
    setActiveEditTab("info");
    setSkillSearchTerm("");
    setSelectedSkillCategory("all");
    setTrainingSearchTerm("");
    setSelectedTrainingCategory("all");
    setIsEditDialogOpen(true);
  };

  const handleAddSkill = (skill: Skill) => {
    if (!editingProfile) return;
    if (editingProfile.skillRequirements.some(s => s.skillId === skill.id)) return;
    
    setEditingProfile({
      ...editingProfile,
      skillRequirements: [
        ...editingProfile.skillRequirements,
        {
          skillId: skill.id,
          skillName: skill.name,
          requiredLevel: 1,
          maxLevel: skill.maxLevel,
          isMandatory: true,
        },
      ],
    });
  };

  const handleRemoveSkill = (skillId: string) => {
    if (!editingProfile) return;
    setEditingProfile({
      ...editingProfile,
      skillRequirements: editingProfile.skillRequirements.filter(s => s.skillId !== skillId),
    });
  };

  const handleUpdateSkillLevel = (skillId: string, level: number) => {
    if (!editingProfile) return;
    setEditingProfile({
      ...editingProfile,
      skillRequirements: editingProfile.skillRequirements.map(s =>
        s.skillId === skillId ? { ...s, requiredLevel: level } : s
      ),
    });
  };

  const handleToggleSkillMandatory = (skillId: string) => {
    if (!editingProfile) return;
    setEditingProfile({
      ...editingProfile,
      skillRequirements: editingProfile.skillRequirements.map(s =>
        s.skillId === skillId ? { ...s, isMandatory: !s.isMandatory } : s
      ),
    });
  };

  const handleAddTraining = (training: Training) => {
    if (!editingProfile) return;
    if (editingProfile.trainingRequirements.some(t => t.trainingId === training.id)) return;
    
    setEditingProfile({
      ...editingProfile,
      trainingRequirements: [
        ...editingProfile.trainingRequirements,
        {
          trainingId: training.id,
          trainingName: training.name,
          isMandatory: true,
        },
      ],
    });
  };

  const handleRemoveTraining = (trainingId: string) => {
    if (!editingProfile) return;
    setEditingProfile({
      ...editingProfile,
      trainingRequirements: editingProfile.trainingRequirements.filter(t => t.trainingId !== trainingId),
    });
  };

  const handleToggleTrainingMandatory = (trainingId: string) => {
    if (!editingProfile) return;
    setEditingProfile({
      ...editingProfile,
      trainingRequirements: editingProfile.trainingRequirements.map(t =>
        t.trainingId === trainingId ? { ...t, isMandatory: !t.isMandatory } : t
      ),
    });
  };

  const handleSaveProfile = () => {
    if (!editingProfile) return;
    
    if (editingProfile.id) {
      updateMutation.mutate(editingProfile);
    } else {
      createMutation.mutate(editingProfile);
    }
  };

  if (loadingProfiles) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="page-job-profiles-loading">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-job-profiles">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Tätigkeitsprofile</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Anforderungsprofile mit Skills und Unterweisungen definieren
          </p>
        </div>
        <Button onClick={() => openEditDialog()} data-testid="button-create-profile">
          <Plus className="h-4 w-4 mr-2" />
          Neues Tätigkeitsprofil
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tätigkeitsprofile suchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
            data-testid="input-search-profiles"
          />
        </div>
        <Select value={selectedProfileFilter} onValueChange={setSelectedProfileFilter}>
          <SelectTrigger className="w-[180px]" data-testid="select-profile-category">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Bereich" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Bereiche</SelectItem>
            {profileCategories.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Badge variant="secondary" className="text-xs">
          {filteredProfiles.length} Profile
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredProfiles.map((profile) => (
          <Card
            key={profile.id}
            className="cursor-pointer hover-elevate transition-all"
            onClick={() => setSelectedProfile(profile)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-purple-500/10">
                    <Layers className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{profile.name}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {profile.isActive ? "Aktiv" : "Inaktiv"}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    openEditDialog(profile);
                  }}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground line-clamp-2">
                {profile.description || "Keine Beschreibung"}
              </p>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Award className="h-3.5 w-3.5 text-primary" />
                  <span className="text-xs text-muted-foreground">
                    {profile.skillRequirements.length} Skills erforderlich
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {profile.skillRequirements.slice(0, 3).map((skill) => (
                    <Badge key={skill.skillId} variant="outline" className="text-[10px]">
                      {skill.skillName} (Lv.{skill.requiredLevel})
                    </Badge>
                  ))}
                  {profile.skillRequirements.length > 3 && (
                    <Badge variant="outline" className="text-[10px]">
                      +{profile.skillRequirements.length - 3}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                  <span className="text-xs text-muted-foreground">
                    {profile.trainingRequirements.length} Unterweisungen erforderlich
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {profile.trainingRequirements.slice(0, 2).map((training) => (
                    <Badge key={training.trainingId} variant="outline" className="text-[10px]">
                      {training.trainingName}
                    </Badge>
                  ))}
                  {profile.trainingRequirements.length > 2 && (
                    <Badge variant="outline" className="text-[10px]">
                      +{profile.trainingRequirements.length - 2}
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedProfile} onOpenChange={() => setSelectedProfile(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogDescription className="sr-only">Details zum ausgewählten Tätigkeitsprofil</DialogDescription>
          {selectedProfile && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-purple-500/10">
                    <Layers className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <DialogTitle>{selectedProfile.name}</DialogTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedProfile.description || "Keine Beschreibung"}
                    </p>
                  </div>
                </div>
              </DialogHeader>

              <ScrollArea className="flex-1 pr-4">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium flex items-center gap-2 mb-3">
                      <Award className="h-4 w-4 text-primary" />
                      Erforderliche Skills ({selectedProfile.skillRequirements.length})
                    </h3>
                    <div className="space-y-2">
                      {selectedProfile.skillRequirements.map((skill) => (
                        <div
                          key={skill.skillId}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/30"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-sm">{skill.skillName}</span>
                            {skill.isMandatory && (
                              <Badge variant="secondary" className="text-[10px]">Pflicht</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Level</span>
                            <Badge className="min-w-[3rem] justify-center">
                              {skill.requiredLevel}/{skill.maxLevel}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="text-sm font-medium flex items-center gap-2 mb-3">
                      <GraduationCap className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                      Erforderliche Unterweisungen ({selectedProfile.trainingRequirements.length})
                    </h3>
                    <div className="space-y-2">
                      {selectedProfile.trainingRequirements.map((training) => (
                        <div
                          key={training.trainingId}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/30"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-sm">{training.trainingName}</span>
                            {training.isMandatory ? (
                              <Badge variant="secondary" className="text-[10px]">Pflicht</Badge>
                            ) : (
                              <Badge variant="outline" className="text-[10px]">Optional</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </ScrollArea>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedProfile(null)}>
                  Schließen
                </Button>
                <Button onClick={() => {
                  openEditDialog(selectedProfile);
                  setSelectedProfile(null);
                }}>
                  Bearbeiten
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogDescription className="sr-only">Tätigkeitsprofil bearbeiten oder erstellen</DialogDescription>
          {editingProfile && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {!editingProfile.id
                    ? "Neues Tätigkeitsprofil"
                    : "Tätigkeitsprofil bearbeiten"}
                </DialogTitle>
              </DialogHeader>

              <Tabs value={activeEditTab} onValueChange={setActiveEditTab} className="flex-1 overflow-hidden flex flex-col">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="info">Allgemein</TabsTrigger>
                  <TabsTrigger value="skills" className="flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" />
                    Skills ({editingProfile.skillRequirements.length})
                  </TabsTrigger>
                  <TabsTrigger value="trainings" className="flex items-center gap-1">
                    <GraduationCap className="h-3.5 w-3.5" />
                    Unterweisungen ({editingProfile.trainingRequirements.length})
                  </TabsTrigger>
                </TabsList>

                <ScrollArea className="flex-1 mt-4">
                  <TabsContent value="info" className="mt-0 space-y-4">
                    <div className="space-y-2">
                      <Label>Name</Label>
                      <Input
                        value={editingProfile.name}
                        onChange={(e) => setEditingProfile({ ...editingProfile, name: e.target.value })}
                        placeholder="z.B. Lagerist, Produktionsmitarbeiter..."
                        data-testid="input-profile-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Beschreibung</Label>
                      <Textarea
                        value={editingProfile.description || ""}
                        onChange={(e) => setEditingProfile({ ...editingProfile, description: e.target.value })}
                        placeholder="Beschreiben Sie die Tätigkeit..."
                        className="resize-none"
                        data-testid="textarea-profile-description"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        id="profile-active"
                        checked={editingProfile.isActive}
                        onCheckedChange={(checked) => setEditingProfile({ ...editingProfile, isActive: checked })}
                      />
                      <Label htmlFor="profile-active">Aktiv</Label>
                    </div>
                  </TabsContent>

                  <TabsContent value="skills" className="mt-0 space-y-4">
                    <div className="space-y-3">
                      <Label>Skills hinzufügen</Label>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex-1 min-w-[200px]">
                          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            placeholder="Skills durchsuchen..."
                            value={skillSearchTerm}
                            onChange={(e) => setSkillSearchTerm(e.target.value)}
                            className="pl-9"
                            data-testid="input-skill-search"
                          />
                        </div>
                        <Select value={selectedSkillCategory} onValueChange={setSelectedSkillCategory}>
                          <SelectTrigger className="w-[180px]" data-testid="select-skill-category">
                            <Filter className="h-4 w-4 mr-2" />
                            <SelectValue placeholder="Kategorie" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Alle Kategorien</SelectItem>
                            {skillCategories.map((cat) => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-3 gap-2 max-h-[250px] overflow-y-auto p-2 border rounded-lg">
                        {filteredAvailableSkills.map((skill) => (
                          <Button
                            key={skill.id}
                            variant="outline"
                            size="sm"
                            className="justify-start text-left h-auto py-2"
                            onClick={() => handleAddSkill(skill)}
                          >
                            <Plus className="h-3 w-3 mr-2 shrink-0" />
                            <div className="truncate">
                              <span className="font-medium">{skill.name}</span>
                              <span className="text-xs text-muted-foreground ml-1">({skill.category})</span>
                            </div>
                          </Button>
                        ))}
                        {filteredAvailableSkills.length === 0 && (
                          <p className="col-span-3 text-sm text-muted-foreground text-center py-4">
                            Keine Skills gefunden
                          </p>
                        )}
                      </div>
                    </div>

                    {editingProfile.skillRequirements.length > 0 && (
                      <div className="space-y-2">
                        <Label>Ausgewählte Skills</Label>
                        <div className="space-y-3">
                          {editingProfile.skillRequirements.map((skill) => (
                            <div
                              key={skill.skillId}
                              className="p-3 rounded-lg border space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-sm">{skill.skillName}</span>
                                  <Badge
                                    variant={skill.isMandatory ? "secondary" : "outline"}
                                    className="text-[10px] cursor-pointer"
                                    onClick={() => handleToggleSkillMandatory(skill.skillId)}
                                  >
                                    {skill.isMandatory ? "Pflicht" : "Optional"}
                                  </Badge>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => handleRemoveSkill(skill.skillId)}
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                              <div className="flex items-center gap-4">
                                <span className="text-sm text-muted-foreground w-24">
                                  Level: {skill.requiredLevel}/{skill.maxLevel}
                                </span>
                                <Slider
                                  value={[skill.requiredLevel]}
                                  min={1}
                                  max={skill.maxLevel}
                                  step={1}
                                  onValueChange={([value]) => handleUpdateSkillLevel(skill.skillId, value)}
                                  className="flex-1"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="trainings" className="mt-0 space-y-4">
                    <div className="space-y-3">
                      <Label>Unterweisungen hinzufügen</Label>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex-1 min-w-[200px]">
                          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            placeholder="Unterweisungen durchsuchen..."
                            value={trainingSearchTerm}
                            onChange={(e) => setTrainingSearchTerm(e.target.value)}
                            className="pl-9"
                            data-testid="input-training-search"
                          />
                        </div>
                        <Select value={selectedTrainingCategory} onValueChange={setSelectedTrainingCategory}>
                          <SelectTrigger className="w-[180px]" data-testid="select-training-category">
                            <Filter className="h-4 w-4 mr-2" />
                            <SelectValue placeholder="Kategorie" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Alle Kategorien</SelectItem>
                            {trainingCategories.map((cat) => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-3 gap-2 max-h-[250px] overflow-y-auto p-2 border rounded-lg">
                        {filteredAvailableTrainings.map((training) => (
                          <Button
                            key={training.id}
                            variant="outline"
                            size="sm"
                            className="justify-start text-left h-auto py-2"
                            onClick={() => handleAddTraining(training)}
                          >
                            <Plus className="h-3 w-3 mr-2 shrink-0" />
                            <div className="truncate">
                              <span className="font-medium">{training.name}</span>
                              <span className="text-xs text-muted-foreground ml-1">({training.category})</span>
                            </div>
                          </Button>
                        ))}
                        {filteredAvailableTrainings.length === 0 && (
                          <p className="col-span-3 text-sm text-muted-foreground text-center py-4">
                            Keine Unterweisungen gefunden
                          </p>
                        )}
                      </div>
                    </div>

                    {editingProfile.trainingRequirements.length > 0 && (
                      <div className="space-y-2">
                        <Label>Ausgewählte Unterweisungen</Label>
                        <div className="space-y-2">
                          {editingProfile.trainingRequirements.map((training) => (
                            <div
                              key={training.trainingId}
                              className="flex items-center justify-between p-3 rounded-lg border"
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{training.trainingName}</span>
                                <Badge
                                  variant={training.isMandatory ? "secondary" : "outline"}
                                  className="text-[10px] cursor-pointer"
                                  onClick={() => handleToggleTrainingMandatory(training.trainingId)}
                                >
                                  {training.isMandatory ? "Pflicht" : "Optional"}
                                </Badge>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => handleRemoveTraining(training.trainingId)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabsContent>
                </ScrollArea>
              </Tabs>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Abbrechen
                </Button>
                <Button
                  onClick={handleSaveProfile}
                  disabled={!editingProfile.name || createMutation.isPending || updateMutation.isPending}
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  Speichern
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
