import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmployeeAvatar } from "./EmployeeAvatar";
import { SkillLevelBadge } from "./SkillLevelBadge";
import { Search, Filter, RotateCcw, Download, Loader2, Check, ChevronsUpDown, Briefcase, X } from "lucide-react";
import { exportToCSV } from "@/lib/export";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenter: string;
  jobProfileIds?: string[];
}

interface Skill {
  id: string;
  name: string;
  category: string;
  maxLevel?: number;
}

interface EmployeeSkill {
  id: string;
  employeeId: string;
  skillId: string;
  level: number;
  maxLevel: number;
}

interface JobProfile {
  id: string;
  name: string;
  description?: string | null;
}

interface SkillMatrixProps {
  employees: Employee[];
  skills: Skill[];
  employeeSkills: EmployeeSkill[];
  categories: string[];
  jobProfiles?: JobProfile[];
  onCellClick?: (employeeId: string, skillId: string) => void;
}

const ROW_HEIGHT = 56;
const COLUMN_WIDTH = 100;
const EMPLOYEE_COLUMN_WIDTH = 200;

interface CellEditorProps {
  employeeSkill: EmployeeSkill | undefined;
  employeeId: string;
  skillId: string;
  maxLevel: number;
  onClose: () => void;
}

function CellEditor({ employeeSkill, employeeId, skillId, maxLevel, onClose }: CellEditorProps) {
  const [selectedLevel, setSelectedLevel] = useState<number>(employeeSkill?.level || 1);
  const [showSuccess, setShowSuccess] = useState(false);

  const updateMutation = useMutation({
    mutationFn: async (newLevel: number) => {
      if (!employeeSkill) {
        return apiRequest("POST", `/api/employees/${employeeId}/skills`, {
          skillId,
          level: newLevel,
          isVerified: false,
        });
      }
      return apiRequest("PATCH", `/api/employees/${employeeId}/skills/${employeeSkill.id}`, {
        level: newLevel,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employeeId] });
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
      }, 800);
    },
  });

  const handleLevelSelect = (level: number) => {
    setSelectedLevel(level);
    updateMutation.mutate(level);
  };

  return (
    <div className="p-2 space-y-2">
      <p className="text-xs font-medium text-muted-foreground mb-2">Level wählen:</p>
      <div className="flex gap-1">
        {Array.from({ length: maxLevel }, (_, i) => i + 1).map((level) => (
          <Button
            key={level}
            size="sm"
            variant={selectedLevel === level ? "default" : "outline"}
            className="w-8 h-8 p-0"
            onClick={() => handleLevelSelect(level)}
            disabled={updateMutation.isPending}
            data-testid={`button-level-${level}`}
          >
            {updateMutation.isPending && selectedLevel === level ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : showSuccess && selectedLevel === level ? (
              <Check className="h-3 w-3 text-green-500" />
            ) : (
              level
            )}
          </Button>
        ))}
      </div>
      {updateMutation.isError && (
        <p className="text-xs text-destructive">Fehler beim Speichern</p>
      )}
    </div>
  );
}

interface VirtualCellProps {
  employeeSkill: EmployeeSkill | undefined;
  skill: Skill;
  employeeId: string;
  isUpdating: boolean;
}

function VirtualCell({ employeeSkill, skill, employeeId, isUpdating }: VirtualCellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const maxLevel = skill.maxLevel || 5;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <div
          className={`flex items-center justify-center h-full cursor-pointer hover:bg-muted/50 transition-all ${
            isUpdating ? "animate-pulse bg-primary/10" : ""
          }`}
          data-testid={`cell-${employeeId}-${skill.id}`}
        >
          {employeeSkill ? (
            <SkillLevelBadge
              level={employeeSkill.level}
              maxLevel={employeeSkill.maxLevel}
              size="sm"
            />
          ) : (
            <span className="text-xs text-muted-foreground/50">-</span>
          )}
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="center">
        <CellEditor
          employeeSkill={employeeSkill}
          employeeId={employeeId}
          skillId={skill.id}
          maxLevel={maxLevel}
          onClose={() => setIsOpen(false)}
        />
      </PopoverContent>
    </Popover>
  );
}

