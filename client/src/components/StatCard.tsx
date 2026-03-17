import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: "default" | "primary" | "success" | "warning" | "danger";
}

const iconColorClasses = {
  default: "text-muted-foreground",
  primary: "text-primary",
  success: "text-green-500",
  warning: "text-yellow-500",
  danger: "text-red-500",
};

export function StatCard({ title, value, subtitle, icon: Icon, trend, color = "default" }: StatCardProps) {
  return (
    <Card data-testid={`stat-card-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-5">
        <Icon className={`h-4 w-4 mb-3 ${iconColorClasses[color]}`} />
        <p className="text-3xl font-bold tracking-tight tabular-nums">{value}</p>
        <p className="text-sm text-muted-foreground mt-1 leading-snug">{title}</p>
        {subtitle && (
          <p className="text-xs text-muted-foreground/70 mt-0.5">{subtitle}</p>
        )}
        {trend && (
          <p className={`text-xs mt-1.5 font-medium ${trend.isPositive ? "text-green-500" : "text-red-500"}`}>
            {trend.isPositive ? "+" : ""}{trend.value}% seit letztem Monat
          </p>
        )}
      </CardContent>
    </Card>
  );
}
