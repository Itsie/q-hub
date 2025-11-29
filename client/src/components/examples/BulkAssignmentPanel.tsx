import { BulkAssignmentPanel } from "../BulkAssignmentPanel";

const mockEmployees = [
  { id: "1", firstName: "Marcus", lastName: "Bergmann", personnelNumber: "120001", costCenter: "Logistics" },
  { id: "2", firstName: "Elena", lastName: "Richter", personnelNumber: "120002", costCenter: "Logistics" },
  { id: "3", firstName: "David", lastName: "Fischer", personnelNumber: "120003", costCenter: "Production" },
  { id: "4", firstName: "Julia", lastName: "Wagner", personnelNumber: "120004", costCenter: "Logistics" },
  { id: "5", firstName: "Stefan", lastName: "Baumann", personnelNumber: "120005", costCenter: "Production" },
  { id: "6", firstName: "Lisa", lastName: "Kramer", personnelNumber: "120006", costCenter: "Logistics" },
];

const mockSkills = [
  { id: "1", name: "Forklift Operation", category: "Logistics", maxLevel: 5 },
  { id: "2", name: "First Aid", category: "Safety", maxLevel: 5 },
  { id: "3", name: "Hazardous Materials", category: "Safety", maxLevel: 5 },
  { id: "4", name: "IT Systems", category: "IT", maxLevel: 5 },
  { id: "5", name: "Inventory Management", category: "Logistics", maxLevel: 5 },
  { id: "6", name: "Packaging", category: "Logistics", maxLevel: 5 },
];

const categories = ["Logistics", "Safety", "IT"];

export default function BulkAssignmentPanelExample() {
  return (
    <BulkAssignmentPanel
      employees={mockEmployees}
      skills={mockSkills}
      categories={categories}
      onAssign={(employees, skills) => console.log("Assigned:", { employees, skills })}
    />
  );
}
