import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { getRecentlyVisited } from "@/hooks/useRecentlyVisited";
import {
  Users,
  Award,
  GraduationCap,
  Layers,
  Building2,
  Search,
  LayoutDashboard,
  ClipboardList,
  Grid3X3,
  Sparkles,
  Bot,
  Settings,
  History,
} from "lucide-react";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  department: string | null;
}

interface Skill {
  id: string;
  name: string;
  category: string;
}

interface Training {
  id: string;
  name: string;
  category: string;
}

interface JobProfile {
  id: string;
  name: string;
  description: string | null;
}

interface CostCenter {
  id: string;
  name: string;
  code: string;
}

const navigationItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard, keywords: ["übersicht", "start", "home"] },
  { title: "Team-Übersicht", url: "/team", icon: ClipboardList, keywords: ["team", "status", "ampel"] },
  { title: "Mitarbeiter", url: "/employees", icon: Users, keywords: ["mitarbeiter", "personal", "angestellte"] },
  { title: "Qualifikationen", url: "/skills", icon: Award, keywords: ["skills", "fähigkeiten", "kompetenzen"] },
  { title: "Unterweisungen", url: "/trainings", icon: GraduationCap, keywords: ["schulungen", "kurse", "training"] },
  { title: "Tätigkeitsprofile", url: "/job-profiles", icon: Layers, keywords: ["profile", "tätigkeiten", "jobs"] },
  { title: "Qualifikations-Matrix", url: "/matrix/skills", icon: Grid3X3, keywords: ["matrix", "skill-matrix"] },
  { title: "Unterweisungs-Matrix", url: "/matrix/trainings", icon: Grid3X3, keywords: ["matrix", "training-matrix"] },
  { title: "Schnellzuweisung", url: "/bulk-assign", icon: Sparkles, keywords: ["bulk", "masse", "zuweisung"] },
  { title: "KI-Assistent", url: "/ai-assistant", icon: Bot, keywords: ["ai", "ki", "assistent", "hilfe"] },
  { title: "Kostenstellen", url: "/cost-centers", icon: Building2, keywords: ["kostenstellen", "organisation"] },
  { title: "Einstellungen", url: "/settings", icon: Settings, keywords: ["einstellungen", "settings", "konfiguration"] },
];

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [recentlyVisited, setRecentlyVisited] = useState<ReturnType<typeof getRecentlyVisited>>([]);
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (open) {
      setRecentlyVisited(getRecentlyVisited());
    }
  }, [open]);

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: skills = [] } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const { data: trainings = [] } = useQuery<Training[]>({
    queryKey: ["/api/trainings"],
  });

  const { data: jobProfiles = [] } = useQuery<JobProfile[]>({
    queryKey: ["/api/job-profiles"],
  });

  const { data: costCenters = [] } = useQuery<CostCenter[]>({
    queryKey: ["/api/cost-centers"],
  });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleSelect = useCallback((url: string) => {
    setOpen(false);
    setLocation(url);
  }, [setLocation]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground border rounded-md hover-elevate transition-colors w-full max-w-[240px]"
        data-testid="button-global-search"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Suchen...</span>
        <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">Strg</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Suche nach Mitarbeitern, Skills, Unterweisungen..." />
        <CommandList>
          <CommandEmpty>
            <div className="flex flex-col items-center py-6 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium mb-1">Keine Ergebnisse gefunden</p>
              <p className="text-xs text-muted-foreground">
                Versuchen Sie einen anderen Suchbegriff oder navigieren Sie direkt zu einer Seite.
              </p>
            </div>
          </CommandEmpty>

          {recentlyVisited.length > 0 && (
            <>
              <CommandGroup heading="Zuletzt besucht">
                {recentlyVisited.map((employee) => (
                  <CommandItem
                    key={`recent-${employee.id}`}
                    value={`zuletzt ${employee.firstName} ${employee.lastName} ${employee.personnelNumber}`}
                    onSelect={() => handleSelect(`/employees/${employee.id}`)}
                  >
                    <History className="mr-2 h-4 w-4 text-muted-foreground" />
                    <div className="mr-2">
                      <EmployeeAvatar
                        firstName={employee.firstName}
                        lastName={employee.lastName}
                        size="sm"
                      />
                    </div>
                    <div className="flex flex-col">
                      <span>{employee.firstName} {employee.lastName}</span>
                      <span className="text-xs text-muted-foreground font-mono">{employee.personnelNumber}</span>
                    </div>
                    {employee.costCenterName && (
                      <Badge variant="outline" className="ml-auto text-xs">
                        {employee.costCenterName}
                      </Badge>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
            </>
          )}

          <CommandGroup heading="Navigation">
            {navigationItems.map((item) => (
              <CommandItem
                key={item.url}
                value={`${item.title} ${item.keywords.join(" ")}`}
                onSelect={() => handleSelect(item.url)}
              >
                <item.icon className="mr-2 h-4 w-4" />
                <span>{item.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Mitarbeiter">
            {employees.slice(0, 5).map((employee) => (
              <CommandItem
                key={employee.id}
                value={`${employee.firstName} ${employee.lastName} ${employee.personnelNumber}`}
                onSelect={() => handleSelect(`/employees/${employee.id}`)}
              >
                <div className="mr-2">
                  <EmployeeAvatar
                    firstName={employee.firstName}
                    lastName={employee.lastName}
                    size="sm"
                  />
                </div>
                <div className="flex flex-col">
                  <span>{employee.firstName} {employee.lastName}</span>
                  <span className="text-xs text-muted-foreground font-mono">{employee.personnelNumber}</span>
                </div>
              </CommandItem>
            ))}
            {employees.length > 5 && (
              <CommandItem onSelect={() => handleSelect("/employees")}>
                <Users className="mr-2 h-4 w-4" />
                <span className="text-muted-foreground">
                  +{employees.length - 5} weitere Mitarbeiter...
                </span>
              </CommandItem>
            )}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Qualifikationen">
            {skills.slice(0, 5).map((skill) => (
              <CommandItem
                key={skill.id}
                value={`${skill.name} ${skill.category}`}
                onSelect={() => handleSelect("/skills")}
              >
                <Award className="mr-2 h-4 w-4" />
                <span>{skill.name}</span>
                <Badge variant="secondary" className="ml-2 text-xs">
                  {skill.category}
                </Badge>
              </CommandItem>
            ))}
            {skills.length > 5 && (
              <CommandItem onSelect={() => handleSelect("/skills")}>
                <Award className="mr-2 h-4 w-4" />
                <span className="text-muted-foreground">
                  +{skills.length - 5} weitere Skills...
                </span>
              </CommandItem>
            )}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Unterweisungen">
            {trainings.slice(0, 5).map((training) => (
              <CommandItem
                key={training.id}
                value={`${training.name} ${training.category}`}
                onSelect={() => handleSelect("/trainings")}
              >
                <GraduationCap className="mr-2 h-4 w-4" />
                <span>{training.name}</span>
                <Badge variant="secondary" className="ml-2 text-xs">
                  {training.category}
                </Badge>
              </CommandItem>
            ))}
            {trainings.length > 5 && (
              <CommandItem onSelect={() => handleSelect("/trainings")}>
                <GraduationCap className="mr-2 h-4 w-4" />
                <span className="text-muted-foreground">
                  +{trainings.length - 5} weitere Unterweisungen...
                </span>
              </CommandItem>
            )}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Tätigkeitsprofile">
            {jobProfiles.slice(0, 5).map((profile) => (
              <CommandItem
                key={profile.id}
                value={`${profile.name} ${profile.description || ""}`}
                onSelect={() => handleSelect("/job-profiles")}
              >
                <Layers className="mr-2 h-4 w-4" />
                <span>{profile.name}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
