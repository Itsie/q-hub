import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { SkillMatrix } from "@/components/SkillMatrix";
import { Skeleton } from "@/components/ui/skeleton";
import { useTour } from "@/hooks/useTour";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenterId: string;
  department: string | null;
  skills: EmployeeSkill[];
  jobProfiles?: { id: string; name: string }[];
}

interface EmployeeSkill {
  id: string;
  skillId: string;
  level: number;
  isVerified: boolean;
}

interface Skill {
  id: string;
  name: string;
  category: string;
  maxLevel: number;
}

interface CostCenter {
  id: string;
  name: string;
  code: string;
}

interface JobProfile {
  id: string;
  name: string;
  description: string | null;
}

export default function SkillMatrixPage() {
  useTour("skillMatrix");

  const { data: employees = [], isLoading: loadingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: skills = [], isLoading: loadingSkills } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  const { data: costCenters = [] } = useQuery<CostCenter[]>({
    queryKey: ["/api/cost-centers"],
  });

  const { data: jobProfiles = [] } = useQuery<JobProfile[]>({
    queryKey: ["/api/job-profiles"],
  });

  const isLoading = loadingEmployees || loadingSkills;

  const matrixEmployees = useMemo(() => {
    return employees.map(emp => {
      const cc = costCenters.find(c => c.id === emp.costCenterId);
      return {
        id: emp.id,
        firstName: emp.firstName,
        lastName: emp.lastName,
        personnelNumber: emp.personnelNumber,
        costCenter: cc?.name || emp.department || "Unbekannt",
        jobProfileIds: emp.jobProfiles?.map(jp => jp.id) || [],
      };
    });
  }, [employees, costCenters]);

  const matrixSkills = useMemo(() => {
    return skills.map(skill => ({
      id: skill.id,
      name: skill.name,
      category: skill.category,
      maxLevel: skill.maxLevel,
    }));
  }, [skills]);

  const matrixEmployeeSkills = useMemo(() => {
    return employees.flatMap(emp =>
      emp.skills.map(s => {
        const skill = skills.find(sk => sk.id === s.skillId);
        return {
          id: s.id,
          employeeId: emp.id,
          skillId: s.skillId,
          level: s.level,
          maxLevel: skill?.maxLevel || 5,
        };
      })
    );
  }, [employees, skills]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(skills.map(s => s.category)));
    return cats.sort();
  }, [skills]);

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="page-skill-matrix">
        <div>
          <h1 className="text-2xl font-semibold">Qualifikations-Matrix</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Mitarbeiter-Skills in der Organisation vergleichen und anzeigen
          </p>
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-skill-matrix">
      <div>
        <h1 className="text-2xl font-semibold">Qualifikations-Matrix</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Mitarbeiter-Skills in der Organisation vergleichen und anzeigen
        </p>
      </div>

      <SkillMatrix
        employees={matrixEmployees}
        skills={matrixSkills}
        employeeSkills={matrixEmployeeSkills}
        categories={categories}
        jobProfiles={jobProfiles}
        onCellClick={(empId, skillId) => console.log(`Skill bearbeiten: Mitarbeiter ${empId}, Skill ${skillId}`)}
      />
    </div>
  );
}
