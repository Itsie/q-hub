import { useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmployeeAvatar } from "@/components/EmployeeAvatar";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { downloadICS, createTrainingEvent, generateICS } from "@/lib/icsGenerator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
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
  Plus,
  Users,
  MapPin,
  User,
  X,
  Edit,
  Trash2,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Employee, Training, TrainingSession, SessionParticipant } from "@shared/schema";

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
  expirations: Array<{
    id: string;
    trainingId: string;
    trainingName: string;
    employeeId: string;
    employeeName: string;
    expiryDate: Date;
    status: string;
  }>;
  sessions: TrainingSession[];
}

export default function TrainingCalendar() {
  const { toast } = useToast();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showSessionDetails, setShowSessionDetails] = useState<TrainingSession | null>(null);
  const [showAddParticipant, setShowAddParticipant] = useState(false);

  const { data: employees = [] } = useQuery<EmployeeWithDetails[]>({
    queryKey: ["/api/employees"],
  });

  const { data: trainings = [] } = useQuery<Training[]>({
    queryKey: ["/api/trainings"],
  });

  const { data: allSessions = [] } = useQuery<TrainingSession[]>({
    queryKey: ["/api/training-sessions"],
  });

  const { data: sessionParticipants = [] } = useQuery<SessionParticipant[]>({
    queryKey: ["/api/training-sessions", showSessionDetails?.id, "participants"],
    enabled: !!showSessionDetails,
  });

  const createSessionMutation = useMutation({
    mutationFn: async (data: {
      trainingId: string;
      title: string;
      description?: string;
      scheduledDate: string;
      startTime: string;
      endTime?: string;
      location?: string;
      instructor?: string;
      maxParticipants?: number;
    }) => {
      return apiRequest("POST", "/api/training-sessions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training-sessions"] });
      toast({ title: "Schulungstermin erstellt" });
      setShowCreateDialog(false);
    },
    onError: () => {
      toast({ title: "Fehler beim Erstellen", variant: "destructive" });
    },
  });

  const deleteSessionMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/training-sessions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training-sessions"] });
      toast({ title: "Schulungstermin gelöscht" });
      setShowSessionDetails(null);
    },
    onError: () => {
      toast({ title: "Fehler beim Löschen", variant: "destructive" });
    },
  });

  const addParticipantMutation = useMutation({
    mutationFn: async (data: { sessionId: string; employeeId: string }) => {
      return apiRequest("POST", `/api/training-sessions/${data.sessionId}/participants`, { employeeId: data.employeeId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training-sessions", showSessionDetails?.id, "participants"] });
      toast({ title: "Teilnehmer hinzugefügt" });
      setShowAddParticipant(false);
    },
    onError: () => {
      toast({ title: "Fehler beim Hinzufügen", variant: "destructive" });
    },
  });

  const removeParticipantMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/session-participants/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training-sessions", showSessionDetails?.id, "participants"] });
      toast({ title: "Teilnehmer entfernt" });
    },
    onError: () => {
      toast({ title: "Fehler beim Entfernen", variant: "destructive" });
    },
  });

  const allExpirationEntries = useMemo(() => {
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
    return allExpirationEntries.filter((entry) => {
      const matchesSearch =
        searchQuery === "" ||
        entry.trainingName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.personnelNumber.includes(searchQuery);

      const matchesStatus =
        statusFilter === "all" || entry.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [allExpirationEntries, searchQuery, statusFilter]);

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
      const dayExpirations = filteredEntries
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

      const daySessions = allSessions.filter((session) => {
        const sessionDate = new Date(session.scheduledDate);
        return (
          sessionDate.getDate() === current.getDate() &&
          sessionDate.getMonth() === current.getMonth() &&
          sessionDate.getFullYear() === current.getFullYear()
        );
      });

      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        expirations: dayExpirations,
        sessions: daySessions,
      });

      current.setDate(current.getDate() + 1);
    }

    return days;
  }, [currentDate, filteredEntries, allSessions]);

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

  const upcomingSessions = useMemo(() => {
    const now = new Date();
    return allSessions
      .filter((session) => new Date(session.scheduledDate) >= now)
      .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime())
      .slice(0, 10);
  }, [allSessions]);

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

  const getSessionStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-500";
      case "completed":
        return "bg-green-500";
      case "cancelled":
        return "bg-red-500";
      default:
        return "bg-gray-400";
    }
  };

  const weekDays = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

  const getTrainingName = (trainingId: string) => {
    return trainings.find(t => t.id === trainingId)?.name || "Unbekannt";
  };

  const getEmployeeName = (employeeId: string) => {
    const emp = employees.find(e => e.id === employeeId);
    return emp ? `${emp.firstName} ${emp.lastName}` : "Unbekannt";
  };

  const availableEmployeesForSession = useMemo(() => {
    if (!showSessionDetails) return [];
    const participantIds = new Set(sessionParticipants.map(p => p.employeeId));
    return employees.filter(e => !participantIds.has(e.id));
  }, [employees, sessionParticipants, showSessionDetails]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">
            Schulungskalender
          </h1>
          <p className="text-muted-foreground">
            Schulungstermine verwalten und Mitarbeiter einbuchen
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportAll} data-testid="button-export-all">
            <Download className="h-4 w-4 mr-2" />
            Exportieren
          </Button>
          <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-session">
            <Plus className="h-4 w-4 mr-2" />
            Termin erstellen
          </Button>
        </div>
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
                const hasItems = day.expirations.length > 0 || day.sessions.length > 0;

                return (
                  <button
                    key={idx}
                    className={`
                      bg-background p-2 min-h-[80px] text-left transition-colors
                      ${!day.isCurrentMonth ? "opacity-40" : ""}
                      ${isToday ? "ring-2 ring-primary ring-inset" : ""}
                      ${hasItems ? "hover-elevate cursor-pointer" : ""}
                    `}
                    onClick={() => hasItems && setSelectedDay(day)}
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
                      {(day.expirations.length > 0 || day.sessions.length > 0) && (
                        <div className="flex gap-1">
                          {day.sessions.length > 0 && (
                            <Badge variant="default" className="text-xs px-1.5 bg-blue-500">
                              {day.sessions.length}
                            </Badge>
                          )}
                          {day.expirations.length > 0 && (
                            <Badge variant="secondary" className="text-xs px-1.5">
                              {day.expirations.length}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="mt-1 space-y-0.5">
                      {day.sessions.slice(0, 1).map((s) => (
                        <div
                          key={s.id}
                          className="text-xs truncate px-1 py-0.5 rounded bg-blue-500 text-white"
                        >
                          {s.title}
                        </div>
                      ))}
                      {day.expirations.slice(0, 1).map((t) => (
                        <div
                          key={t.id}
                          className={`text-xs truncate px-1 py-0.5 rounded ${getStatusColor(t.status)} text-white`}
                        >
                          {t.trainingName}
                        </div>
                      ))}
                      {(day.sessions.length + day.expirations.length) > 2 && (
                        <div className="text-xs text-muted-foreground">
                          +{day.sessions.length + day.expirations.length - 2} weitere
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarPlus className="h-4 w-4" />
                Geplante Schulungen
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[180px]">
                {upcomingSessions.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">
                    <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Keine geplanten Schulungen</p>
                  </div>
                ) : (
                  <div className="space-y-1 p-2">
                    {upcomingSessions.map((session) => (
                      <button
                        key={session.id}
                        className="w-full flex items-center justify-between p-3 rounded-lg hover-elevate text-left"
                        onClick={() => setShowSessionDetails(session)}
                        data-testid={`session-${session.id}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-2 h-2 rounded-full shrink-0 bg-blue-500" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">
                              {session.title}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {new Date(session.scheduledDate).toLocaleDateString("de-DE")} • {session.startTime}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4" />
                Ablaufende Unterweisungen
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[180px]">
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
            <Tabs defaultValue="sessions">
              <TabsList className="mb-4">
                <TabsTrigger value="sessions">
                  Schulungstermine ({selectedDay.sessions.length})
                </TabsTrigger>
                <TabsTrigger value="expirations">
                  Ablaufende ({selectedDay.expirations.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="sessions">
                {selectedDay.sessions.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">Keine Schulungstermine an diesem Tag</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {selectedDay.sessions.map((s) => (
                      <button
                        key={s.id}
                        className="p-4 rounded-lg border hover-elevate text-left"
                        onClick={() => setShowSessionDetails(s)}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-3 h-3 rounded-full shrink-0 bg-blue-500" />
                          <div className="min-w-0">
                            <p className="font-medium truncate">{s.title}</p>
                            <p className="text-sm text-muted-foreground truncate">
                              {s.startTime} {s.location && `• ${s.location}`}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="expirations">
                {selectedDay.expirations.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">Keine ablaufenden Unterweisungen an diesem Tag</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {selectedDay.expirations.map((t) => (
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
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Schulungstermin erstellen</DialogTitle>
            <DialogDescription>
              Planen Sie einen neuen Schulungstermin und laden Sie Mitarbeiter ein.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              createSessionMutation.mutate({
                trainingId: formData.get("trainingId") as string,
                title: formData.get("title") as string,
                description: formData.get("description") as string || undefined,
                scheduledDate: formData.get("scheduledDate") as string,
                startTime: formData.get("startTime") as string,
                endTime: formData.get("endTime") as string || undefined,
                location: formData.get("location") as string || undefined,
                instructor: formData.get("instructor") as string || undefined,
                maxParticipants: formData.get("maxParticipants") ? parseInt(formData.get("maxParticipants") as string) : undefined,
              });
            }}
          >
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="trainingId">Unterweisung *</Label>
                <Select name="trainingId" required>
                  <SelectTrigger data-testid="select-training">
                    <SelectValue placeholder="Unterweisung wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {trainings.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Titel *</Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="z.B. Brandschutz Q1 2024"
                  required
                  data-testid="input-title"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="scheduledDate">Datum *</Label>
                  <Input
                    id="scheduledDate"
                    name="scheduledDate"
                    type="date"
                    required
                    data-testid="input-date"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startTime">Uhrzeit *</Label>
                  <Input
                    id="startTime"
                    name="startTime"
                    type="time"
                    required
                    data-testid="input-time"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="endTime">Ende</Label>
                  <Input
                    id="endTime"
                    name="endTime"
                    type="time"
                    data-testid="input-end-time"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxParticipants">Max. Teilnehmer</Label>
                  <Input
                    id="maxParticipants"
                    name="maxParticipants"
                    type="number"
                    min="1"
                    placeholder="unbegrenzt"
                    data-testid="input-max-participants"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Ort</Label>
                <Input
                  id="location"
                  name="location"
                  placeholder="z.B. Schulungsraum A"
                  data-testid="input-location"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instructor">Dozent</Label>
                <Input
                  id="instructor"
                  name="instructor"
                  placeholder="Name des Dozenten"
                  data-testid="input-instructor"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Beschreibung</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Zusätzliche Informationen..."
                  rows={3}
                  data-testid="input-description"
                />
              </div>
            </div>

            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                Abbrechen
              </Button>
              <Button type="submit" disabled={createSessionMutation.isPending} data-testid="button-submit-session">
                {createSessionMutation.isPending ? "Erstelle..." : "Termin erstellen"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!showSessionDetails} onOpenChange={(open) => !open && setShowSessionDetails(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{showSessionDetails?.title}</DialogTitle>
            <DialogDescription>
              {getTrainingName(showSessionDetails?.trainingId || "")}
            </DialogDescription>
          </DialogHeader>

          {showSessionDetails && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{new Date(showSessionDetails.scheduledDate).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{showSessionDetails.startTime}{showSessionDetails.endTime && ` - ${showSessionDetails.endTime}`}</span>
                </div>
                {showSessionDetails.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{showSessionDetails.location}</span>
                  </div>
                )}
                {showSessionDetails.instructor && (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{showSessionDetails.instructor}</span>
                  </div>
                )}
                {showSessionDetails.maxParticipants && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{sessionParticipants.length} / {showSessionDetails.maxParticipants} Teilnehmer</span>
                  </div>
                )}
              </div>

              {showSessionDetails.description && (
                <p className="text-sm text-muted-foreground">{showSessionDetails.description}</p>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">Teilnehmer ({sessionParticipants.length})</h4>
                  <Button
                    size="sm"
                    onClick={() => setShowAddParticipant(true)}
                    disabled={showSessionDetails.maxParticipants ? sessionParticipants.length >= showSessionDetails.maxParticipants : false}
                    data-testid="button-add-participant"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Hinzufügen
                  </Button>
                </div>

                {sessionParticipants.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Noch keine Teilnehmer registriert
                  </p>
                ) : (
                  <div className="space-y-2">
                    {sessionParticipants.map((p) => {
                      const emp = employees.find(e => e.id === p.employeeId);
                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between p-2 rounded-lg border"
                        >
                          <div className="flex items-center gap-3">
                            <EmployeeAvatar firstName={emp?.firstName || "?"} lastName={emp?.lastName || "?"} size="sm" />
                            <div>
                              <p className="text-sm font-medium">{getEmployeeName(p.employeeId)}</p>
                              <p className="text-xs text-muted-foreground">{emp?.personnelNumber}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={p.status === "completed" ? "default" : "secondary"}>
                              {p.status === "registered" ? "Angemeldet" : p.status === "completed" ? "Abgeschlossen" : p.status}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeParticipantMutation.mutate(p.id)}
                              data-testid={`button-remove-participant-${p.id}`}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button
                  variant="destructive"
                  onClick={() => deleteSessionMutation.mutate(showSessionDetails.id)}
                  disabled={deleteSessionMutation.isPending}
                  data-testid="button-delete-session"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Termin löschen
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showAddParticipant} onOpenChange={setShowAddParticipant}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Teilnehmer hinzufügen</DialogTitle>
            <DialogDescription>
              Wählen Sie einen Mitarbeiter aus, der an dieser Schulung teilnehmen soll.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[400px] overflow-y-auto space-y-2">
            {availableEmployeesForSession.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                Alle Mitarbeiter sind bereits registriert
              </p>
            ) : (
              availableEmployeesForSession.map((emp) => (
                <button
                  key={emp.id}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border hover-elevate text-left"
                  onClick={() => {
                    if (showSessionDetails) {
                      addParticipantMutation.mutate({
                        sessionId: showSessionDetails.id,
                        employeeId: emp.id,
                      });
                    }
                  }}
                  data-testid={`button-select-employee-${emp.id}`}
                >
                  <EmployeeAvatar firstName={emp.firstName} lastName={emp.lastName} size="sm" />
                  <div>
                    <p className="font-medium">{emp.firstName} {emp.lastName}</p>
                    <p className="text-xs text-muted-foreground">{emp.personnelNumber}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
