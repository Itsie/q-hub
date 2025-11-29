import { useState } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Search,
  Plus,
  Layers,
  Award,
  GraduationCap,
  Users,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const availableSkills = [
  { id: "1", name: "Gabelstapler-Bedienung", category: "Logistik", maxLevel: 5 },
  { id: "2", name: "Erste Hilfe", category: "Sicherheit", maxLevel: 3 },
  { id: "3", name: "Gefahrstoffe", category: "Sicherheit", maxLevel: 4 },
  { id: "4", name: "Qualitätskontrolle", category: "Produktion", maxLevel: 5 },
  { id: "5", name: "Schweißen", category: "Produktion", maxLevel: 3 },
  { id: "6", name: "Lagerverwaltung", category: "Logistik", maxLevel: 5 },
  { id: "7", name: "Maschinenbedienung", category: "Produktion", maxLevel: 5 },
  { id: "8", name: "SAP-Bedienung", category: "IT", maxLevel: 3 },
  { id: "9", name: "Fahrzeugführung", category: "Logistik", maxLevel: 5 },
  { id: "10", name: "Navigation", category: "Logistik", maxLevel: 4 },
];

const availableTrainings = [
  { id: "1", name: "Gabelstapler-Schulung", category: "Sicherheit", validityMonths: 12 },
  { id: "2", name: "Erste-Hilfe-Kurs", category: "Sicherheit", validityMonths: 24 },
  { id: "3", name: "Brandschutz-Unterweisung", category: "Sicherheit", validityMonths: 12 },
  { id: "4", name: "Gefahrstoff-Unterweisung", category: "Sicherheit", validityMonths: 12 },
  { id: "5", name: "Arbeitssicherheit Allgemein", category: "Sicherheit", validityMonths: 12 },
  { id: "6", name: "DSGVO-Schulung", category: "Compliance", validityMonths: 24 },
  { id: "7", name: "Ladungssicherung", category: "Logistik", validityMonths: 24 },
  { id: "8", name: "Gefahrgut-Transport", category: "Logistik", validityMonths: 12 },
];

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
  description: string;
  skillRequirements: SkillRequirement[];
  trainingRequirements: TrainingRequirement[];
  assignedEmployees: number;
  isActive: boolean;
}

const mockJobProfiles: JobProfile[] = [
  {
    id: "1",
    name: "Lagerist",
    description: "Verantwortlich für Wareneingang, Lagerung und Kommissionierung",
    skillRequirements: [
      { skillId: "1", skillName: "Gabelstapler-Bedienung", requiredLevel: 3, maxLevel: 5, isMandatory: true },
      { skillId: "6", skillName: "Lagerverwaltung", requiredLevel: 2, maxLevel: 5, isMandatory: true },
      { skillId: "2", skillName: "Erste Hilfe", requiredLevel: 1, maxLevel: 3, isMandatory: false },
    ],
    trainingRequirements: [
      { trainingId: "1", trainingName: "Gabelstapler-Schulung", isMandatory: true },
      { trainingId: "3", trainingName: "Brandschutz-Unterweisung", isMandatory: true },
      { trainingId: "5", trainingName: "Arbeitssicherheit Allgemein", isMandatory: true },
    ],
    assignedEmployees: 12,
    isActive: true,
  },
  {
    id: "2",
    name: "Produktionsmitarbeiter",
    description: "Mitarbeiter in der Fertigung und Produktion",
    skillRequirements: [
      { skillId: "4", skillName: "Qualitätskontrolle", requiredLevel: 2, maxLevel: 5, isMandatory: true },
      { skillId: "7", skillName: "Maschinenbedienung", requiredLevel: 3, maxLevel: 5, isMandatory: true },
    ],
    trainingRequirements: [
      { trainingId: "5", trainingName: "Arbeitssicherheit Allgemein", isMandatory: true },
      { trainingId: "3", trainingName: "Brandschutz-Unterweisung", isMandatory: true },
    ],
    assignedEmployees: 24,
    isActive: true,
  },
  {
    id: "3",
    name: "Fahrer",
    description: "Transport und Auslieferung von Waren",
    skillRequirements: [
      { skillId: "9", skillName: "Fahrzeugführung", requiredLevel: 4, maxLevel: 5, isMandatory: true },
      { skillId: "10", skillName: "Navigation", requiredLevel: 3, maxLevel: 4, isMandatory: true },
    ],
    trainingRequirements: [
      { trainingId: "7", trainingName: "Ladungssicherung", isMandatory: true },
      { trainingId: "8", trainingName: "Gefahrgut-Transport", isMandatory: false },
      { trainingId: "5", trainingName: "Arbeitssicherheit Allgemein", isMandatory: true },
    ],
    assignedEmployees: 8,
    isActive: true,
  },
  {
    id: "4",
    name: "Schweißer",
    description: "Spezialist für Schweißarbeiten in der Produktion",
    skillRequirements: [
      { skillId: "5", skillName: "Schweißen", requiredLevel: 2, maxLevel: 3, isMandatory: true },
      { skillId: "7", skillName: "Maschinenbedienung", requiredLevel: 2, maxLevel: 5, isMandatory: false },
    ],
    trainingRequirements: [
      { trainingId: "5", trainingName: "Arbeitssicherheit Allgemein", isMandatory: true },
      { trainingId: "3", trainingName: "Brandschutz-Unterweisung", isMandatory: true },
    ],
    assignedEmployees: 6,
    isActive: true,
  },
];

