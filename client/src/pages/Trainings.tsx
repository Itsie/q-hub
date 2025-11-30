import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
  Loader2,
  BookOpen,
  FilterX,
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
import type { Training } from "@shared/schema";

const categories = ["Alle", "Sicherheit", "Compliance", "Logistik", "Qualität"];

export default function Trainings() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Alle");
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  const [newTraining, setNewTraining] = useState({
    name: "",
    category: "",
    description: "",
    validityMonths: 12,
  });

  const { data: trainings = [], isLoading } = useQuery<Training[]>({
    queryKey: ["/api/trainings"],
  });

  const createMutation = useMutation({
    mutationFn: async (training: typeof newTraining) => {
      return apiRequest("POST", "/api/trainings", {
        name: training.name,
        category: training.category,
        description: training.description || null,
        validityMonths: training.validityMonths,
        isActive: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trainings"] });
      setIsCreateDialogOpen(false);
      setNewTraining({ name: "", category: "", description: "", validityMonths: 12 });
      toast({ title: "Unterweisung erstellt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Erstellen", variant: "destructive" });
    },
  });

  const filteredTrainings = trainings.filter((training) => {
    const matchesSearch = training.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Alle" || training.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryCounts = trainings.reduce((acc, training) => {
    acc[training.category] = (acc[training.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="page-trainings-loading">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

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

      {filteredTrainings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTrainings.map((training) => (
            <TrainingCard
              key={training.id}
              id={training.id}
              name={training.name}
              description={training.description || ""}
              category={training.category}
              validityMonths={training.validityMonths || 12}
              priority="medium"
              employeeCount={0}
              completionRate={0}
              onEdit={() => console.log("Unterweisung bearbeiten:", training.id)}
              onClick={() => setSelectedTraining(training)}
            />
          ))}
        </div>
      ) : trainings.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Noch keine Unterweisungen angelegt"
          description="Erstellen Sie die erste Unterweisung, um Schulungsstatus zu verfolgen."
          actionLabel="Unterweisung erstellen"
          onAction={() => setIsCreateDialogOpen(true)}
          testId="empty-state-trainings"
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
          testId="empty-state-trainings-filter"
        />
      )}

      <Dialog open={!!selectedTraining} onOpenChange={() => setSelectedTraining(null)}>
        <DialogContent className="max-w-lg">
          <DialogDescription className="sr-only">Details zur ausgewählten Unterweisung</DialogDescription>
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
                      <Badge variant="secondary" className="text-xs">Pflicht</Badge>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {selectedTraining.description || "Keine Beschreibung"}
                </p>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Clock className="h-4 w-4" />
                      <span className="text-xs">Gültigkeit</span>
                    </div>
                    <p className="text-sm font-medium">{selectedTraining.validityMonths || "Unbegrenzt"} Monate</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Calendar className="h-4 w-4" />
                      <span className="text-xs">Status</span>
                    </div>
                    <p className="text-sm font-medium">{selectedTraining.isActive ? "Aktiv" : "Inaktiv"}</p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>Mitarbeiter mit dieser Unterweisung</span>
                    </div>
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
            <DialogDescription>Erstellen Sie eine neue Unterweisung für den Katalog</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="training-name">Name</Label>
              <Input
                id="training-name"
                placeholder="Unterweisungsname eingeben"
                value={newTraining.name}
                onChange={(e) => setNewTraining({ ...newTraining, name: e.target.value })}
                data-testid="input-training-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="training-category">Kategorie</Label>
              <Select
                value={newTraining.category}
                onValueChange={(value) => setNewTraining({ ...newTraining, category: value })}
              >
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
                value={newTraining.description}
                onChange={(e) => setNewTraining({ ...newTraining, description: e.target.value })}
                data-testid="textarea-training-description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="training-validity">Gültigkeitsdauer (Monate)</Label>
              <Input
                id="training-validity"
                type="number"
                min={1}
                value={newTraining.validityMonths}
                onChange={(e) => setNewTraining({ ...newTraining, validityMonths: parseInt(e.target.value) || 12 })}
                data-testid="input-training-validity"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => createMutation.mutate(newTraining)}
              disabled={!newTraining.name || !newTraining.category || createMutation.isPending}
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Unterweisung erstellen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
