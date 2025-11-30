import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/hooks/use-toast";
import { downloadICS, createTrainingEvent, createExpiryReminderEvent, generateICS, type CalendarEvent } from "@/lib/icsGenerator";
import {
  Calendar,
  CalendarPlus,
  Download,
  ChevronLeft,
  ChevronRight,
  Search,
  AlertTriangle,
  Clock,
  CheckCircle,
  Filter,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Employee, Training } from "@shared/schema";

interface EmployeeWithDetails extends Employee {
  costCenter?: string;
  skills: Array<{ id: string; skillId: string; name: string; level: number; isVerified: boolean }>;
  trainings: Array<{
    id: string;
    trainingId: string;
    name: string;
    completedAt: string | null;
    expiresAt: string | null;
    status: string;
    documentUrl: string | null;
  }>;
  jobProfiles: Array<{ id: string; jobProfileId: string; name: string }>;
}

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  trainings: Array<{
    id: string;
    trainingId: string;
    trainingName: string;
    employeeId: string;
    employeeName: string;
    expiryDate: Date;
    status: string;
  }>;
}

export default function TrainingCalendar() {
  const { toast } = useToast();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);

  const { data: employees = [] } = useQuery<EmployeeWithDetails[]>({
    queryKey: ["/api/employees"],
  });

  const allTrainingEntries = useMemo(() => {
    const entries: Array<{
      id: string;
      trainingId: string;
      trainingName: string;
      employeeId: string;
      employeeName: string;
      personnelNumber: string;
      expiryDate: Date | null;
      status: string;
    }> = [];

    employees.forEach((emp) => {
      emp.trainings.forEach((t) => {
        entries.push({
          id: t.id,
          trainingId: t.trainingId,
          trainingName: t.name,
          employeeId: emp.id,
          employeeName: `${emp.firstName} ${emp.lastName}`,
          personnelNumber: emp.personnelNumber,
          expiryDate: t.expiresAt ? new Date(t.expiresAt) : null,
          status: t.status,
        });
      });
    });

    return entries;
  }, [employees]);

  const filteredEntries = useMemo(() => {
    return allTrainingEntries.filter((entry) => {
      const matchesSearch =
        searchQuery === "" ||
        entry.trainingName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.personnelNumber.includes(searchQuery);

      const matchesStatus =
        statusFilter === "all" || entry.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [allTrainingEntries, searchQuery, statusFilter]);

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - ((firstDay.getDay() + 6) % 7));

    const endDate = new Date(lastDay);
    const daysToAdd = (7 - ((lastDay.getDay() + 1) % 7)) % 7;
    endDate.setDate(endDate.getDate() + daysToAdd);

    const days: CalendarDay[] = [];
    const current = new Date(startDate);

    while (current <= endDate) {
      const dayTrainings = filteredEntries
        .filter((entry) => {
          if (!entry.expiryDate) return false;
          return (
            entry.expiryDate.getDate() === current.getDate() &&
            entry.expiryDate.getMonth() === current.getMonth() &&
            entry.expiryDate.getFullYear() === current.getFullYear()
          );
        })
        .map((entry) => ({
          id: entry.id,
          trainingId: entry.trainingId,
          trainingName: entry.trainingName,
          employeeId: entry.employeeId,
          employeeName: entry.employeeName,
          expiryDate: entry.expiryDate!,
          status: entry.status,
        }));

      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        trainings: dayTrainings,
      });

      current.setDate(current.getDate() + 1);
    }

    return days;
  }, [currentDate, filteredEntries]);

  const upcomingExpirations = useMemo(() => {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    return filteredEntries
      .filter((entry) => {
        if (!entry.expiryDate) return false;
        return entry.expiryDate >= now && entry.expiryDate <= thirtyDaysFromNow;
      })
      .sort((a, b) => (a.expiryDate?.getTime() || 0) - (b.expiryDate?.getTime() || 0))
      .slice(0, 10);
  }, [filteredEntries]);

  const navigateMonth = (direction: number) => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + direction);
      return newDate;
    });
  };

  const handleExportAll = () => {
    const events: string[] = [];
    
    upcomingExpirations.forEach((entry) => {
      if (entry.expiryDate) {
        const event = createTrainingEvent(
          entry.trainingName,
          entry.employeeName,
          entry.expiryDate
        );
        events.push(generateICS(event));
      }
    });

    if (events.length === 0) {
      toast({ title: "Keine Termine zum Exportieren", variant: "destructive" });
      return;
    }

    const combinedContent = events.join('\r\n');
    const blob = new Blob([combinedContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `Schulungskalender_${currentDate.toLocaleDateString('de-DE').replace(/\./g, '-')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({ title: `${events.length} Termine exportiert` });
  };

  const handleExportSingle = (entry: typeof upcomingExpirations[0]) => {
    if (!entry.expiryDate) return;
    
    const event = createTrainingEvent(
      entry.trainingName,
      entry.employeeName,
      entry.expiryDate
    );
    downloadICS(event, `${entry.trainingName.replace(/[^a-zA-Z0-9]/g, '_')}_${entry.employeeName.replace(/[^a-zA-Z0-9]/g, '_')}.ics`);
    toast({ title: "Termin exportiert" });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "expired":
        return "bg-red-500";
      case "expiring":
        return "bg-orange-500";
      case "valid":
        return "bg-green-500";
      default:
        return "bg-gray-400";
    }
  };

  const weekDays = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">
            Schulungskalender
          </h1>
          <p className="text-muted-foreground">
            Übersicht aller Unterweisungstermine und Ablaufdaten
          </p>
        </div>
        <Button onClick={handleExportAll} data-testid="button-export-all">
          <Download className="h-4 w-4 mr-2" />
          Alle exportieren
        </Button>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Suche nach Unterweisung oder Mitarbeiter..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48" data-testid="select-status-filter">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Status filtern" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Status</SelectItem>
            <SelectItem value="valid">Gültig</SelectItem>
            <SelectItem value="expiring">Bald ablaufend</SelectItem>
            <SelectItem value="expired">Abgelaufen</SelectItem>
            <SelectItem value="pending">Ausstehend</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {currentDate.toLocaleDateString("de-DE", { month: "long", year: "numeric" })}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => navigateMonth(-1)}
                  data-testid="button-prev-month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentDate(new Date())}
                  data-testid="button-today"
                >
                  Heute
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => navigateMonth(1)}
                  data-testid="button-next-month"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-px bg-muted rounded-lg overflow-hidden">
              {weekDays.map((day) => (
                <div
                  key={day}
                  className="bg-background p-2 text-center text-xs font-medium text-muted-foreground"
                >
                  {day}
                </div>
              ))}
              {calendarDays.map((day, idx) => {
                const isToday =
                  day.date.toDateString() === new Date().toDateString();
                const hasTrainings = day.trainings.length > 0;

                return (
                  <button
                    key={idx}
                    className={`
                      bg-background p-2 min-h-[80px] text-left transition-colors
                      ${!day.isCurrentMonth ? "opacity-40" : ""}
                      ${isToday ? "ring-2 ring-primary ring-inset" : ""}
                      ${hasTrainings ? "hover-elevate cursor-pointer" : ""}
                    `}
                    onClick={() => hasTrainings && setSelectedDay(day)}
                    data-testid={`calendar-day-${day.date.toISOString().split('T')[0]}`}
                  >
                    <div className="flex justify-between items-start">
                      <span
                        className={`text-sm ${
                          isToday
                            ? "bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center"
                            : ""
                        }`}
                      >
                        {day.date.getDate()}
                      </span>
                      {day.trainings.length > 0 && (
                        <Badge variant="secondary" className="text-xs px-1.5">
                          {day.trainings.length}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-1 space-y-0.5">
                      {day.trainings.slice(0, 2).map((t) => (
                        <div
                          key={t.id}
                          className={`text-xs truncate px-1 py-0.5 rounded ${getStatusColor(t.status)} text-white`}
                        >
                          {t.trainingName}
                        </div>
                      ))}
                      {day.trainings.length > 2 && (
                        <div className="text-xs text-muted-foreground">
                          +{day.trainings.length - 2} weitere
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4" />
              Nächste 30 Tage
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[400px]">
              {upcomingExpirations.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                  <p className="text-sm">Keine ablaufenden Unterweisungen</p>
                </div>
              ) : (
                <div className="space-y-1 p-2">
                  {upcomingExpirations.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between p-3 rounded-lg hover-elevate"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-2 h-2 rounded-full shrink-0 ${getStatusColor(entry.status)}`}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {entry.trainingName}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {entry.employeeName} • {entry.expiryDate?.toLocaleDateString("de-DE")}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleExportSingle(entry)}
                        title="Zum Kalender hinzufügen"
                        data-testid={`button-export-${entry.id}`}
                      >
                        <CalendarPlus className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {selectedDay && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">
                {selectedDay.date.toLocaleDateString("de-DE", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedDay(null)}
                data-testid="button-close-day"
              >
                Schließen
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {selectedDay.trainings.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-lg border flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-3 h-3 rounded-full shrink-0 ${getStatusColor(t.status)}`}
                    />
                    <div className="min-w-0">
                      <p className="font-medium truncate">{t.trainingName}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {t.employeeName}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const event = createTrainingEvent(
                        t.trainingName,
                        t.employeeName,
                        t.expiryDate
                      );
                      downloadICS(event);
                      toast({ title: "Termin exportiert" });
                    }}
                    title="Zum Kalender hinzufügen"
                    data-testid={`button-export-day-${t.id}`}
                  >
                    <CalendarPlus className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
