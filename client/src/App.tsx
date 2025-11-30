import { Switch, Route } from "wouter";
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
import ExpertSearch from "@/pages/ExpertSearch";
import AIAssistant from "@/pages/AIAssistant";
import ApprovalsPage from "@/pages/ApprovalsPage";
import CostCenters from "@/pages/CostCenters";
import Marketplace from "@/pages/Marketplace";
import TrainingCalendar from "@/pages/TrainingCalendar";
import Settings from "@/pages/Settings";
import Help from "@/pages/Help";
import NotFound from "@/pages/not-found";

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
      <Route path="/search" component={ExpertSearch} />
      <Route path="/ai-assistant" component={AIAssistant} />
      <Route path="/approvals" component={ApprovalsPage} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/training-calendar" component={TrainingCalendar} />
      <Route path="/cost-centers" component={CostCenters} />
      <Route path="/settings" component={Settings} />
      <Route path="/help" component={Help} />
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
              <div className="flex h-screen w-full">
                <AppSidebar />
                <SidebarInset className="flex flex-col flex-1 overflow-hidden">
                  <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b px-4">
                    <SidebarTrigger data-testid="button-sidebar-toggle" />
                    <div className="flex-1 flex justify-center">
                      <GlobalSearch />
                    </div>
                    <div className="flex items-center gap-1">
                      <NotificationBell />
                      <DisplaySettings />
                      <ThemeToggle />
                    </div>
                  </header>
                  <ScrollArea className="flex-1">
                    <main className="p-6">
                      <Router />
                    </main>
                  </ScrollArea>
                </SidebarInset>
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
