import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { useToast } from "@/hooks/use-toast";
import { useTour } from "@/hooks/useTour";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Briefcase,
  Sparkles,
  Users,
  Search,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Target,
  TrendingUp,
  Clock,
  Plus,
} from "lucide-react";

interface Project {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  status: "open" | "staffed" | "closed";
  requiredSkills: string | null;
  createdAt: string;
}

interface MatchCandidate {
  employeeId: string;
  employeeName: string;
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  reasoning: string;
}

interface MatchResult {
  projectTitle: string;
  projectDescription: string;
  candidates: MatchCandidate[];
  summary: string;
}

interface AIProjectSuggestion {
  title: string;
  description: string;
  requiredSkills: string[];
}

export default function Marketplace() {
  useTour("marketplace");
  
  const { toast } = useToast();
  const [projectDescription, setProjectDescription] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [isMatchDialogOpen, setIsMatchDialogOpen] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<AIProjectSuggestion | null>(null);

  const { data: projects = [], isLoading: loadingProjects } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const openProjects = projects.filter(p => p.status === "open");

  const createProjectMutation = useMutation({
    mutationFn: async (data: { title: string; description: string; requiredSkills?: string }) => {
      const response = await apiRequest("POST", "/api/projects", {
        ...data,
        ownerId: "e1",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setProjectDescription("");
      setAiSuggestion(null);
      toast({
        title: "Projekt erstellt",
        description: "Das Projekt wurde erfolgreich im Marktplatz veröffentlicht.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Fehler",
        description: error.message || "Projekt konnte nicht erstellt werden.",
        variant: "destructive",
      });
    },
  });

  const aiSuggestionMutation = useMutation({
    mutationFn: async (description: string) => {
      const response = await apiRequest("POST", "/api/ai/chat", {
        message: `Analysiere diese Projektbeschreibung und extrahiere daraus einen strukturierten Projektvorschlag.

Beschreibung: "${description}"

Antworte NUR im folgenden JSON-Format:
{
  "title": "Kurzer, prägnanter Projekttitel",
  "description": "Strukturierte Beschreibung des Projekts",
  "requiredSkills": ["Skill 1", "Skill 2", "Skill 3"]
}

Antworte nur mit dem JSON, keine zusätzlichen Erklärungen.`,
        includeEmployeeContext: false,
      });
      const data = await response.json();
      const jsonMatch = data.response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as AIProjectSuggestion;
      }
      throw new Error("KI-Antwort konnte nicht verarbeitet werden");
    },
    onSuccess: (data) => {
      setAiSuggestion(data);
      toast({
        title: "KI-Vorschlag erstellt",
        description: "Die KI hat einen strukturierten Projektvorschlag erstellt.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Fehler",
        description: error.message || "KI-Vorschlag konnte nicht erstellt werden.",
        variant: "destructive",
      });
    },
  });

  const matchCandidatesMutation = useMutation({
    mutationFn: async (projectId: string) => {
      const response = await apiRequest("POST", "/api/ai/match-candidates", { projectId });
      return response.json() as Promise<MatchResult>;
    },
    onSuccess: (data) => {
      setMatchResult(data);
      setIsMatchDialogOpen(true);
    },
    onError: (error: any) => {
      toast({
        title: "Fehler",
        description: error.message || "Kandidaten-Matching fehlgeschlagen.",
        variant: "destructive",
      });
    },
  });

  const matchFromDescriptionMutation = useMutation({
    mutationFn: async (description: string) => {
      const response = await apiRequest("POST", "/api/ai/match-candidates", { description });
      return response.json() as Promise<MatchResult>;
    },
    onSuccess: (data) => {
      setMatchResult(data);
      setIsMatchDialogOpen(true);
    },
    onError: (error: any) => {
      toast({
        title: "Fehler",
        description: error.message || "Kandidaten-Matching fehlgeschlagen.",
        variant: "destructive",
      });
    },
  });

  const handleCreateAiSuggestion = () => {
    if (!projectDescription.trim()) {
      toast({
        title: "Beschreibung erforderlich",
        description: "Bitte beschreiben Sie zuerst das Projekt.",
        variant: "destructive",
      });
      return;
    }
    aiSuggestionMutation.mutate(projectDescription);
  };

  const handlePublishProject = () => {
    if (aiSuggestion) {
      createProjectMutation.mutate({
        title: aiSuggestion.title,
        description: aiSuggestion.description,
        requiredSkills: aiSuggestion.requiredSkills.join(", "),
      });
    }
  };

  const handleFindCandidates = (project: Project) => {
    setSelectedProject(project);
    matchCandidatesMutation.mutate(project.id);
  };

  const handleDirectMatch = () => {
    if (!projectDescription.trim()) {
      toast({
        title: "Beschreibung erforderlich",
        description: "Bitte beschreiben Sie zuerst das Projekt.",
        variant: "destructive",
      });
      return;
    }
    matchFromDescriptionMutation.mutate(projectDescription);
  };

  const handleRequestEmployee = (candidate: MatchCandidate) => {
    toast({
      title: "Anfrage gesendet",
      description: `Anfrage für ${candidate.employeeName} wurde an die Führungskraft gesendet.`,
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-orange-500";
  };

  const getScoreVariant = (score: number): "default" | "secondary" | "destructive" => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "destructive";
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Talent-Marktplatz</h1>
          <p className="text-muted-foreground">
            Finden Sie die besten Mitarbeiter für Ihre Projekte
          </p>
        </div>
        <Badge variant="outline" className="gap-1">
          <Briefcase className="h-3 w-3" />
          {openProjects.length} offene Projekte
        </Badge>
      </div>

      <Card data-testid="card-create-project">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Projekt ausschreiben
          </CardTitle>
          <CardDescription>
            Beschreiben Sie Ihr Projekt und lassen Sie die KI passende Kandidaten finden
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Beschreiben Sie die Aufgabe... (z.B. 'Wir brauchen jemanden für 2 Wochen im Versand, der SAP kann und Erfahrung mit Ladungssicherung hat')"
            value={projectDescription}
            onChange={(e) => setProjectDescription(e.target.value)}
            className="min-h-[100px]"
            data-testid="input-project-description"
          />
          
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleCreateAiSuggestion}
              disabled={aiSuggestionMutation.isPending || !projectDescription.trim()}
              data-testid="button-ai-suggestion"
            >
              {aiSuggestionMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 mr-2" />
              )}
              KI-Vorschlag erstellen
            </Button>
            <Button
              variant="outline"
              onClick={handleDirectMatch}
              disabled={matchFromDescriptionMutation.isPending || !projectDescription.trim()}
              data-testid="button-direct-match"
            >
              {matchFromDescriptionMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              Direkt Kandidaten suchen
            </Button>
          </div>

          {aiSuggestion && (
            <Card className="bg-muted/50" data-testid="card-ai-suggestion">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  KI-Vorschlag
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Titel</p>
                  <p className="font-medium">{aiSuggestion.title}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Beschreibung</p>
                  <p className="text-sm">{aiSuggestion.description}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Benötigte Skills</p>
                  <div className="flex flex-wrap gap-1">
                    {aiSuggestion.requiredSkills.map((skill, idx) => (
                      <Badge key={idx} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  onClick={handlePublishProject}
                  disabled={createProjectMutation.isPending}
                  data-testid="button-publish-project"
                >
                  {createProjectMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  Projekt veröffentlichen
                </Button>
              </CardFooter>
            </Card>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Offene Projekte
          </h2>
        </div>

        {loadingProjects ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-16 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : openProjects.length === 0 ? (
          <Card className="p-8 text-center" data-testid="card-no-projects">
            <div className="flex flex-col items-center gap-3 text-muted-foreground">
              <Briefcase className="h-12 w-12 opacity-20" />
              <p>Noch keine offenen Projekte vorhanden</p>
              <p className="text-sm">Erstellen Sie oben ein neues Projekt, um loszulegen</p>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {openProjects.map((project) => (
              <Card key={project.id} className="hover-elevate" data-testid={`card-project-${project.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{project.title}</CardTitle>
                    <Badge variant="outline" className="shrink-0">
                      <Clock className="h-3 w-3 mr-1" />
                      Offen
                    </Badge>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {project.requiredSkills && (
                    <div className="flex flex-wrap gap-1">
                      {project.requiredSkills.split(",").slice(0, 3).map((skill, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {skill.trim()}
                        </Badge>
                      ))}
                      {project.requiredSkills.split(",").length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{project.requiredSkills.split(",").length - 3}
                        </Badge>
                      )}
                    </div>
                  )}
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    onClick={() => handleFindCandidates(project)}
                    disabled={matchCandidatesMutation.isPending && selectedProject?.id === project.id}
                    data-testid={`button-find-candidates-${project.id}`}
                  >
                    {matchCandidatesMutation.isPending && selectedProject?.id === project.id ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Users className="h-4 w-4 mr-2" />
                    )}
                    Kandidaten finden
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={isMatchDialogOpen} onOpenChange={setIsMatchDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Kandidaten-Matching
            </DialogTitle>
            <DialogDescription>
              {matchResult?.projectTitle || "Projekt"}
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="max-h-[60vh]">
            {matchResult ? (
              <div className="space-y-4 pr-4">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">{matchResult.summary}</p>
                </div>

                {matchResult.candidates.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
                    <p className="text-muted-foreground">Keine passenden Kandidaten gefunden</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {matchResult.candidates.map((candidate, index) => (
                      <Card key={candidate.employeeId} data-testid={`card-candidate-${candidate.employeeId}`}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className="flex items-center gap-3 flex-1">
                              <div className="relative">
                                <EmployeeAvatar
                                  firstName={candidate.employeeName.split(" ")[0]}
                                  lastName={candidate.employeeName.split(" ")[1] || ""}
                                  size="default"
                                />
                                <div className="absolute -top-1 -right-1 bg-background rounded-full p-0.5">
                                  <Badge 
                                    variant={getScoreVariant(candidate.matchScore)}
                                    className="text-xs px-1.5 py-0"
                                  >
                                    #{index + 1}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-medium">{candidate.employeeName}</span>
                                  <Badge 
                                    className={`${getScoreColor(candidate.matchScore)} text-white`}
                                  >
                                    <TrendingUp className="h-3 w-3 mr-1" />
                                    {candidate.matchScore}%
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                  {candidate.reasoning}
                                </p>
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {candidate.matchingSkills.slice(0, 4).map((skill, idx) => (
                                    <Badge key={idx} variant="secondary" className="text-xs">
                                      <CheckCircle2 className="h-3 w-3 mr-1 text-green-500" />
                                      {skill}
                                    </Badge>
                                  ))}
                                  {candidate.missingSkills.slice(0, 2).map((skill, idx) => (
                                    <Badge key={idx} variant="outline" className="text-xs text-muted-foreground">
                                      <AlertCircle className="h-3 w-3 mr-1 text-orange-500" />
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              onClick={() => handleRequestEmployee(candidate)}
                              data-testid={`button-request-${candidate.employeeId}`}
                            >
                              <Send className="h-4 w-4 mr-1" />
                              Anfragen
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
