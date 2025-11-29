import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "../AppSidebar";

export default function AppSidebarExample() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-[400px] w-full">
        <AppSidebar />
        <div className="flex-1 p-4">
          <SidebarTrigger />
          <p className="text-sm text-muted-foreground mt-4">Main content area</p>
        </div>
      </div>
    </SidebarProvider>
  );
}