export default function JobProfiles() {
  const [searchTerm, setSearchTerm] = useState("");
  const [jobProfiles, setJobProfiles] = useState(mockJobProfiles);
  const [selectedProfile, setSelectedProfile] = useState<JobProfile | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<JobProfile | null>(null);
  const [activeEditTab, setActiveEditTab] = useState("info");

  const filteredProfiles = jobProfiles.filter((profile) =>
    profile.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openEditDialog = (profile?: JobProfile) => {
    if (profile) {
      setEditingProfile({ ...profile });
    } else {
      setEditingProfile({
        id: Date.now().toString(),
        name: "",
        description: "",
        skillRequirements: [],
        trainingRequirements: [],
        assignedEmployees: 0,
        isActive: true,
      });
    }
    setActiveEditTab("info");
    setIsEditDialogOpen(true);
  };

  const handleAddSkill = (skill: typeof availableSkills[0]) => {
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

  const handleAddTraining = (training: typeof availableTrainings[0]) => {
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
    
    const existingIndex = jobProfiles.findIndex(p => p.id === editingProfile.id);
    if (existingIndex >= 0) {
      const updated = [...jobProfiles];
      updated[existingIndex] = editingProfile;
      setJobProfiles(updated);
    } else {
      setJobProfiles([...jobProfiles, editingProfile]);
    }
    
    setIsEditDialogOpen(false);
    setEditingProfile(null);
  };

  return (
    <div className="space-y-6" data-testid="page-job-profiles">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Tätigkeitsbeschreibungen</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Anforderungsprofile mit Skills und Unterweisungen definieren
          </p>
        </div>
        <Button onClick={() => openEditDialog()} data-testid="button-create-profile">
          <Plus className="h-4 w-4 mr-2" />
          Neue Tätigkeitsbeschreibung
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
            data-testid="input-search-profiles"
          />
        </div>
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
                      {profile.assignedEmployees} Mitarbeiter zugewiesen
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
                {profile.description}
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
                      {selectedProfile.description}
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

                  <Separator />

                  <div>
                    <h3 className="text-sm font-medium flex items-center gap-2 mb-3">
                      <Users className="h-4 w-4" />
                      Zugewiesene Mitarbeiter ({selectedProfile.assignedEmployees})
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Diese Tätigkeitsbeschreibung ist {selectedProfile.assignedEmployees} Mitarbeitern zugewiesen.
                    </p>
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
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          {editingProfile && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {editingProfile.assignedEmployees === 0 && !jobProfiles.find(p => p.id === editingProfile.id)
                    ? "Neue Tätigkeitsbeschreibung"
                    : "Tätigkeitsbeschreibung bearbeiten"}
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
                        value={editingProfile.description}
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
                    <div className="space-y-2">
                      <Label>Skills hinzufügen</Label>
                      <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto p-2 border rounded-lg">
                        {availableSkills
                          .filter(s => !editingProfile.skillRequirements.some(sr => sr.skillId === s.id))
                          .map((skill) => (
                            <Button
                              key={skill.id}
                              variant="outline"
                              size="sm"
                              className="justify-start text-left h-auto py-2"
                              onClick={() => handleAddSkill(skill)}
                            >
                              <Plus className="h-3 w-3 mr-2 shrink-0" />
                              <div className="truncate">
                                <span className="text-xs">{skill.name}</span>
                                <span className="text-[10px] text-muted-foreground ml-1">
                                  (max Lv.{skill.maxLevel})
                                </span>
                              </div>
                            </Button>
                          ))}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label>Ausgewählte Skills ({editingProfile.skillRequirements.length})</Label>
                      {editingProfile.skillRequirements.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">
                          Noch keine Skills ausgewählt
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {editingProfile.skillRequirements.map((skill) => (
                            <div
                              key={skill.skillId}
                              className="p-3 rounded-lg border space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-sm">{skill.skillName}</span>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => handleRemoveSkill(skill.skillId)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="flex-1">
                                  <Label className="text-xs text-muted-foreground">
                                    Erforderliches Level: {skill.requiredLevel}/{skill.maxLevel}
                                  </Label>
                                  <Slider
                                    value={[skill.requiredLevel]}
                                    min={1}
                                    max={skill.maxLevel}
                                    step={1}
                                    onValueChange={([value]) => handleUpdateSkillLevel(skill.skillId, value)}
                                    className="mt-2"
                                  />
                                </div>
                                <div className="flex items-center gap-2">
                                  <Checkbox
                                    id={`mandatory-${skill.skillId}`}
                                    checked={skill.isMandatory}
                                    onCheckedChange={() => handleToggleSkillMandatory(skill.skillId)}
                                  />
                                  <Label htmlFor={`mandatory-${skill.skillId}`} className="text-xs">
                                    Pflicht
                                  </Label>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="trainings" className="mt-0 space-y-4">
                    <div className="space-y-2">
                      <Label>Unterweisungen hinzufügen</Label>
                      <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto p-2 border rounded-lg">
                        {availableTrainings
                          .filter(t => !editingProfile.trainingRequirements.some(tr => tr.trainingId === t.id))
                          .map((training) => (
                            <Button
                              key={training.id}
                              variant="outline"
                              size="sm"
                              className="justify-start text-left h-auto py-2"
                              onClick={() => handleAddTraining(training)}
                            >
                              <Plus className="h-3 w-3 mr-2 shrink-0" />
                              <div className="truncate">
                                <span className="text-xs">{training.name}</span>
                              </div>
                            </Button>
                          ))}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label>Ausgewählte Unterweisungen ({editingProfile.trainingRequirements.length})</Label>
                      {editingProfile.trainingRequirements.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">
                          Noch keine Unterweisungen ausgewählt
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {editingProfile.trainingRequirements.map((training) => (
                            <div
                              key={training.trainingId}
                              className="flex items-center justify-between p-3 rounded-lg border"
                            >
                              <div className="flex items-center gap-3">
                                <GraduationCap className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                                <span className="font-medium text-sm">{training.trainingName}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2">
                                  <Checkbox
                                    id={`mandatory-training-${training.trainingId}`}
                                    checked={training.isMandatory}
                                    onCheckedChange={() => handleToggleTrainingMandatory(training.trainingId)}
                                  />
                                  <Label htmlFor={`mandatory-training-${training.trainingId}`} className="text-xs">
                                    Pflicht
                                  </Label>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => handleRemoveTraining(training.trainingId)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </ScrollArea>
              </Tabs>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Abbrechen
                </Button>
                <Button 
                  onClick={handleSaveProfile}
                  disabled={!editingProfile.name.trim()}
                >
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
