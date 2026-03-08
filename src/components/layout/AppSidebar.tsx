import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, Calendar, ImageIcon, Brain, FlaskConical,
  Settings, Shield, ChevronLeft, ChevronRight,
  Activity, Database, Server, FileText,
  Stethoscope, UserCog, BarChart3, Cpu, FolderOpen, Map,
  ClipboardCheck, Target, AlertTriangle, GitBranch, Eye, FileCheck, Box,
  Crown
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSuperAdmin } from "@/hooks/use-super-admin";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const doctorNav: NavItem[] = [
  { title: "Dashboard", href: "/app", icon: LayoutDashboard },
  { title: "Patients", href: "/app/patients", icon: Users },
  { title: "Appointments", href: "/app/appointments", icon: Calendar },
  { title: "Radiology Viewer", href: "/app/viewer", icon: ImageIcon },
  { title: "AI Analysis", href: "/app/analysis", icon: Brain },
  { title: "Reports", href: "/app/reports", icon: FileText },
  { title: "3D Visualization", href: "/app/3d", icon: Cpu },
  { title: "3D Simulation", href: "/app/cases/CASE-1001/simulation-3d", icon: Box, badge: "New" },
  { title: "Case Workspace", href: "/app/cases/CASE-1001", icon: FolderOpen },
];

const researchNav: NavItem[] = [
  { title: "Datasets", href: "/research/datasets", icon: Database },
  { title: "Training", href: "/research/training", icon: FlaskConical },
  { title: "Models", href: "/research/models", icon: Activity },
  { title: "Experiments", href: "/research/experiments", icon: BarChart3 },
];

const validationNav: NavItem[] = [
  { title: "Datasets", href: "/validation/datasets", icon: Database },
  { title: "Evaluations", href: "/validation/evaluations", icon: Target },
  { title: "Failures", href: "/validation/failures", icon: AlertTriangle },
];

const regulatoryNav: NavItem[] = [
  { title: "Evidence", href: "/regulatory/evidence", icon: FileCheck },
  { title: "Claims", href: "/regulatory/claims", icon: ClipboardCheck },
  { title: "Risk Management", href: "/regulatory/risk", icon: Shield },
  { title: "Change Control", href: "/regulatory/change-control", icon: GitBranch },
  { title: "Post-Market", href: "/regulatory/post-market", icon: Eye },
];

const adminNav: NavItem[] = [
  { title: "Overview", href: "/admin", icon: Shield },
  { title: "Users", href: "/admin/users", icon: UserCog },
  { title: "Clinic Settings", href: "/admin/clinic", icon: Settings },
  { title: "AI Providers", href: "/admin/providers", icon: Server },
  { title: "AI Mapping", href: "/admin/ai-mapping", icon: Map },
  { title: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { title: "Edge Nodes", href: "/admin/edge-nodes", icon: Cpu },
  { title: "Simulation", href: "/admin/simulation-settings", icon: Box },
  { title: "System", href: "/admin/system", icon: Settings },
];

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { isSuperAdmin } = useSuperAdmin();

  const isActive = (href: string) => location.pathname === href || (href.includes("/cases/") && location.pathname.startsWith("/app/cases/"));

  const renderSection = (title: string, items: NavItem[]) => (
    <div className="mb-6">
      {!collapsed && (
        <h3 className="px-4 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h3>
      )}
      <nav className="space-y-1 px-2">
        {items.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
              isActive(item.href)
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <item.icon className={cn("h-[18px] w-[18px] shrink-0", isActive(item.href) && "text-primary")} />
            {!collapsed && <span>{item.title}</span>}
            {!collapsed && item.badge && (
              <span className="ml-auto rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {item.badge}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );

  return (
    <aside
      className={cn(
        "flex h-screen flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
        {!collapsed && (
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg medical-gradient">
              <Stethoscope className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <span className="text-sm font-bold text-foreground">ORCA</span>
              <span className="ml-1 text-xs font-medium text-muted-foreground">Dental AI</span>
            </div>
          </Link>
        )}
        {collapsed && (
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg medical-gradient">
            <Stethoscope className="h-4 w-4 text-primary-foreground" />
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4">
        {renderSection("Clinical", doctorNav)}
        {renderSection("Research", researchNav)}
        {renderSection("Validation", validationNav)}
        {renderSection("Regulatory", regulatoryNav)}
        {renderSection("Administration", adminNav)}
        {isSuperAdmin && renderSection("Platform", [
          { title: "Super Admin", href: "/super-admin", icon: Crown, badge: "SA" },
        ])}
      </div>

      {/* Collapse toggle */}
      <div className="border-t border-sidebar-border p-2">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex w-full items-center justify-center rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
    </aside>
  );
}
