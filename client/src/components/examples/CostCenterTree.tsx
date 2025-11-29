import { useState } from "react";
import { CostCenterTree } from "../CostCenterTree";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
];

export default function CostCenterTreeExample() {
  const [selectedId, setSelectedId] = useState<string>();
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Cost Centers</CardTitle>
      </CardHeader>
      <CardContent>
        <CostCenterTree
          costCenters={mockCostCenters}
          selectedId={selectedId}
          onSelect={(cc) => setSelectedId(cc.id)}
        />
      </CardContent>
    </Card>
  );
}
