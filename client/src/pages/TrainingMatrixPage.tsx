import { TrainingMatrix } from "@/components/TrainingMatrix";

// todo: remove mock functionality
const mockEmployees = [
  { id: "1", firstName: "Marcus", lastName: "Bergmann", personnelNumber: "120001", costCenter: "Logistics" },
  { id: "2", firstName: "Elena", lastName: "Richter", personnelNumber: "120002", costCenter: "Logistics" },
  { id: "3", firstName: "David", lastName: "Fischer", personnelNumber: "120003", costCenter: "Production" },
  { id: "4", firstName: "Julia", lastName: "Wagner", personnelNumber: "120004", costCenter: "Logistics" },
  { id: "5", firstName: "Stefan", lastName: "Baumann", personnelNumber: "120005", costCenter: "Production" },
  { id: "6", firstName: "Lisa", lastName: "Kramer", personnelNumber: "120006", costCenter: "Logistics" },
  { id: "7", firstName: "Peter", lastName: "Hoffmann", personnelNumber: "120007", costCenter: "Production" },
  { id: "8", firstName: "Sarah", lastName: "Neumann", personnelNumber: "120008", costCenter: "IT" },
];

// todo: remove mock functionality
const mockTrainings = [
  { id: "1", name: "Forklift Safety", category: "Safety" },
  { id: "2", name: "Commissioning", category: "Operations" },
  { id: "3", name: "First Aid", category: "Safety" },
  { id: "4", name: "Leadership", category: "Management" },
  { id: "5", name: "Welding Cert", category: "Technical" },
  { id: "6", name: "Fire Safety", category: "Safety" },
  { id: "7", name: "GDPR", category: "Compliance" },
];

// todo: remove mock functionality
const mockEmployeeTrainings = [
  { employeeId: "1", trainingId: "1", status: "valid" as const, completedDate: "2024-06-15", expiryDate: "2026-06-15" },
  { employeeId: "1", trainingId: "2", status: "valid" as const, completedDate: "2024-03-20", expiryDate: "2025-03-20" },
  { employeeId: "1", trainingId: "3", status: "expiring" as const, completedDate: "2023-08-10", expiryDate: "2025-08-10" },
  { employeeId: "1", trainingId: "6", status: "valid" as const, completedDate: "2024-01-15", expiryDate: "2026-01-15" },
  { employeeId: "2", trainingId: "1", status: "expired" as const, completedDate: "2022-05-01", expiryDate: "2024-05-01" },
  { employeeId: "2", trainingId: "3", status: "valid" as const, completedDate: "2024-04-28", expiryDate: "2026-04-28" },
  { employeeId: "2", trainingId: "7", status: "valid" as const, completedDate: "2024-02-10", expiryDate: "2025-02-10" },
  { employeeId: "3", trainingId: "3", status: "valid" as const, completedDate: "2024-05-15", expiryDate: "2026-05-15" },
  { employeeId: "3", trainingId: "5", status: "valid" as const, completedDate: "2024-03-01", expiryDate: "2027-03-01" },
  { employeeId: "3", trainingId: "6", status: "expiring" as const, completedDate: "2023-09-20", expiryDate: "2025-09-20" },
  { employeeId: "4", trainingId: "1", status: "valid" as const, completedDate: "2024-07-01", expiryDate: "2026-07-01" },
  { employeeId: "4", trainingId: "2", status: "expiring" as const, completedDate: "2023-10-15", expiryDate: "2025-10-15" },
  { employeeId: "5", trainingId: "3", status: "valid" as const, completedDate: "2024-01-20", expiryDate: "2026-01-20" },
  { employeeId: "5", trainingId: "5", status: "valid" as const, completedDate: "2024-06-01", expiryDate: "2027-06-01" },
  { employeeId: "5", trainingId: "6", status: "valid" as const, completedDate: "2024-04-10", expiryDate: "2026-04-10" },
  { employeeId: "6", trainingId: "1", status: "pending" as const },
  { employeeId: "6", trainingId: "3", status: "valid" as const, completedDate: "2024-02-28", expiryDate: "2026-02-28" },
  { employeeId: "7", trainingId: "3", status: "expired" as const, completedDate: "2022-12-01", expiryDate: "2024-12-01" },
  { employeeId: "7", trainingId: "5", status: "valid" as const, completedDate: "2024-05-20", expiryDate: "2027-05-20" },
  { employeeId: "8", trainingId: "3", status: "valid" as const, completedDate: "2024-03-15", expiryDate: "2026-03-15" },
  { employeeId: "8", trainingId: "7", status: "valid" as const, completedDate: "2024-01-10", expiryDate: "2025-01-10" },
];

export default function TrainingMatrixPage() {
  return (
    <div className="space-y-6" data-testid="page-training-matrix">
      <div>
        <h1 className="text-2xl font-semibold">Training Matrix</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track employee trainings, certifications, and their validity status
        </p>
      </div>

      <TrainingMatrix
        employees={mockEmployees}
        trainings={mockTrainings}
        employeeTrainings={mockEmployeeTrainings}
        onCellClick={(empId, trainingId) => console.log(`Edit training: Employee ${empId}, Training ${trainingId}`)}
      />
    </div>
  );
}
