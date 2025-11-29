import { SkillsetCard } from "../SkillsetCard";

export default function SkillsetCardExample() {
  return (
    <SkillsetCard
      id="1"
      name="Warehouse Operator"
      description="Complete skillset for warehouse operations including forklift, safety protocols, and inventory management"
      version="2.1"
      skillCount={12}
      requiredSkillCount={8}
      employeeCount={35}
      isActive={true}
      onEdit={() => console.log("Edit skillset")}
      onClick={() => console.log("Skillset clicked")}
    />
  );
}