export function SkillMatrix({
  employees,
  skills,
  employeeSkills,
  categories,
  jobProfiles = [],
  onCellClick,
}: SkillMatrixProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedJobProfile, setSelectedJobProfile] = useState<string>("all");
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [jobProfileSearchOpen, setJobProfileSearchOpen] = useState(false);
  const [skillSearchOpen, setSkillSearchOpen] = useState(false);
  const [updatingCells, setUpdatingCells] = useState<Set<string>>(new Set());
  const [matrixHeight, setMatrixHeight] = useState(500);

  const parentRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const employeeColumnRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateHeight = () => {
      if (cardRef.current) {
        const rect = cardRef.current.getBoundingClientRect();
        const headerHeight = 130;
        const availableHeight = window.innerHeight - rect.top - headerHeight;
        setMatrixHeight(Math.max(300, Math.min(availableHeight, window.innerHeight - 200)));
      }
    };

    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, []);

  const filteredEmployees = useMemo(() => 
    employees.filter(
      (emp) => {
        const matchesSearch = `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
          emp.personnelNumber.includes(searchTerm);
        const matchesJobProfile = selectedJobProfile === "all" || 
          (emp.jobProfileIds && emp.jobProfileIds.includes(selectedJobProfile));
        return matchesSearch && matchesJobProfile;
      }
    ),
    [employees, searchTerm, selectedJobProfile]
  );

  const filteredSkills = useMemo(() => 
    skills.filter(
      (skill) => {
        const matchesCategory = selectedCategory === "all" || skill.category === selectedCategory;
        const matchesSkillFilter = selectedSkillIds.length === 0 || selectedSkillIds.includes(skill.id);
        return matchesCategory && matchesSkillFilter;
      }
    ),
    [skills, selectedCategory, selectedSkillIds]
  );

  const skillLookup = useMemo(() => {
    const map = new Map<string, EmployeeSkill>();
    employeeSkills.forEach((es) => {
      map.set(`${es.employeeId}-${es.skillId}`, es);
    });
    return map;
  }, [employeeSkills]);

  const getSkillLevel = useCallback((employeeId: string, skillId: string) => {
    return skillLookup.get(`${employeeId}-${skillId}`);
  }, [skillLookup]);

  const rowVirtualizer = useVirtualizer({
    count: filteredEmployees.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 5,
  });

  const columnVirtualizer = useVirtualizer({
    horizontal: true,
    count: filteredSkills.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => COLUMN_WIDTH,
    overscan: 3,
  });

  const handleScroll = useCallback(() => {
    if (parentRef.current) {
      if (headerRef.current) {
        headerRef.current.scrollLeft = parentRef.current.scrollLeft;
      }
      if (employeeColumnRef.current) {
        employeeColumnRef.current.scrollTop = parentRef.current.scrollTop;
      }
    }
  }, []);

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSelectedJobProfile("all");
    setSelectedSkillIds([]);
  };

  const handleExport = () => {
    const exportData: Record<string, unknown>[] = [];
    
    filteredEmployees.forEach(emp => {
      const row: Record<string, unknown> = {
        name: `${emp.firstName} ${emp.lastName}`,
        personnelNumber: emp.personnelNumber,
        costCenter: emp.costCenter,
      };
      
      filteredSkills.forEach(skill => {
        const skillLevel = getSkillLevel(emp.id, skill.id);
        const key = `skill_${skill.id}`;
        row[key] = skillLevel ? `${skillLevel.level}/${skillLevel.maxLevel}` : "-";
      });
      
      exportData.push(row);
    });

    const columns = [
      { key: "name", header: "Name" },
      { key: "personnelNumber", header: "Personalnummer" },
      { key: "costCenter", header: "Kostenstelle" },
      ...filteredSkills.map(skill => ({ key: `skill_${skill.id}`, header: skill.name })),
    ];

    exportToCSV(exportData, columns, "qualifikations-matrix");
  };

  const totalWidth = EMPLOYEE_COLUMN_WIDTH + filteredSkills.length * COLUMN_WIDTH;
  const totalHeight = filteredEmployees.length * ROW_HEIGHT;

  return (
    <Card data-testid="skill-matrix" ref={cardRef}>
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg font-semibold">Qualifikations-Matrix</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              {filteredEmployees.length} Mitarbeiter | {filteredSkills.length} Qualifikationen
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Mitarbeiter suchen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 w-64"
                data-testid="input-search-employees"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-52" data-testid="select-category">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Kategorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Kategorien</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Popover open={jobProfileSearchOpen} onOpenChange={setJobProfileSearchOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={jobProfileSearchOpen}
                  className="w-56 justify-between"
                  data-testid="select-job-profile"
                >
                  <div className="flex items-center gap-2 truncate">
                    <Briefcase className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {selectedJobProfile === "all" 
                        ? "Alle Tätigkeitsprofile" 
                        : jobProfiles.find(jp => jp.id === selectedJobProfile)?.name || "Tätigkeit wählen"}
                    </span>
                  </div>
                  {selectedJobProfile !== "all" ? (
                    <X 
                      className="h-4 w-4 shrink-0 opacity-50 hover:opacity-100" 
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedJobProfile("all");
                      }}
                    />
                  ) : (
                    <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-0" align="start">
                <Command>
                  <CommandInput placeholder="Tätigkeit suchen..." data-testid="input-search-job-profile" />
                  <CommandList>
                    <CommandEmpty>Keine Tätigkeit gefunden.</CommandEmpty>
                    <CommandGroup>
                      <CommandItem
                        value="all"
                        onSelect={() => {
                          setSelectedJobProfile("all");
                          setJobProfileSearchOpen(false);
                        }}
                      >
                        <Check className={`mr-2 h-4 w-4 ${selectedJobProfile === "all" ? "opacity-100" : "opacity-0"}`} />
                        Alle Tätigkeitsprofile
                      </CommandItem>
                      {jobProfiles.map((jp) => (
                        <CommandItem
                          key={jp.id}
                          value={jp.name}
                          onSelect={() => {
                            setSelectedJobProfile(jp.id);
                            setJobProfileSearchOpen(false);
                          }}
                        >
                          <Check className={`mr-2 h-4 w-4 ${selectedJobProfile === jp.id ? "opacity-100" : "opacity-0"}`} />
                          {jp.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <Popover open={skillSearchOpen} onOpenChange={setSkillSearchOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={skillSearchOpen}
                  className="w-56 justify-between"
                  data-testid="select-skills"
                >
                  <div className="flex items-center gap-2 truncate">
                    <Filter className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {selectedSkillIds.length === 0 
                        ? "Qualifikationen filtern" 
                        : `${selectedSkillIds.length} ausgewählt`}
                    </span>
                  </div>
                  {selectedSkillIds.length > 0 ? (
                    <X 
                      className="h-4 w-4 shrink-0 opacity-50 hover:opacity-100" 
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSkillIds([]);
                      }}
                    />
                  ) : (
                    <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-0" align="start">
                <Command>
                  <CommandInput placeholder="Qualifikation suchen..." data-testid="input-search-skill" />
                  <CommandList className="max-h-64">
                    <CommandEmpty>Keine Qualifikation gefunden.</CommandEmpty>
                    <CommandGroup>
                      {skills.map((skill) => (
                        <CommandItem
                          key={skill.id}
                          value={skill.name}
                          onSelect={() => {
                            setSelectedSkillIds(prev => 
                              prev.includes(skill.id) 
                                ? prev.filter(id => id !== skill.id)
                                : [...prev, skill.id]
                            );
                          }}
                        >
                          <Check className={`mr-2 h-4 w-4 ${selectedSkillIds.includes(skill.id) ? "opacity-100" : "opacity-0"}`} />
                          <div className="flex flex-col">
                            <span>{skill.name}</span>
                            <span className="text-xs text-muted-foreground">{skill.category}</span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <Button variant="outline" size="icon" onClick={resetFilters} data-testid="button-reset-filters">
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport} data-testid="button-export-skill-matrix">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="border-t">
          <div className="flex border-b bg-muted/50" style={{ height: 56 }}>
            <div 
              className="flex-shrink-0 p-2 flex items-center border-r font-medium text-xs text-muted-foreground"
              style={{ width: EMPLOYEE_COLUMN_WIDTH }}
            >
              Mitarbeiter
            </div>
            <div 
              ref={headerRef}
              className="flex-1 overflow-hidden"
            >
              <div 
                className="relative"
                style={{ 
                  width: columnVirtualizer.getTotalSize(),
                  height: "100%"
                }}
              >
                {columnVirtualizer.getVirtualItems().map((virtualColumn) => {
                  const skill = filteredSkills[virtualColumn.index];
                  return (
                    <div
                      key={skill.id}
                      className="absolute top-0 flex-shrink-0 p-2 text-center border-l h-full flex items-center justify-center"
                      style={{
                        width: COLUMN_WIDTH,
                        left: virtualColumn.start,
                      }}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide truncate max-w-[90px]">
                          {skill.name}
                        </span>
                        <Badge variant="outline" className="text-[9px] px-1">
                          {skill.category}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex">
            <div 
              ref={employeeColumnRef}
              className="flex-shrink-0 overflow-hidden bg-card border-r"
              style={{ width: EMPLOYEE_COLUMN_WIDTH, maxHeight: matrixHeight }}
            >
              <div
                style={{
                  height: rowVirtualizer.getTotalSize(),
                  position: "relative",
                }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const employee = filteredEmployees[virtualRow.index];
                  return (
                    <div
                      key={employee.id}
                      className={`absolute left-0 right-0 flex items-center p-3 border-b ${
                        virtualRow.index % 2 === 0 ? "" : "bg-muted/10"
                      }`}
                      style={{
                        height: ROW_HEIGHT,
                        top: virtualRow.start,
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <EmployeeAvatar
                          firstName={employee.firstName}
                          lastName={employee.lastName}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {employee.firstName} {employee.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            <span className="font-mono">{employee.personnelNumber}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              ref={parentRef}
              className="flex-1 overflow-auto"
              style={{ maxHeight: matrixHeight }}
              onScroll={handleScroll}
            >
              <div
                style={{
                  width: columnVirtualizer.getTotalSize(),
                  height: rowVirtualizer.getTotalSize(),
                  position: "relative",
                }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const employee = filteredEmployees[virtualRow.index];
                  return columnVirtualizer.getVirtualItems().map((virtualColumn) => {
                    const skill = filteredSkills[virtualColumn.index];
                    const employeeSkill = getSkillLevel(employee.id, skill.id);
                    const cellKey = `${employee.id}-${skill.id}`;
                    const isUpdating = updatingCells.has(cellKey);

                    return (
                      <div
                        key={cellKey}
                        className={`absolute border-l border-b ${
                          virtualRow.index % 2 === 0 ? "" : "bg-muted/10"
                        }`}
                        style={{
                          width: COLUMN_WIDTH,
                          height: ROW_HEIGHT,
                          left: virtualColumn.start,
                          top: virtualRow.start,
                        }}
                      >
                        <VirtualCell
                          employeeSkill={employeeSkill}
                          skill={skill}
                          employeeId={employee.id}
                          isUpdating={isUpdating}
                        />
                      </div>
                    );
                  });
                })}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
