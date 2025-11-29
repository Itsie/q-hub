import { SkillMatrix } from "@/components/SkillMatrix";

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
  { id: "9", firstName: "Michael", lastName: "Weber", personnelNumber: "120009", costCenter: "IT" },
  { id: "10", firstName: "Sandra", lastName: "Mueller", personnelNumber: "120010", costCenter: "Logistics" },
];

// todo: remove mock functionality
const mockSkills = [
  { id: "1", name: "Forklift", category: "Logistics" },
  { id: "2", name: "Commissioning", category: "Logistics" },
  { id: "3", name: "First Aid", category: "Safety" },
  { id: "4", name: "Hazardous", category: "Safety" },
  { id: "5", name: "Leadership", category: "Management" },
  { id: "6", name: "Welding", category: "Production" },
  { id: "7", name: "IT Systems", category: "IT" },
  { id: "8", name: "Packaging", category: "Logistics" },
  { id: "9", name: "Inventory", category: "Logistics" },
  { id: "10", name: "Assembly", category: "Production" },
  { id: "11", name: "Warehouse", category: "Logistics" },
  { id: "12", name: "Cross-Docking", category: "Logistics" },
  { id: "13", name: "Reach Truck", category: "Logistics" },
  { id: "14", name: "Order Picker", category: "Logistics" },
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

const categories = ["Logistics", "Safety", "Production", "IT", "Management"];

export default function SkillMatrixPage() {
  return (
    <div className="space-y-6" data-testid="page-skill-matrix">
      <div>
        <h1 className="text-2xl font-semibold">Skill Matrix</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View and compare employee skills across the organization
        </p>
      </div>

      <SkillMatrix
        employees={mockEmployees}
        skills={mockSkills}
        employeeSkills={mockEmployeeSkills}
        categories={categories}
        onCellClick={(empId, skillId) => console.log(`Edit skill: Employee ${empId}, Skill ${skillId}`)}
      />
    </div>
  );
}
