import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { StatusBadge } from "@/components/StatusBadge";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import {
  Users,
  Award,
  Layers,
  GraduationCap,
  AlertTriangle,
  TrendingUp,
  Clock,
  ChevronRight,
} from "lucide-react";
import { Link } from "wouter";

// todo: remove mock functionality
const mockStats = {
  totalEmployees: 248,
  activeSkills: 156,
  skillsets: 24,
  pendingTrainings: 42,
};

// todo: remove mock functionality
const mockExpiringTrainings = [
  { id: "1", employee: { firstName: "Marcus", lastName: "Bergmann" }, training: "Forklift Safety", expiresIn: 5 },
  { id: "2", employee: { firstName: "Elena", lastName: "Richter" }, training: "First Aid", expiresIn: 12 },
  { id: "3", employee: { firstName: "David", lastName: "Fischer" }, training: "Hazmat Handling", expiresIn: 18 },
];

// todo: remove mock functionality
const mockRecentActivities = [
  { id: "1", type: "skill_added", employee: "Julia Wagner", skill: "Inventory Management", level: 4, time: "2 hours ago" },
  { id: "2", type: "training_completed", employee: "Stefan Baumann", training: "Fire Safety", time: "4 hours ago" },
  { id: "3", type: "skillset_assigned", employee: "Lisa Kramer", skillset: "Warehouse Operator", time: "1 day ago" },
];

// todo: remove mock functionality
const mockTopSkills = [
  { id: "1", name: "Forklift Operation", employees: 89, percentage: 36 },
  { id: "2", name: "First Aid", employees: 156, percentage: 63 },
  { id: "3", name: "Safety Protocols", employees: 198, percentage: 80 },
  { id: "4", name: "Inventory Management", employees: 67, percentage: 27 },
];

export default function Dashboard() {
  return (
    <div className="space-y-6" data-testid="page-dashboard">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Overview of your organization's qualifications
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Employees"
          value={mockStats.totalEmployees}
          subtitle="Across 12 cost centers"
          icon={Users}
          trend={{ value: 5.2, isPositive: true }}
          color="primary"
        />
        <StatCard
          title="Active Skills"
          value={mockStats.activeSkills}
          subtitle="In skill catalog"
          icon={Award}
          color="success"
        />
        <StatCard
          title="Skillsets"
          value={mockStats.skillsets}
          subtitle="Role profiles defined"
          icon={Layers}
          color="default"
        />
        <StatCard
          title="Pending Trainings"
          value={mockStats.pendingTrainings}
          subtitle="Require attention"
          icon={GraduationCap}
          color="warning"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <div>
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                Expiring Trainings
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Trainings expiring within 30 days
              </p>
            </div>
            <Link href="/matrix/trainings">
              <Button variant="ghost" size="sm" data-testid="link-view-all-trainings">
                View All
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockExpiringTrainings.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/30"
                >
                  <div className="flex items-center gap-3">
                    <EmployeeAvatar
                      firstName={item.employee.firstName}
                      lastName={item.employee.lastName}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-medium">
                        {item.employee.firstName} {item.employee.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">{item.training}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        item.expiresIn <= 7
                          ? "bg-red-500/10 text-red-400 border-red-500/30"
                          : "bg-yellow-500/10 text-yellow-400 border-yellow-500/30"
                      }`}
                    >
                      <Clock className="h-3 w-3 mr-1" />
                      {item.expiresIn} days
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Top Skills
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Most common qualifications
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockTopSkills.map((skill) => (
                <div key={skill.id}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium truncate">{skill.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {skill.employees} employees
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${skill.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockRecentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between gap-4 py-2 border-b last:border-0"
              >
                <div className="flex items-center gap-3">
                  {activity.type === "skill_added" && (
                    <div className="h-8 w-8 rounded-full bg-green-500/10 flex items-center justify-center">
                      <Award className="h-4 w-4 text-green-500" />
                    </div>
                  )}
                  {activity.type === "training_completed" && (
                    <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                      <GraduationCap className="h-4 w-4 text-blue-500" />
                    </div>
                  )}
                  {activity.type === "skillset_assigned" && (
                    <div className="h-8 w-8 rounded-full bg-purple-500/10 flex items-center justify-center">
                      <Layers className="h-4 w-4 text-purple-500" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm">
                      <span className="font-medium">{activity.employee}</span>
                      {activity.type === "skill_added" && (
                        <>
                          {" "}received skill{" "}
                          <span className="font-medium">{activity.skill}</span>
                        </>
                      )}
                      {activity.type === "training_completed" && (
                        <>
                          {" "}completed{" "}
                          <span className="font-medium">{activity.training}</span>
                        </>
                      )}
                      {activity.type === "skillset_assigned" && (
                        <>
                          {" "}was assigned to{" "}
                          <span className="font-medium">{activity.skillset}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {"level" in activity && activity.level && (
                    <SkillLevelBadge level={activity.level} size="sm" />
                  )}
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {activity.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
