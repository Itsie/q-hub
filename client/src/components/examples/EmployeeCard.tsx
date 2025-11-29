import { EmployeeCard } from "../EmployeeCard";

export default function EmployeeCardExample() {
  return (
    <EmployeeCard
      id="1"
      firstName="Marcus"
      lastName="Bergmann"
      personnelNumber="120001"
      costCenter="Logistics"
      department="Warehouse"
      skills={[
        { id: "1", name: "Forklift", level: 5, maxLevel: 5 },
        { id: "2", name: "Safety", level: 4, maxLevel: 5 },
        { id: "3", name: "First Aid", level: 3, maxLevel: 5 },
      ]}
      onClick={() => console.log("Employee clicked")}
    />
  );
}
