import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, Calendar, ImageIcon, Brain, FlaskConical,
  Settings, Shield, ChevronLeft, ChevronRight,
  Activity, Database, Server, FileText,
  Stethoscope, UserCog, BarChart3, Cpu, FolderOpen, Map,
  ClipboardCheck, Target, AlertTriangle, GitBranch, Eye, FileCheck, Box,
  Crown, Lock, Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSuperAdmin } from "@/hooks/use-super-admin";
import { useFeatureGate, type FeatureKey } from "@/hooks/use-feature-gate";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  feature?: FeatureKey;
}

const doctorNav: NavItem[] = [
  { title: "Dashboard", href: "/app", icon: LayoutDashboard },
  { title: "Patients", href: "/app/patients", icon: Users },
  { title: "Appointments", href: "/app/appointments", icon: Calendar },
  { title: "Radiology Viewer", href: "/app/viewer", icon: ImageIcon },
  { title: "AI Analysis", href: "/app/analysis", icon: Brain, feature: "ai_features" },
  { title: "Reports", href: "/app/reports", icon: FileText },
  { title: "3D Visualization", href: "/app/3d", icon: Cpu, feature: "simulation_3d" },
  { title: "3D Simulation", href: "/app/cases/CASE-1001/simulation-3d", icon: Box, badge: "New", feature: "simulation_3d" },
  { title: "Treatment Assistant", href: "/app/cases/CASE-1001/treatment-assistant", icon: Sparkles, badge: "AI", feature: "ai_features" },
  { title: "Case Workspace", href: "/app/cases/CASE-1001", icon: FolderOpen },
];

const researchNav: NavItem[] = [
  { title: "Datasets", href: "/research/datasets", icon: Database, feature: "research_validation" },
  { title: "Training", href: "/research/training", icon: FlaskConical, feature: "research_validation" },
  { title: "Models", href: "/research/models", icon: Activity, feature: "research_validation" },
  { title: "Experiments", href: "/research/experiments", icon: BarChart3, feature: "research_validation" },
];

const validationNav: NavItem[] = [
  { title: "Datasets", href: "/validation/datasets", icon: Database, feature: "research_validation" },
  { title: "Evaluations", href: "/validation/evaluations", icon: Target, feature: "research_validation" },
  { title: "Failures", href: "/validation/failures", icon: AlertTriangle, feature: "research_validation" },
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
  { title: "AI Providers", href: "/admin/providers", icon: Server, feature: "ai_features" },
  { title: "AI Mapping", href: "/admin/ai-mapping", icon: Map, feature: "ai_features" },
  { title: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { title: "Edge Nodes", href: "/admin/edge-nodes", icon: Cpu },
  { title: "Simulation", href: "/admin/simulation-settings", icon: Box, feature: "simulation_3d" },
  { title: "Treatment AI", href: "/admin/treatment-assistant", icon: Sparkles, feature: "ai_features" },
  { title: "System", href: "/admin/system", icon: Settings },
];

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { isSuperAdmin } = useSuperAdmin();
  const { features } = useFeatureGate();

  const isActive = (href: string) => location.pathname === href || (href.includes("/cases/") && location.pathname.startsWith(href.split("/cases/")[0] + "/cases/") && href.split("/").pop() === location.pathname.split("/").pop());

  const renderSection = (title: string, items: NavItem[]) => (
    <div className="mb-6">
      {!collapsed && (
        <h3 className="px-4 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h3>
      )}
      <nav className="space-y-1 px-2">
        {items.map((item) => {
          const locked = item.feature ? !features[item.feature] : false;
          const active = !locked && isActive(item.href);

          const content = (
            <div
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                locked
                  ? "text-muted-foreground/50 cursor-not-allowed"
                  : active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <item.icon className={cn("h-[18px] w-[18px] shrink-0", active && "text-primary", locked && "opacity-40")} />
              {!collapsed && <span className={cn(locked && "opacity-50")}>{item.title}</span>}
              {!collapsed && locked && (
                <Lock className="ml-auto h-3 w-3 text-muted-foreground/60" />
              )}
              {!collapsed && !locked && item.badge && (
                <span className="ml-auto rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  {item.badge}
                </span>
              )}
            </div>
          );

          if (locked) {
            return collapsed ? (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>
                  <div>{content}</div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p className="text-xs">{item.title} — Upgrade to unlock</p>
                </TooltipContent>
              </Tooltip>
            ) : (
              <div key={item.href}>{content}</div>
            );
          }

          return (
            <Link key={item.href} to={item.href}>
              {content}
            </Link>
          );
        })}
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
