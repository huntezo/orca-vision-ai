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
import { useLanguage } from "@/contexts/LanguageContext";

interface NavItem {
  titleKey: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  feature?: FeatureKey;
}

const doctorNav: NavItem[] = [
  { titleKey: "nav_dashboard", href: "/app", icon: LayoutDashboard },
  { titleKey: "nav_patients", href: "/app/patients", icon: Users },
  { titleKey: "nav_appointments", href: "/app/appointments", icon: Calendar },
  { titleKey: "nav_radiology_viewer", href: "/app/viewer", icon: ImageIcon },
  { titleKey: "nav_ai_analysis", href: "/app/analysis", icon: Brain, feature: "ai_features" },
  { titleKey: "nav_reports", href: "/app/reports", icon: FileText },
  { titleKey: "nav_3d_visualization", href: "/app/3d", icon: Cpu, feature: "simulation_3d" },
  { titleKey: "nav_3d_simulation", href: "/app/cases/CASE-1001/simulation-3d", icon: Box, badge: "New", feature: "simulation_3d" },
  { titleKey: "nav_treatment_assistant", href: "/app/cases/CASE-1001/treatment-assistant", icon: Sparkles, badge: "AI", feature: "ai_features" },
  { titleKey: "nav_case_workspace", href: "/app/cases/CASE-1001", icon: FolderOpen },
];

const researchNav: NavItem[] = [
  { titleKey: "nav_datasets", href: "/research/datasets", icon: Database, feature: "research_validation" },
  { titleKey: "nav_training", href: "/research/training", icon: FlaskConical, feature: "research_validation" },
  { titleKey: "nav_models", href: "/research/models", icon: Activity, feature: "research_validation" },
  { titleKey: "nav_experiments", href: "/research/experiments", icon: BarChart3, feature: "research_validation" },
];

const validationNav: NavItem[] = [
  { titleKey: "nav_datasets", href: "/validation/datasets", icon: Database, feature: "research_validation" },
  { titleKey: "nav_evaluations", href: "/validation/evaluations", icon: Target, feature: "research_validation" },
  { titleKey: "nav_failures", href: "/validation/failures", icon: AlertTriangle, feature: "research_validation" },
];

const regulatoryNav: NavItem[] = [
  { titleKey: "nav_evidence", href: "/regulatory/evidence", icon: FileCheck },
  { titleKey: "nav_claims", href: "/regulatory/claims", icon: ClipboardCheck },
  { titleKey: "nav_risk_management", href: "/regulatory/risk", icon: Shield },
  { titleKey: "nav_change_control", href: "/regulatory/change-control", icon: GitBranch },
  { titleKey: "nav_post_market", href: "/regulatory/post-market", icon: Eye },
];

const adminNav: NavItem[] = [
  { titleKey: "nav_overview", href: "/admin", icon: Shield },
  { titleKey: "nav_users", href: "/admin/users", icon: UserCog },
  { titleKey: "nav_clinic_settings", href: "/admin/clinic", icon: Settings },
  { titleKey: "nav_ai_providers", href: "/admin/providers", icon: Server, feature: "ai_features" },
  { titleKey: "nav_ai_mapping", href: "/admin/ai-mapping", icon: Map, feature: "ai_features" },
  { titleKey: "nav_analytics", href: "/admin/analytics", icon: BarChart3 },
  { titleKey: "nav_edge_nodes", href: "/admin/edge-nodes", icon: Cpu },
  { titleKey: "nav_simulation", href: "/admin/simulation-settings", icon: Box, feature: "simulation_3d" },
  { titleKey: "nav_treatment_ai", href: "/admin/treatment-assistant", icon: Sparkles, feature: "ai_features" },
  { titleKey: "nav_system", href: "/admin/system", icon: Settings },
];

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { isSuperAdmin } = useSuperAdmin();
  const { features } = useFeatureGate();
  const { t, isRTL } = useLanguage();

  const isActive = (href: string) => location.pathname === href || (href.includes("/cases/") && location.pathname.startsWith(href.split("/cases/")[0] + "/cases/") && href.split("/").pop() === location.pathname.split("/").pop());

  const renderSection = (titleKey: string, items: NavItem[]) => (
    <div className="mb-6">
      {!collapsed && (
        <h3 className={cn("px-4 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground", isRTL && "text-right")}>
          {t(titleKey)}
        </h3>
      )}
      <nav className="space-y-1 px-2">
        {items.map((item) => {
          const locked = item.feature ? !features[item.feature] : false;
          const active = !locked && isActive(item.href);
          const title = t(item.titleKey);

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
              {!collapsed && <span className={cn(locked && "opacity-50")}>{title}</span>}
              {!collapsed && locked && (
                <Lock className={cn("h-3 w-3 text-muted-foreground/60", isRTL ? "mr-auto" : "ml-auto")} />
              )}
              {!collapsed && !locked && item.badge && (
                <span className={cn("rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary", isRTL ? "mr-auto" : "ml-auto")}>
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
                <TooltipContent side={isRTL ? "left" : "right"}>
                  <p className="text-xs">{title} — {t("upgrade_to_unlock")}</p>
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
        "flex h-screen flex-col border-sidebar-border bg-sidebar transition-all duration-300",
        isRTL ? "border-l" : "border-r",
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
              <span className={cn("text-xs font-medium text-muted-foreground", isRTL ? "mr-1" : "ml-1")}>Dental AI</span>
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
        {renderSection("clinical", doctorNav)}
        {renderSection("research", researchNav)}
        {renderSection("validation", validationNav)}
        {renderSection("regulatory", regulatoryNav)}
        {renderSection("administration", adminNav)}
        {isSuperAdmin && renderSection("platform", [
          { titleKey: "nav_super_admin", href: "/super-admin", icon: Crown, badge: "SA" },
        ])}
      </div>

      {/* Collapse toggle */}
      <div className="border-t border-sidebar-border p-2">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex w-full items-center justify-center rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
        >
          {collapsed
            ? (isRTL ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />)
            : (isRTL ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />)
          }
        </button>
      </div>
    </aside>
  );
}
