import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrainingMatrix } from "@/components/TrainingMatrix";
import { Skeleton } from "@/components/ui/skeleton";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenterId: string;
  department: string | null;
  trainings: EmployeeTraining[];
}

interface EmployeeTraining {
  id: string;
  trainingId: string;
  completedAt: string | null;
  expiresAt: string | null;
  status: "valid" | "expiring" | "expired" | "pending";
}

interface Training {
  id: string;
  name: string;
  category: string;
}

interface CostCenter {
  id: string;
  name: string;
  code: string;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleDateString("de-DE");
}

export default function TrainingMatrixPage() {
  const { data: employees = [], isLoading: loadingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: trainings = [], isLoading: loadingTrainings } = useQuery<Training[]>({
    queryKey: ["/api/trainings"],
  });

  const { data: costCenters = [] } = useQuery<CostCenter[]>({
    queryKey: ["/api/cost-centers"],
  });

  const isLoading = loadingEmployees || loadingTrainings;

  const matrixEmployees = useMemo(() => {
    return employees.map(emp => {
      const cc = costCenters.find(c => c.id === emp.costCenterId);
      return {
        id: emp.id,
        firstName: emp.firstName,
        lastName: emp.lastName,
        personnelNumber: emp.personnelNumber,
        costCenter: cc?.name || emp.department || "Unbekannt",
      };
    });
  }, [employees, costCenters]);

  const matrixTrainings = useMemo(() => {
    return trainings.map(training => ({
      id: training.id,
      name: training.name,
      category: training.category,
    }));
  }, [trainings]);

  const matrixEmployeeTrainings = useMemo(() => {
    return employees.flatMap(emp =>
      emp.trainings.map(t => ({
        employeeId: emp.id,
        trainingId: t.trainingId,
        status: t.status,
        completedDate: formatDate(t.completedAt),
        expiryDate: formatDate(t.expiresAt),
      }))
    );
  }, [employees]);

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="page-training-matrix">
        <div>
          <h1 className="text-2xl font-semibold">Unterweisungs-Matrix</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Mitarbeiter-Unterweisungen, Zertifizierungen und deren Gültigkeitsstatus verfolgen
          </p>
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-training-matrix">
      <div>
        <h1 className="text-2xl font-semibold">Unterweisungs-Matrix</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Mitarbeiter-Unterweisungen, Zertifizierungen und deren Gültigkeitsstatus verfolgen
        </p>
      </div>

      <TrainingMatrix
        employees={matrixEmployees}
        trainings={matrixTrainings}
        employeeTrainings={matrixEmployeeTrainings}
        onCellClick={(empId, trainingId) => console.log(`Unterweisung bearbeiten: Mitarbeiter ${empId}, Unterweisung ${trainingId}`)}
      />
    </div>
  );
}
