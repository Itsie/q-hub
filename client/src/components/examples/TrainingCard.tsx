import { TrainingCard } from "../TrainingCard";

export default function TrainingCardExample() {
  return (
    <TrainingCard
      id="1"
      name="Forklift Safety Training"
      description="Comprehensive safety training for forklift operators covering hazard recognition and prevention"
      category="Safety"
      validityMonths={24}
      priority="high"
      employeeCount={42}
      completionRate={85}
      onEdit={() => console.log("Edit training")}
      onClick={() => console.log("Training clicked")}
    />
  );
}
