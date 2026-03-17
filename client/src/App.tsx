import { Switch, Route, useLocation } from "wouter";
import { useMemo } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AppSidebar } from "@/components/AppSidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GlobalSearch } from "@/components/GlobalSearch";
import { NotificationBell } from "@/components/NotificationBell";
import { DisplaySettingsProvider } from "@/contexts/DisplaySettingsContext";
import { DisplaySettings } from "@/components/DisplaySettings";
import logoLight from "@assets/Group_1_(1)_1773737183175.png";
import logoDark from "@assets/Group_2_1773737301068.png";

import { Redirect } from "wouter";
import Dashboard from "@/pages/Dashboard";
import TeamOverview from "@/pages/TeamOverview";
import Employees from "@/pages/Employees";
import EmployeeDetail from "@/pages/EmployeeDetail";
import Skills from "@/pages/Skills";
import JobProfiles from "@/pages/JobProfiles";
import Trainings from "@/pages/Trainings";
import SkillMatrixPage from "@/pages/SkillMatrixPage";
import TrainingMatrixPage from "@/pages/TrainingMatrixPage";
import BulkAssignment from "@/pages/BulkAssignment";
import AIAssistant from "@/pages/AIAssistant";
import ApprovalsPage from "@/pages/ApprovalsPage";
import CostCenters from "@/pages/CostCenters";
import TrainingCalendar from "@/pages/TrainingCalendar";
import Settings from "@/pages/Settings";
import Help from "@/pages/Help";
import NotFound from "@/pages/not-found";

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/team": "Team-Übersicht",
  "/employees": "Mitarbeiter",
  "/cost-centers": "Kostenstellen",
  "/job-profiles": "Tätigkeitsprofile",
  "/skills": "Qualifikationen",
  "/trainings": "Unterweisungen",
  "/bulk-assign": "Schnellzuweisung",
  "/ai-assistant": "KI-Assistent",
  "/approvals": "Genehmigungen",
  "/matrix/skills": "Qualifikations-Matrix",
  "/matrix/trainings": "Unterweisungs-Matrix",
  "/training-calendar": "Schulungskalender",
  "/settings": "Einstellungen",
  "/help": "Hilfe",
};

function AppHeader() {
  const [location] = useLocation();

  const pageTitle = useMemo(() => {
    const match = Object.keys(PAGE_TITLES)
      .filter((route) =>
        route === "/" ? location === "/" : location.startsWith(route)
      )
      .sort((a, b) => b.length - a.length)[0];
    return match ? PAGE_TITLES[match] : "Q-Hub";
  }, [location]);

  return (
    <header className="flex h-12 shrink-0 items-center border-b border-sidebar-border bg-sidebar z-40">
      <div
        className="flex items-center gap-2 px-3 shrink-0 border-r border-sidebar-border h-full"
        style={{ width: "var(--sidebar-width)" }}
      >
        <SidebarTrigger data-testid="button-sidebar-toggle" />
        <img
          src={logoLight}
          alt="Q-Hub"
          className="h-[28px] w-auto object-contain block dark:hidden shrink-0"
          style={{ mixBlendMode: "multiply" }}
        />
        <img
          src={logoDark}
          alt="Q-Hub"
          className="h-[28px] w-auto object-contain hidden dark:block shrink-0"
          style={{ mixBlendMode: "screen" }}
        />
        <div className="w-px h-5 bg-sidebar-border shrink-0" />
        <span
          className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground/60 leading-none truncate"
          data-testid="text-page-title"
        >
          {pageTitle}
        </span>
      </div>
      <div className="flex flex-1 items-center justify-between px-3">
        <div className="flex-1 flex justify-center max-w-xl">
          <GlobalSearch />
        </div>
        <div className="flex items-center gap-1">
          <NotificationBell />
          <DisplaySettings />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/team" component={TeamOverview} />
      <Route path="/employees" component={Employees} />
      <Route path="/employees/:id" component={EmployeeDetail} />
      <Route path="/skills" component={Skills} />
      <Route path="/job-profiles" component={JobProfiles} />
      <Route path="/trainings" component={Trainings} />
      <Route path="/matrix/skills" component={SkillMatrixPage} />
      <Route path="/matrix/trainings" component={TrainingMatrixPage} />
      <Route path="/bulk-assign" component={BulkAssignment} />
      <Route path="/ai-assistant" component={AIAssistant} />
      <Route path="/approvals" component={ApprovalsPage} />
      <Route path="/training-calendar" component={TrainingCalendar} />
      <Route path="/cost-centers" component={CostCenters} />
      <Route path="/settings" component={Settings} />
      <Route path="/help" component={Help} />
      <Route path="/search">{() => <Redirect to="/ai-assistant" />}</Route>
      <Route path="/marketplace">{() => <Redirect to="/ai-assistant" />}</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <DisplaySettingsProvider>
          <TooltipProvider>
            <SidebarProvider style={style as React.CSSProperties}>
              <div className="flex h-screen w-full flex-col">
                <AppHeader />
                <div className="flex flex-1 overflow-hidden">
                  <AppSidebar />
                  <SidebarInset className="flex flex-col flex-1 overflow-hidden">
                    <ScrollArea className="flex-1">
                      <main className="p-6">
                        <Router />
                      </main>
                    </ScrollArea>
                  </SidebarInset>
                </div>
              </div>
            </SidebarProvider>
            <Toaster />
          </TooltipProvider>
        </DisplaySettingsProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
