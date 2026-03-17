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
} from "lucide-react";
import logoSrc from "@assets/Group_1_(1)_1773737183175.png";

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
];

export function AppSidebar() {
  const [location] = useLocation();

  const isActive = (url: string) => {
    if (url === "/") return location === "/";
    return location.startsWith(url);
  };

  return (
    <Sidebar>
      <SidebarHeader className="py-4 px-3">
        <Link href="/" className="flex justify-center w-full">
          <div className="w-full rounded-lg bg-[#0a0f1a] px-3 py-3 flex flex-col items-center gap-1.5">
            <img
              src={logoSrc}
              alt="Q-Hub Logo"
              className="w-28 h-auto object-contain"
            />
            <p className="text-[10px] text-[#7A9BBF] tracking-widest uppercase">
              Qualifikationsmanagement
            </p>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Übersicht</SidebarGroupLabel>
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
          <SidebarGroupLabel>Planen</SidebarGroupLabel>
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
          <SidebarGroupLabel>Zuweisen</SidebarGroupLabel>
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
          <SidebarGroupLabel>Überwachen</SidebarGroupLabel>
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
