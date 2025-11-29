import { EmployeeAvatar } from "../EmployeeAvatar";

export default function EmployeeAvatarExample() {
  return (
    <div className="flex gap-2">
      <EmployeeAvatar firstName="Marcus" lastName="Bergmann" size="sm" />
      <EmployeeAvatar firstName="Elena" lastName="Richter" />
      <EmployeeAvatar firstName="David" lastName="Fischer" size="lg" />
    </div>
  );
}
