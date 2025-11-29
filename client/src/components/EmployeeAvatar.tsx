import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface EmployeeAvatarProps {
  firstName: string;
  lastName: string;
  size?: "sm" | "default" | "lg";
  colorIndex?: number;
}

const colors = [
  "bg-blue-500",
  "bg-green-500",
  "bg-purple-500",
  "bg-orange-500",
  "bg-pink-500",
  "bg-cyan-500",
  "bg-yellow-500",
  "bg-red-500",
];

export function EmployeeAvatar({ firstName, lastName, size = "default", colorIndex }: EmployeeAvatarProps) {
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  const colorClass = colors[(colorIndex ?? firstName.charCodeAt(0) + lastName.charCodeAt(0)) % colors.length];

  const sizeClasses = {
    sm: "h-7 w-7 text-xs",
    default: "h-9 w-9 text-sm",
    lg: "h-12 w-12 text-base",
  };

  return (
    <Avatar className={sizeClasses[size]}>
      <AvatarFallback className={`${colorClass} text-white font-medium`}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
