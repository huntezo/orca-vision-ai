import { cn } from "@/lib/utils";
import {
  Crosshair, BarChart3, Users, Smile, Circle, Stethoscope,
  ClipboardList, Layers, Eye, FolderOpen, Clock, Calculator
} from "lucide-react";

export type ClinicalTab =
  | "case" | "digitization" | "analysis" | "pa" | "soft-tissue"
  | "occlusogram" | "moyers" | "assessment" | "treatment" | "superimposition"
  | "viewer" | "timelapse";

interface CaseWorkspaceTabsProps {
  activeTab: ClinicalTab;
  onTabChange: (tab: ClinicalTab) => void;
}

const tabs: { id: ClinicalTab; label: string; icon: typeof Crosshair }[] = [
  { id: "case", label: "Case", icon: FolderOpen },
  { id: "digitization", label: "Digitization", icon: Crosshair },
  { id: "analysis", label: "Analysis", icon: BarChart3 },
  { id: "pa", label: "PA", icon: Users },
  { id: "soft-tissue", label: "Soft-Tissue", icon: Smile },
  { id: "occlusogram", label: "Occlusogram", icon: Circle },
  { id: "moyers", label: "Moyers", icon: Calculator },
  { id: "assessment", label: "Assessment", icon: Stethoscope },
  { id: "treatment", label: "Treatment", icon: ClipboardList },
  { id: "superimposition", label: "Superimposition", icon: Layers },
  { id: "viewer", label: "Viewer", icon: Eye },
  { id: "timelapse", label: "Timelapse", icon: Clock },
];

export function CaseWorkspaceTabs({ activeTab, onTabChange }: CaseWorkspaceTabsProps) {
  return (
    <div className="flex items-center border-b border-border bg-card overflow-x-auto">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "flex items-center gap-1.5 px-4 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition-colors",
            activeTab === tab.id
              ? "border-primary text-primary bg-primary/5"
              : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          )}
        >
          <tab.icon className="h-3.5 w-3.5" />
          {tab.label}
        </button>
      ))}
    </div>
  );
}
