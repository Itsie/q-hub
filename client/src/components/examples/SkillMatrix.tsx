import { SkillMatrix } from "../SkillMatrix";

const mockEmployees = [
  { id: "1", firstName: "Marcus", lastName: "Bergmann", personnelNumber: "120001", costCenter: "Logistics" },
  { id: "2", firstName: "Elena", lastName: "Richter", personnelNumber: "120002", costCenter: "Logistics" },
  { id: "3", firstName: "David", lastName: "Fischer", personnelNumber: "120003", costCenter: "Production" },
  { id: "4", firstName: "Julia", lastName: "Wagner", personnelNumber: "120004", costCenter: "Logistics" },
  { id: "5", firstName: "Stefan", lastName: "Baumann", personnelNumber: "120005", costCenter: "Production" },
  { id: "6", firstName: "Lisa", lastName: "Kramer", personnelNumber: "120006", costCenter: "Logistics" },
];

const mockSkills = [
  { id: "1", name: "Forklift", category: "Logistics" },
  { id: "2", name: "First Aid", category: "Safety" },
  { id: "3", name: "Hazardous", category: "Safety" },
  { id: "4", name: "IT Systems", category: "IT" },
  { id: "5", name: "Inventory", category: "Logistics" },
  { id: "6", name: "Packaging", category: "Logistics" },
  { id: "7", name: "Cross-Docking", category: "Logistics" },
  { id: "8", name: "RFID", category: "IT" },
];

const mockEmployeeSkills = [
  { employeeId: "1", skillId: "1", level: 5, maxLevel: 5 },
  { employeeId: "1", skillId: "2", level: 4, maxLevel: 5 },
  { employeeId: "1", skillId: "5", level: 3, maxLevel: 5 },
  { employeeId: "2", skillId: "1", level: 4, maxLevel: 5 },
  { employeeId: "2", skillId: "3", level: 5, maxLevel: 5 },
  { employeeId: "2", skillId: "4", level: 2, maxLevel: 5 },
  { employeeId: "3", skillId: "2", level: 3, maxLevel: 5 },
  { employeeId: "3", skillId: "6", level: 4, maxLevel: 5 },
  { employeeId: "4", skillId: "1", level: 3, maxLevel: 5 },
  { employeeId: "4", skillId: "5", level: 5, maxLevel: 5 },
  { employeeId: "4", skillId: "7", level: 4, maxLevel: 5 },
  { employeeId: "5", skillId: "3", level: 4, maxLevel: 5 },
  { employeeId: "5", skillId: "6", level: 5, maxLevel: 5 },
  { employeeId: "6", skillId: "1", level: 5, maxLevel: 5 },
  { employeeId: "6", skillId: "2", level: 4, maxLevel: 5 },
  { employeeId: "6", skillId: "8", level: 3, maxLevel: 5 },
];

const categories = ["Logistics", "Safety", "IT"];

export default function SkillMatrixExample() {
  return (
    <SkillMatrix
      employees={mockEmployees}
      skills={mockSkills}
      employeeSkills={mockEmployeeSkills}
      categories={categories}
      onCellClick={(empId, skillId) => console.log(`Cell clicked: ${empId}, ${skillId}`)}
    />
  );
}
