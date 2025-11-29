import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CostCenterTree } from "@/components/CostCenterTree";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  Users,
  Award,
  Layers,
  Plus,
  Search,
  Edit,
  ChevronRight,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// todo: remove mock functionality
const mockCostCenters = [
  {
    id: "1",
    number: "100000",
    name: "Logistics",
    isParent: true,
    employeeCount: 120,
    children: [
      { id: "1-1", number: "110000", name: "Warehouse A", isParent: false, employeeCount: 45 },
      { id: "1-2", number: "120000", name: "Warehouse B", isParent: false, employeeCount: 38 },
      { id: "1-3", number: "130000", name: "Distribution", isParent: false, employeeCount: 37 },
    ],
  },
  {
    id: "2",
    number: "200000",
    name: "Production",
    isParent: true,
    employeeCount: 85,
    children: [
      { id: "2-1", number: "210000", name: "Assembly Line 1", isParent: false, employeeCount: 42 },
      { id: "2-2", number: "220000", name: "Assembly Line 2", isParent: false, employeeCount: 43 },
    ],
  },
  {
    id: "3",
    number: "300000",
    name: "IT",
    isParent: true,
    employeeCount: 28,
    children: [
      { id: "3-1", number: "310000", name: "Infrastructure", isParent: false, employeeCount: 12 },
      { id: "3-2", number: "320000", name: "Development", isParent: false, employeeCount: 16 },
    ],
  },
  {
    id: "4",
    number: "400000",
    name: "Administration",
    isParent: true,
    employeeCount: 15,
    children: [
      { id: "4-1", number: "410000", name: "HR", isParent: false, employeeCount: 8 },
      { id: "4-2", number: "420000", name: "Finance", isParent: false, employeeCount: 7 },
    ],
  },
];

// todo: remove mock functionality
const mockCostCenterDetails = {
  "1-1": {
    employees: [
      { id: "1", firstName: "Marcus", lastName: "Bergmann", personnelNumber: "120001" },
      { id: "2", firstName: "Elena", lastName: "Richter", personnelNumber: "120002" },
      { id: "4", firstName: "Julia", lastName: "Wagner", personnelNumber: "120004" },
    ],
    skillsets: [
      { id: "1", name: "Warehouse Operator", assigned: 35 },
      { id: "2", name: "Forklift Driver", assigned: 20 },
    ],
    topSkills: [
      { id: "1", name: "Forklift Operation", count: 42 },
      { id: "2", name: "Inventory Management", count: 38 },
      { id: "3", name: "Safety Protocols", count: 45 },
    ],
  },
};

export default function CostCenters() {
  const [selectedCostCenter, setSelectedCostCenter] = useState<any>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const details = selectedCostCenter ? mockCostCenterDetails["1-1"] : null;

  return (
    <div className="space-y-6" data-testid="page-cost-centers">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Cost Centers</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage organizational structure and cost center hierarchy
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-cost-center">
          <Plus className="h-4 w-4 mr-2" />
          Add Cost Center
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Organization Structure
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px] pr-3">
              <CostCenterTree
                costCenters={mockCostCenters}
                selectedId={selectedCostCenter?.id}
                onSelect={setSelectedCostCenter}
              />
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium">
                {selectedCostCenter ? (
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    {selectedCostCenter.name}
                    <Badge variant="outline" className="text-xs font-mono">
                      {selectedCostCenter.number}
                    </Badge>
                  </div>
                ) : (
                  "Select a cost center"
                )}
              </CardTitle>
              {selectedCostCenter && (
                <Button variant="outline" size="sm">
                  <Edit className="h-3.5 w-3.5 mr-1" />
                  Edit
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {selectedCostCenter && details ? (
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-2xl font-bold">{selectedCostCenter.employeeCount}</p>
                    <p className="text-xs text-muted-foreground">Employees</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Layers className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-2xl font-bold">{details.skillsets.length}</p>
                    <p className="text-xs text-muted-foreground">Skillsets</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Award className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-2xl font-bold">{details.topSkills.length}</p>
                    <p className="text-xs text-muted-foreground">Top Skills</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    Recent Employees
                  </h4>
                  <div className="space-y-2">
                    {details.employees.map((employee) => (
                      <div
                        key={employee.id}
                        className="flex items-center justify-between p-2 rounded-md hover-elevate cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <EmployeeAvatar
                            firstName={employee.firstName}
                            lastName={employee.lastName}
                            size="sm"
                          />
                          <div>
                            <p className="text-sm font-medium">
                              {employee.firstName} {employee.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {employee.personnelNumber}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Award className="h-4 w-4 text-muted-foreground" />
                    Top Skills
                  </h4>
                  <div className="space-y-2">
                    {details.topSkills.map((skill) => (
                      <div
                        key={skill.id}
                        className="flex items-center justify-between p-2 rounded-md bg-muted/30"
                      >
                        <span className="text-sm">{skill.name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {skill.count} employees
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] text-muted-foreground">
                <Building2 className="h-12 w-12 mb-4 opacity-20" />
                <p className="text-sm">Select a cost center to view details</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Cost Center</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cc-number">Cost Center Number</Label>
              <Input id="cc-number" placeholder="e.g., 150000" data-testid="input-cc-number" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cc-name">Name</Label>
              <Input id="cc-name" placeholder="e.g., Warehouse C" data-testid="input-cc-name" />
            </div>
            <div className="space-y-2">
              <Label>Parent Cost Center</Label>
              <Select>
                <SelectTrigger data-testid="select-parent-cc">
                  <SelectValue placeholder="Select parent (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (Top Level)</SelectItem>
                  <SelectItem value="1">100000 - Logistics</SelectItem>
                  <SelectItem value="2">200000 - Production</SelectItem>
                  <SelectItem value="3">300000 - IT</SelectItem>
                  <SelectItem value="4">400000 - Administration</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              console.log("Create cost center");
              setIsCreateDialogOpen(false);
            }}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
