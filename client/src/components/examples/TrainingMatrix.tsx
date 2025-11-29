import { TrainingMatrix } from "../TrainingMatrix";

const mockEmployees = [
  { id: "1", firstName: "Marcus", lastName: "Bergmann", personnelNumber: "120001", costCenter: "Logistics" },
  { id: "2", firstName: "Elena", lastName: "Richter", personnelNumber: "120002", costCenter: "Logistics" },
  { id: "3", firstName: "David", lastName: "Fischer", personnelNumber: "120003", costCenter: "Production" },
  { id: "4", firstName: "Julia", lastName: "Wagner", personnelNumber: "120004", costCenter: "Logistics" },
  { id: "5", firstName: "Stefan", lastName: "Baumann", personnelNumber: "120005", costCenter: "Production" },
];

const mockTrainings = [
  { id: "1", name: "Forklift Safety", category: "Safety" },
  { id: "2", name: "First Aid", category: "Safety" },
  { id: "3", name: "Fire Safety", category: "Safety" },
  { id: "4", name: "Hazmat", category: "Compliance" },
  { id: "5", name: "GDPR", category: "Compliance" },
];

const mockEmployeeTrainings = [
  { employeeId: "1", trainingId: "1", status: "valid" as const, completedDate: "2024-01-15", expiryDate: "2026-01-15" },
  { employeeId: "1", trainingId: "2", status: "expiring" as const, completedDate: "2023-06-10", expiryDate: "2025-06-10" },
  { employeeId: "1", trainingId: "3", status: "valid" as const, completedDate: "2024-03-20", expiryDate: "2026-03-20" },
  { employeeId: "2", trainingId: "1", status: "expired" as const, completedDate: "2022-08-01", expiryDate: "2024-08-01" },
  { employeeId: "2", trainingId: "2", status: "valid" as const, completedDate: "2024-02-28", expiryDate: "2026-02-28" },
  { employeeId: "3", trainingId: "4", status: "pending" as const },
  { employeeId: "3", trainingId: "5", status: "valid" as const, completedDate: "2024-04-10", expiryDate: "2025-04-10" },
  { employeeId: "4", trainingId: "1", status: "valid" as const, completedDate: "2024-05-01", expiryDate: "2026-05-01" },
  { employeeId: "4", trainingId: "3", status: "expiring" as const, completedDate: "2023-07-15", expiryDate: "2025-07-15" },
  { employeeId: "5", trainingId: "2", status: "valid" as const, completedDate: "2024-01-20", expiryDate: "2026-01-20" },
  { employeeId: "5", trainingId: "4", status: "expired" as const, completedDate: "2022-12-01", expiryDate: "2024-12-01" },
];

export default function TrainingMatrixExample() {
  return (
    <TrainingMatrix
      employees={mockEmployees}
      trainings={mockTrainings}
      employeeTrainings={mockEmployeeTrainings}
      onCellClick={(empId, trainingId) => console.log(`Cell clicked: ${empId}, ${trainingId}`)}
    />
  );
}
