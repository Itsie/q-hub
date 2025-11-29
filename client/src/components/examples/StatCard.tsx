import { StatCard } from "../StatCard";
import { Users } from "lucide-react";

export default function StatCardExample() {
  return (
    <StatCard
      title="Total Employees"
      value={248}
      subtitle="Across 12 cost centers"
      icon={Users}
      trend={{ value: 5.2, isPositive: true }}
      color="primary"
    />
  );
}
