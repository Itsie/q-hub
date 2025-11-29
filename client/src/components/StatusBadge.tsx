import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, XCircle, Clock } from "lucide-react";

type Status = "valid" | "expiring" | "expired" | "pending" | "verified" | "self-reported";

interface StatusBadgeProps {
  status: Status;
  showIcon?: boolean;
  size?: "sm" | "default";
}

const statusConfig: Record<Status, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  valid: {
    label: "Valid",
    className: "bg-green-500/20 text-green-400 border-green-500/30",
    icon: CheckCircle2,
  },
  expiring: {
    label: "Expiring Soon",
    className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    icon: Clock,
  },
  expired: {
    label: "Expired",
    className: "bg-red-500/20 text-red-400 border-red-500/30",
    icon: XCircle,
  },
  pending: {
    label: "Pending",
    className: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    icon: Clock,
  },
  verified: {
    label: "Verified",
    className: "bg-green-500/20 text-green-400 border-green-500/30",
    icon: CheckCircle2,
  },
  "self-reported": {
    label: "Self-Reported",
    className: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    icon: AlertCircle,
  },
};

export function StatusBadge({ status, showIcon = true, size = "default" }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge 
      variant="outline" 
      className={`${config.className} ${size === "sm" ? "text-[10px] px-1.5 py-0" : "text-xs px-2 py-0.5"} border`}
    >
      {showIcon && <Icon className={`${size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3"} mr-1`} />}
      {config.label}
    </Badge>
  );
}
