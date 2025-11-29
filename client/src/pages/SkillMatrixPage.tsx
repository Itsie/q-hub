import { SkillMatrix } from "@/components/SkillMatrix";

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
  { id: "9", firstName: "Michael", lastName: "Weber", personnelNumber: "120009", costCenter: "IT" },
  { id: "10", firstName: "Sandra", lastName: "Mueller", personnelNumber: "120010", costCenter: "Logistik" },
];

// todo: remove mock functionality
const mockSkills = [
  { id: "1", name: "Gabelstapler", category: "Logistik" },
  { id: "2", name: "Kommissionierung", category: "Logistik" },
  { id: "3", name: "Erste Hilfe", category: "Sicherheit" },
  { id: "4", name: "Gefahrstoffe", category: "Sicherheit" },
  { id: "5", name: "Führung", category: "Management" },
  { id: "6", name: "Schweißen", category: "Produktion" },
  { id: "7", name: "IT-Systeme", category: "IT" },
  { id: "8", name: "Verpackung", category: "Logistik" },
  { id: "9", name: "Lagerverwaltung", category: "Logistik" },
  { id: "10", name: "Montage", category: "Produktion" },
  { id: "11", name: "Lagerarbeit", category: "Logistik" },
  { id: "12", name: "Cross-Docking", category: "Logistik" },
  { id: "13", name: "Schubmast", category: "Logistik" },
  { id: "14", name: "Kommissionierer", category: "Logistik" },
  { id: "15", name: "RFID", category: "IT" },
];

// todo: remove mock functionality
const mockEmployeeSkills = [
  { employeeId: "1", skillId: "1", level: 5, maxLevel: 5 },
  { employeeId: "1", skillId: "2", level: 4, maxLevel: 5 },
  { employeeId: "1", skillId: "3", level: 3, maxLevel: 5 },
  { employeeId: "1", skillId: "11", level: 5, maxLevel: 5 },
  { employeeId: "2", skillId: "1", level: 4, maxLevel: 5 },
  { employeeId: "2", skillId: "4", level: 5, maxLevel: 5 },
  { employeeId: "2", skillId: "8", level: 3, maxLevel: 5 },
  { employeeId: "3", skillId: "3", level: 3, maxLevel: 5 },
  { employeeId: "3", skillId: "6", level: 5, maxLevel: 5 },
  { employeeId: "3", skillId: "10", level: 4, maxLevel: 5 },
  { employeeId: "4", skillId: "1", level: 3, maxLevel: 5 },
  { employeeId: "4", skillId: "9", level: 5, maxLevel: 5 },
  { employeeId: "4", skillId: "12", level: 4, maxLevel: 5 },
  { employeeId: "5", skillId: "4", level: 4, maxLevel: 5 },
  { employeeId: "5", skillId: "6", level: 5, maxLevel: 5 },
  { employeeId: "5", skillId: "10", level: 5, maxLevel: 5 },
  { employeeId: "6", skillId: "1", level: 5, maxLevel: 5 },
  { employeeId: "6", skillId: "3", level: 4, maxLevel: 5 },
  { employeeId: "6", skillId: "15", level: 3, maxLevel: 5 },
  { employeeId: "7", skillId: "6", level: 4, maxLevel: 5 },
  { employeeId: "7", skillId: "10", level: 5, maxLevel: 5 },
  { employeeId: "8", skillId: "7", level: 5, maxLevel: 5 },
  { employeeId: "8", skillId: "15", level: 4, maxLevel: 5 },
  { employeeId: "9", skillId: "7", level: 4, maxLevel: 5 },
  { employeeId: "9", skillId: "15", level: 5, maxLevel: 5 },
  { employeeId: "10", skillId: "1", level: 4, maxLevel: 5 },
  { employeeId: "10", skillId: "8", level: 5, maxLevel: 5 },
  { employeeId: "10", skillId: "13", level: 3, maxLevel: 5 },
];

const categories = ["Logistik", "Sicherheit", "Produktion", "IT", "Management"];

export default function SkillMatrixPage() {
  return (
    <div className="space-y-6" data-testid="page-skill-matrix">
      <div>
        <h1 className="text-2xl font-semibold">Qualifikations-Matrix</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Mitarbeiter-Skills in der Organisation vergleichen und anzeigen
        </p>
      </div>

      <SkillMatrix
        employees={mockEmployees}
        skills={mockSkills}
        employeeSkills={mockEmployeeSkills}
        categories={categories}
        onCellClick={(empId, skillId) => console.log(`Skill bearbeiten: Mitarbeiter ${empId}, Skill ${skillId}`)}
      />
    </div>
  );
}
