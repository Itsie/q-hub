import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { EmployeeAvatar } from "./EmployeeAvatar";
import { StatusBadge } from "./StatusBadge";
import { Search, RotateCcw, AlertCircle, CheckCircle2, XCircle, Clock, Download } from "lucide-react";
import { exportToCSV, getStatusLabel } from "@/lib/export";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  costCenter: string;
}

interface Training {
  id: string;
  name: string;
  category: string;
}

interface EmployeeTraining {
  employeeId: string;
  trainingId: string;
  status: "valid" | "expiring" | "expired" | "pending";
  completedDate?: string;
  expiryDate?: string;
}

interface TrainingMatrixProps {
  employees: Employee[];
  trainings: Training[];
  employeeTrainings: EmployeeTraining[];
  onCellClick?: (employeeId: string, trainingId: string) => void;
}

const statusIcons = {
  valid: CheckCircle2,
  expiring: Clock,
  expired: XCircle,
  pending: AlertCircle,
};

const statusColors = {
  valid: "text-green-700 dark:text-green-400",
  expiring: "text-yellow-700 dark:text-yellow-400",
  expired: "text-red-700 dark:text-red-400",
  pending: "text-blue-700 dark:text-blue-400",
};

const statusLabels = {
  valid: "Gültig",
  expiring: "Bald ablaufend",
  expired: "Abgelaufen",
  pending: "Ausstehend",
};

export function TrainingMatrix({
  employees,
  trainings,
  employeeTrainings,
  onCellClick,
}: TrainingMatrixProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredEmployees = employees.filter(
    (emp) =>
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.personnelNumber.includes(searchTerm)
  );

  const getTrainingStatus = (employeeId: string, trainingId: string) => {
    return employeeTrainings.find(
      (et) => et.employeeId === employeeId && et.trainingId === trainingId
    );
  };

  const getStatusCounts = () => {
    const counts = { valid: 0, expiring: 0, expired: 0, pending: 0 };
    employeeTrainings.forEach((et) => {
      counts[et.status]++;
    });
    return counts;
  };

  const statusCounts = getStatusCounts();

  const handleExport = () => {
    const exportData: Record<string, unknown>[] = [];
    
    filteredEmployees.forEach(emp => {
      const row: Record<string, unknown> = {
        name: `${emp.firstName} ${emp.lastName}`,
        personnelNumber: emp.personnelNumber,
        costCenter: emp.costCenter,
      };
      
      trainings.forEach(training => {
        const trainingStatus = getTrainingStatus(emp.id, training.id);
        const key = `training_${training.id}`;
        if (trainingStatus) {
          const statusLabel = getStatusLabel(trainingStatus.status);
          row[key] = trainingStatus.expiryDate ? `${statusLabel} (${trainingStatus.expiryDate})` : statusLabel;
        } else {
          row[key] = "-";
        }
      });
      
      exportData.push(row);
    });

    const columns = [
      { key: "name", header: "Name" },
      { key: "personnelNumber", header: "Personalnummer" },
      { key: "costCenter", header: "Kostenstelle" },
      ...trainings.map(training => ({ key: `training_${training.id}`, header: training.name })),
    ];

    exportToCSV(exportData, columns, "unterweisungs-matrix");
  };

  return (
    <Card data-testid="training-matrix">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg font-semibold">Unterweisungs-Matrix</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Übersicht der Mitarbeiter-Unterweisungen und Zertifizierungen
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Mitarbeiter suchen..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-48"
                  data-testid="input-search-training-matrix"
                />
              </div>
              <Button variant="outline" size="icon" onClick={() => setSearchTerm("")}>
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleExport} data-testid="button-export-training-matrix">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              {statusCounts.valid} Gültig
            </Badge>
            <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/30">
              <Clock className="h-3 w-3 mr-1" />
              {statusCounts.expiring} Bald ablaufend
            </Badge>
            <Badge variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30">
              <XCircle className="h-3 w-3 mr-1" />
              {statusCounts.expired} Abgelaufen
            </Badge>
            <Badge variant="outline" className="bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30">
              <AlertCircle className="h-3 w-3 mr-1" />
              {statusCounts.pending} Ausstehend
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="w-full">
          <div className="min-w-max">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="sticky left-0 z-20 bg-muted/95 backdrop-blur-sm p-3 text-left min-w-[200px]">
                    <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Mitarbeiter
                    </span>
                  </th>
                  {trainings.map((training) => (
                    <th key={training.id} className="p-2 text-center min-w-[120px]">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
                          {training.name}
                        </span>
                        <Badge variant="outline" className="text-[9px] px-1">
                          {training.category}
                        </Badge>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee, idx) => (
                  <tr
                    key={employee.id}
                    className={`border-b transition-colors hover:bg-muted/30 ${
                      idx % 2 === 0 ? "" : "bg-muted/10"
                    }`}
                  >
                    <td className="sticky left-0 z-10 bg-card p-3">
                      <div className="flex items-center gap-2">
                        <EmployeeAvatar
                          firstName={employee.firstName}
                          lastName={employee.lastName}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {employee.firstName} {employee.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">{employee.costCenter}</p>
                        </div>
                      </div>
                    </td>
                    {trainings.map((training) => {
                      const trainingStatus = getTrainingStatus(employee.id, training.id);
                      const StatusIcon = trainingStatus ? statusIcons[trainingStatus.status] : null;
                      const statusColor = trainingStatus ? statusColors[trainingStatus.status] : "";

                      return (
                        <td
                          key={training.id}
                          className="p-2 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => onCellClick?.(employee.id, training.id)}
                        >
                          {trainingStatus ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex flex-col items-center gap-1">
                                  {StatusIcon && (
                                    <StatusIcon className={`h-4 w-4 ${statusColor}`} />
                                  )}
                                  {trainingStatus.expiryDate && (
                                    <span className="text-[10px] text-muted-foreground">
                                      {trainingStatus.expiryDate}
                                    </span>
                                  )}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="text-xs">
                                  <p className="font-medium">{statusLabels[trainingStatus.status]}</p>
                                  {trainingStatus.completedDate && (
                                    <p>Abgeschlossen: {trainingStatus.completedDate}</p>
                                  )}
                                  {trainingStatus.expiryDate && (
                                    <p>Ablauf: {trainingStatus.expiryDate}</p>
                                  )}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <span className="text-xs text-muted-foreground/50">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
