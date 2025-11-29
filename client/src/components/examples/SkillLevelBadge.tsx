import { SkillLevelBadge } from "../SkillLevelBadge";

export default function SkillLevelBadgeExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <SkillLevelBadge level={5} levelName="Expert" />
      <SkillLevelBadge level={4} levelName="Advanced" />
      <SkillLevelBadge level={3} levelName="Intermediate" />
      <SkillLevelBadge level={2} levelName="Basic" />
      <SkillLevelBadge level={1} levelName="Beginner" />
    </div>
  );
}
