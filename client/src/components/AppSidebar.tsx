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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import logoLight from "@assets/Group_1_(1)_1773737183175.png";
import logoDark from "@assets/Group_2_1773737301068.png";

const overviewNavItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Team-Übersicht", url: "/team", icon: ClipboardList },
  { title: "Mitarbeiter", url: "/employees", icon: Users },
  { title: "Kostenstellen", url: "/cost-centers", icon: Building2 },
];

const planNavItems = [
  { title: "Tätigkeitsprofile", url: "/job-profiles", icon: Layers },
  { title: "Qualifikationen", url: "/skills", icon: Award },
  { title: "Unterweisungen", url: "/trainings", icon: GraduationCap },
];

const assignNavItems = [
  { title: "Schnellzuweisung", url: "/bulk-assign", icon: Sparkles },
  { title: "KI-Assistent", url: "/ai-assistant", icon: Bot },
];

const monitorNavItems = [
  { title: "Genehmigungen", url: "/approvals", icon: CheckSquare },
  { title: "Qualifikations-Matrix", url: "/matrix/skills", icon: Grid3X3 },
  { title: "Unterweisungs-Matrix", url: "/matrix/trainings", icon: GraduationCap },
  { title: "Schulungskalender", url: "/training-calendar", icon: Calendar },
];

const settingsNavItems = [
  { title: "Einstellungen", url: "/settings", icon: Settings },
  { title: "Hilfe", url: "/help", icon: HelpCircle },
  { title: "vs. SAP SF", url: "/compare", icon: Scale },
];

function NavGroup({
  label,
  items,
  isActive,
}: {
  label: string;
  items: { title: string; url: string; icon: React.ElementType }[];
  isActive: (url: string) => boolean;
}) {
  return (
    <SidebarGroup className="py-1">
      <SidebarGroupLabel className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground/50 h-6 px-3">
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={isActive(item.url)}
                className="mx-2 rounded-md w-[calc(100%-1rem)]"
              >
                <Link
                  href={item.url}
                  data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <item.icon className="h-[15px] w-[15px] shrink-0" />
                  <span className="text-[13px]">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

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
    <Sidebar className="border-0">
      <SidebarHeader className="px-4 pt-4 pb-3 gap-0">
        <div className="flex items-center gap-2 mb-4">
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
        </div>

        <div className="flex items-center gap-2.5 mb-4 px-1">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="bg-primary/15 text-primary text-[11px] font-bold">
              MV
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold leading-none truncate">Max Vogt</p>
            <p className="text-[11px] text-muted-foreground mt-0.5 leading-none truncate">
              Manager · VGS
            </p>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
          <Input
            placeholder="Suchen..."
            className="pl-8 h-8 text-[13px] bg-muted/60 border-0 focus-visible:ring-1 focus-visible:ring-sidebar-ring rounded-md"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearch}
            data-testid="input-sidebar-search"
          />
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0 px-0 pt-2">
        <NavGroup label="Übersicht" items={overviewNavItems} isActive={isActive} />
        <NavGroup label="Planen" items={planNavItems} isActive={isActive} />
        <NavGroup label="Zuweisen" items={assignNavItems} isActive={isActive} />
        <NavGroup label="Überwachen" items={monitorNavItems} isActive={isActive} />
      </SidebarContent>

      <SidebarFooter className="px-0 pb-3">
        <SidebarGroup className="py-1">
          <SidebarGroupContent>
            <SidebarMenu>
              {settingsNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.url)}
                    className="mx-2 rounded-md w-[calc(100%-1rem)]"
                  >
                    <Link
                      href={item.url}
                      data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      <item.icon className="h-[15px] w-[15px] shrink-0" />
                      <span className="text-[13px]">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarFooter>
    </Sidebar>
  );
}
