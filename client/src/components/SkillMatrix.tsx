import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { EmployeeAvatar } from "./EmployeeAvatar";
import { SkillLevelBadge } from "./SkillLevelBadge";
import { Search, Filter, RotateCcw, Download } from "lucide-react";
import { exportToCSV } from "@/lib/export";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
}

interface EmployeeSkill {
  employeeId: string;
  skillId: string;
  level: number;
  maxLevel: number;
}

interface SkillMatrixProps {
  employees: Employee[];
  skills: Skill[];
  employeeSkills: EmployeeSkill[];
  categories: string[];
  onCellClick?: (employeeId: string, skillId: string) => void;
}

export function SkillMatrix({
  employees,
  skills,
  employeeSkills,
  categories,
  onCellClick,
}: SkillMatrixProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredEmployees = employees.filter(
    (emp) =>
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.personnelNumber.includes(searchTerm)
  );

  const filteredSkills = skills.filter(
    (skill) => selectedCategory === "all" || skill.category === selectedCategory
  );

  const getSkillLevel = (employeeId: string, skillId: string) => {
    return employeeSkills.find(
      (es) => es.employeeId === employeeId && es.skillId === skillId
    );
  };

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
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

  return (
    <Card data-testid="skill-matrix">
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
                className="pl-8 w-48"
                data-testid="input-search-employees"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40" data-testid="select-category">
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
        <ScrollArea className="w-full">
          <div className="min-w-max">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="sticky left-0 z-20 bg-muted/95 backdrop-blur-sm p-3 text-left min-w-[200px]">
                    <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Mitarbeiter
                    </span>
                  </th>
                  {filteredSkills.map((skill) => (
                    <th key={skill.id} className="p-2 text-center min-w-[100px]">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide truncate max-w-[90px]">
                          {skill.name}
                        </span>
                        <Badge variant="outline" className="text-[9px] px-1">
                          {skill.category}
                        </Badge>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee, idx) => (
                  <tr
                    key={employee.id}
                    className={`border-b transition-colors hover:bg-muted/30 ${
                      idx % 2 === 0 ? "" : "bg-muted/10"
                    }`}
                  >
                    <td className="sticky left-0 z-10 bg-card p-3">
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
                            <span className="mx-1">|</span>
                            {employee.costCenter}
                          </p>
                        </div>
                      </div>
                    </td>
                    {filteredSkills.map((skill) => {
                      const skillLevel = getSkillLevel(employee.id, skill.id);
                      return (
                        <td
                          key={skill.id}
                          className="p-2 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => onCellClick?.(employee.id, skill.id)}
                        >
                          {skillLevel ? (
                            <div className="flex justify-center">
                              <SkillLevelBadge
                                level={skillLevel.level}
                                maxLevel={skillLevel.maxLevel}
                                size="sm"
                              />
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground/50">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
