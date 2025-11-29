import { SkillCard } from "../SkillCard";

export default function SkillCardExample() {
  return (
    <SkillCard
      id="1"
      name="Forklift Operation"
      description="Certified operation of industrial forklifts including loading, unloading, and safe maneuvering"
      category="Logistics"
      validityMonths={24}
      isGlobal={true}
      levels={[
        { id: "1", name: "Beginner", sortOrder: 1 },
        { id: "2", name: "Intermediate", sortOrder: 2 },
        { id: "3", name: "Advanced", sortOrder: 3 },
        { id: "4", name: "Expert", sortOrder: 4 },
      ]}
      employeeCount={42}
      onEdit={() => console.log("Edit skill")}
      onClick={() => console.log("Skill clicked")}
    />
  );
}
