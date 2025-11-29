import { TrainingMatrix } from "@/components/TrainingMatrix";

// todo: remove mock functionality
const mockEmployees = [
  { id: "1", firstName: "Marcus", lastName: "Bergmann", personnelNumber: "120001", costCenter: "Logistik" },
  { id: "2", firstName: "Elena", lastName: "Richter", personnelNumber: "120002", costCenter: "Logistik" },
  { id: "3", firstName: "David", lastName: "Fischer", personnelNumber: "120003", costCenter: "Produktion" },
  { id: "4", firstName: "Julia", lastName: "Wagner", personnelNumber: "120004", costCenter: "Logistik" },
  { id: "5", firstName: "Stefan", lastName: "Baumann", personnelNumber: "120005", costCenter: "Produktion" },
  { id: "6", firstName: "Lisa", lastName: "Kramer", personnelNumber: "120006", costCenter: "Logistik" },
  { id: "7", firstName: "Peter", lastName: "Hoffmann", personnelNumber: "120007", costCenter: "Produktion" },
  { id: "8", firstName: "Sarah", lastName: "Neumann", personnelNumber: "120008", costCenter: "IT" },
];

// todo: remove mock functionality
const mockTrainings = [
  { id: "1", name: "Gabelstapler-Schulung", category: "Sicherheit" },
  { id: "2", name: "Kommissionierung", category: "Betrieb" },
  { id: "3", name: "Erste Hilfe", category: "Sicherheit" },
  { id: "4", name: "Führung", category: "Management" },
  { id: "5", name: "Schweißer-Zertifikat", category: "Fachlich" },
  { id: "6", name: "Brandschutz", category: "Sicherheit" },
  { id: "7", name: "DSGVO", category: "Compliance" },
];

// todo: remove mock functionality
const mockEmployeeTrainings = [
  { employeeId: "1", trainingId: "1", status: "valid" as const, completedDate: "15.06.2024", expiryDate: "15.06.2026" },
  { employeeId: "1", trainingId: "2", status: "valid" as const, completedDate: "20.03.2024", expiryDate: "20.03.2025" },
  { employeeId: "1", trainingId: "3", status: "expiring" as const, completedDate: "10.08.2023", expiryDate: "10.08.2025" },
  { employeeId: "1", trainingId: "6", status: "valid" as const, completedDate: "15.01.2024", expiryDate: "15.01.2026" },
  { employeeId: "2", trainingId: "1", status: "expired" as const, completedDate: "01.05.2022", expiryDate: "01.05.2024" },
  { employeeId: "2", trainingId: "3", status: "valid" as const, completedDate: "28.04.2024", expiryDate: "28.04.2026" },
  { employeeId: "2", trainingId: "7", status: "valid" as const, completedDate: "10.02.2024", expiryDate: "10.02.2025" },
  { employeeId: "3", trainingId: "3", status: "valid" as const, completedDate: "15.05.2024", expiryDate: "15.05.2026" },
  { employeeId: "3", trainingId: "5", status: "valid" as const, completedDate: "01.03.2024", expiryDate: "01.03.2027" },
  { employeeId: "3", trainingId: "6", status: "expiring" as const, completedDate: "20.09.2023", expiryDate: "20.09.2025" },
  { employeeId: "4", trainingId: "1", status: "valid" as const, completedDate: "01.07.2024", expiryDate: "01.07.2026" },
  { employeeId: "4", trainingId: "2", status: "expiring" as const, completedDate: "15.10.2023", expiryDate: "15.10.2025" },
  { employeeId: "5", trainingId: "3", status: "valid" as const, completedDate: "20.01.2024", expiryDate: "20.01.2026" },
  { employeeId: "5", trainingId: "5", status: "valid" as const, completedDate: "01.06.2024", expiryDate: "01.06.2027" },
  { employeeId: "5", trainingId: "6", status: "valid" as const, completedDate: "10.04.2024", expiryDate: "10.04.2026" },
  { employeeId: "6", trainingId: "1", status: "pending" as const },
  { employeeId: "6", trainingId: "3", status: "valid" as const, completedDate: "28.02.2024", expiryDate: "28.02.2026" },
  { employeeId: "7", trainingId: "3", status: "expired" as const, completedDate: "01.12.2022", expiryDate: "01.12.2024" },
  { employeeId: "7", trainingId: "5", status: "valid" as const, completedDate: "20.05.2024", expiryDate: "20.05.2027" },
  { employeeId: "8", trainingId: "3", status: "valid" as const, completedDate: "15.03.2024", expiryDate: "15.03.2026" },
  { employeeId: "8", trainingId: "7", status: "valid" as const, completedDate: "10.01.2024", expiryDate: "10.01.2025" },
];

export default function TrainingMatrixPage() {
  return (
    <div className="space-y-6" data-testid="page-training-matrix">
      <div>
        <h1 className="text-2xl font-semibold">Unterweisungs-Matrix</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Mitarbeiter-Unterweisungen, Zertifizierungen und deren Gültigkeitsstatus verfolgen
        </p>
      </div>

      <TrainingMatrix
        employees={mockEmployees}
        trainings={mockTrainings}
        employeeTrainings={mockEmployeeTrainings}
        onCellClick={(empId, trainingId) => console.log(`Unterweisung bearbeiten: Mitarbeiter ${empId}, Unterweisung ${trainingId}`)}
      />
    </div>
  );
}
