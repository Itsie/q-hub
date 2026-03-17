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
import Comparison from "@/pages/Comparison";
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
      <Route path="/ai-assistant" component={AIAssistant} />
      <Route path="/approvals" component={ApprovalsPage} />
      <Route path="/training-calendar" component={TrainingCalendar} />
      <Route path="/cost-centers" component={CostCenters} />
      <Route path="/settings" component={Settings} />
      <Route path="/help" component={Help} />
      <Route path="/compare" component={Comparison} />
      <Route path="/search">{() => <Redirect to="/ai-assistant" />}</Route>
      <Route path="/marketplace">{() => <Redirect to="/ai-assistant" />}</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "15rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <DisplaySettingsProvider>
          <TooltipProvider>
            <SidebarProvider style={style as React.CSSProperties}>
              <div className="flex h-screen w-full overflow-hidden bg-background">
                <AppSidebar />
                <SidebarInset className="flex-1 flex flex-col bg-background p-8 overflow-hidden">
                  <div
                    className="flex-1 rounded-[24px] bg-card overflow-hidden flex flex-col"
                    style={{ boxShadow: "0 8px 40px rgba(0,0,0,0.06)" }}
                  >
                    <div className="flex items-center justify-between px-5 py-2.5 shrink-0">
                      <SidebarTrigger data-testid="button-sidebar-toggle" />
                      <div className="flex items-center gap-1">
                        <GlobalSearch />
                        <NotificationBell />
                        <DisplaySettings />
                        <ThemeToggle />
                      </div>
                    </div>
                    <ScrollArea className="flex-1">
                      <main className="px-8 pb-8 pt-1">
                        <Router />
                      </main>
                    </ScrollArea>
                  </div>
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
