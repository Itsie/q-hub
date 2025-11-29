import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmployeeAvatar } from "./EmployeeAvatar";
import { SkillLevelBadge } from "./SkillLevelBadge";
import { Search, Users, Award, Plus, Minus, Check } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenter: string;
}

interface Skill {
  id: string;
  name: string;
  category: string;
  maxLevel: number;
}

interface BulkAssignmentPanelProps {
  employees: Employee[];
  skills: Skill[];
  categories: string[];
  onAssign?: (employeeIds: string[], assignments: { skillId: string; level: number }[]) => void;
}

export function BulkAssignmentPanel({
  employees,
  skills,
  categories,
  onAssign,
}: BulkAssignmentPanelProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [skillSearchTerm, setSkillSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());
  const [selectedSkills, setSelectedSkills] = useState<Map<string, number>>(new Map());

  const filteredEmployees = employees.filter(
    (emp) =>
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.personnelNumber.includes(searchTerm)
  );

  const filteredSkills = skills.filter(
    (skill) =>
      (selectedCategory === "all" || skill.category === selectedCategory) &&
      skill.name.toLowerCase().includes(skillSearchTerm.toLowerCase())
  );

  const toggleEmployee = (id: string) => {
    const newSelected = new Set(selectedEmployees);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedEmployees(newSelected);
  };

  const selectAllEmployees = () => {
    setSelectedEmployees(new Set(filteredEmployees.map((e) => e.id)));
  };

  const deselectAllEmployees = () => {
    setSelectedEmployees(new Set());
  };

  const toggleSkill = (skillId: string, maxLevel: number) => {
    const newSelected = new Map(selectedSkills);
    if (newSelected.has(skillId)) {
      newSelected.delete(skillId);
    } else {
      newSelected.set(skillId, Math.ceil(maxLevel / 2));
    }
    setSelectedSkills(newSelected);
  };

  const updateSkillLevel = (skillId: string, level: number) => {
    const newSelected = new Map(selectedSkills);
    newSelected.set(skillId, level);
    setSelectedSkills(newSelected);
  };

  const handleAssign = () => {
    const assignments = Array.from(selectedSkills.entries()).map(([skillId, level]) => ({
      skillId,
      level,
    }));
    onAssign?.(Array.from(selectedEmployees), assignments);
    console.log("Schnellzuweisung:", {
      employees: Array.from(selectedEmployees),
      skills: assignments,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" data-testid="bulk-assignment-panel">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-medium">Mitarbeiter auswählen</CardTitle>
            </div>
            <Badge variant="secondary" className="text-xs">
              {selectedEmployees.size} ausgewählt
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Mitarbeiter suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
              data-testid="input-search-bulk-employees"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={selectAllEmployees}>
              Alle auswählen
            </Button>
            <Button variant="outline" size="sm" onClick={deselectAllEmployees}>
              Alle abwählen
            </Button>
          </div>
          <ScrollArea className="h-[calc(100vh-380px)] min-h-[300px] pr-3">
            <div className="space-y-1">
              {filteredEmployees.map((employee) => (
                <div
                  key={employee.id}
                  className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition-colors ${
                    selectedEmployees.has(employee.id)
                      ? "bg-primary/10"
                      : "hover:bg-muted"
                  }`}
                  onClick={() => toggleEmployee(employee.id)}
                  data-testid={`bulk-employee-${employee.personnelNumber}`}
                >
                  <Checkbox
                    checked={selectedEmployees.has(employee.id)}
                    onCheckedChange={() => toggleEmployee(employee.id)}
                  />
                  <EmployeeAvatar
                    firstName={employee.firstName}
                    lastName={employee.lastName}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {employee.firstName} {employee.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">{employee.costCenter}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-medium">Skills auswählen</CardTitle>
            </div>
            <Badge variant="secondary" className="text-xs">
              {selectedSkills.size} ausgewählt
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Skills suchen..."
                value={skillSearchTerm}
                onChange={(e) => setSkillSearchTerm(e.target.value)}
                className="pl-8"
                data-testid="input-search-bulk-skills"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Kategorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <ScrollArea className="h-[calc(100vh-440px)] min-h-[240px] pr-3">
            <div className="space-y-1">
              {filteredSkills.map((skill) => {
                const isSelected = selectedSkills.has(skill.id);
                const currentLevel = selectedSkills.get(skill.id) || 1;

                return (
                  <div
                    key={skill.id}
                    className={`p-2 rounded-md transition-colors ${
                      isSelected ? "bg-primary/10" : "hover:bg-muted"
                    }`}
                  >
                    <div
                      className="flex items-center gap-3 cursor-pointer"
                      onClick={() => toggleSkill(skill.id, skill.maxLevel)}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleSkill(skill.id, skill.maxLevel)}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{skill.name}</p>
                        <Badge variant="outline" className="text-[10px] mt-0.5">
                          {skill.category}
                        </Badge>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="flex items-center gap-2 mt-2 ml-7">
                        <span className="text-xs text-muted-foreground">Stufe:</span>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => updateSkillLevel(skill.id, Math.max(1, currentLevel - 1))}
                            disabled={currentLevel <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <SkillLevelBadge level={currentLevel} maxLevel={skill.maxLevel} size="sm" />
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() =>
                              updateSkillLevel(skill.id, Math.min(skill.maxLevel, currentLevel + 1))
                            }
                            disabled={currentLevel >= skill.maxLevel}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
          <Separator />
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              {selectedSkills.size} Skill(s) an {selectedEmployees.size} Mitarbeiter zuweisen
            </p>
            <Button
              onClick={handleAssign}
              disabled={selectedEmployees.size === 0 || selectedSkills.size === 0}
              data-testid="button-bulk-assign"
            >
              <Check className="h-4 w-4 mr-2" />
              Zuweisen
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
