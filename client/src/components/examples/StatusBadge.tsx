import { StatusBadge } from "../StatusBadge";

export default function StatusBadgeExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <StatusBadge status="valid" />
      <StatusBadge status="expiring" />
      <StatusBadge status="expired" />
      <StatusBadge status="pending" />
      <StatusBadge status="verified" />
      <StatusBadge status="self-reported" />
    </div>
  );
}
