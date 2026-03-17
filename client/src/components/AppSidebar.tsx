import { useState } from "react";
import { useLocation, Link } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import {
  LayoutDashboard,
  Users,
  Award,
  Layers,
  Grid3X3,
  GraduationCap,
  Settings,
  HelpCircle,
  Sparkles,
  Bot,
  ClipboardList,
  CheckSquare,
  Calendar,
  Building2,
  Search,
  Scale,
} from "lucide-react";

const overviewNavItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Team-Übersicht",
    url: "/team",
    icon: ClipboardList,
  },
  {
    title: "Mitarbeiter",
    url: "/employees",
    icon: Users,
  },
  {
    title: "Kostenstellen",
    url: "/cost-centers",
    icon: Building2,
  },
];

const planNavItems = [
  {
    title: "Tätigkeitsprofile",
    url: "/job-profiles",
    icon: Layers,
  },
  {
    title: "Qualifikationen",
    url: "/skills",
    icon: Award,
  },
  {
    title: "Unterweisungen",
    url: "/trainings",
    icon: GraduationCap,
  },
];

const assignNavItems = [
  {
    title: "Schnellzuweisung",
    url: "/bulk-assign",
    icon: Sparkles,
  },
  {
    title: "KI-Assistent",
    url: "/ai-assistant",
    icon: Bot,
  },
];

const monitorNavItems = [
  {
    title: "Genehmigungen",
    url: "/approvals",
    icon: CheckSquare,
  },
  {
    title: "Qualifikations-Matrix",
    url: "/matrix/skills",
    icon: Grid3X3,
  },
  {
    title: "Unterweisungs-Matrix",
    url: "/matrix/trainings",
    icon: GraduationCap,
  },
  {
    title: "Schulungskalender",
    url: "/training-calendar",
    icon: Calendar,
  },
];

const settingsNavItems = [
  {
    title: "Einstellungen",
    url: "/settings",
    icon: Settings,
  },
  {
    title: "Hilfe",
    url: "/help",
    icon: HelpCircle,
  },
  {
    title: "vs. SAP SF",
    url: "/compare",
    icon: Scale,
  },
];

export function AppSidebar() {
  const [location, navigate] = useLocation();
  const [search, setSearch] = useState("");

  const isActive = (url: string) => {
    if (url === "/") return location === "/";
    return location.startsWith(url);
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && search.trim()) {
      navigate(`/employees?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <Sidebar className="border-0 border-r border-sidebar-border">
      <SidebarHeader className="px-3 pt-0 pb-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
          <Input
            placeholder="Suchen..."
            className="pl-8 h-8 text-sm bg-sidebar-accent/50 border-0 focus-visible:ring-1 focus-visible:ring-sidebar-ring mt-[20px] mb-[20px]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearch}
            data-testid="input-sidebar-search"
          />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground/50 h-6">Übersicht</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {overviewNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <Link href={item.url} data-testid={`nav-${item.title.toLowerCase()}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground/50 h-6">Planen</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {planNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <Link href={item.url} data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground/50 h-6">Zuweisen</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {assignNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <Link href={item.url} data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground/50 h-6">Überwachen</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {monitorNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <Link href={item.url} data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          {settingsNavItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild isActive={isActive(item.url)}>
                <Link href={item.url} data-testid={`nav-${item.title.toLowerCase()}`}>
                  <item.icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
