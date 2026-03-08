import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  Crosshair, BarChart3, Users, Smile, Circle, Stethoscope,
  ClipboardList, Layers, Eye, FolderOpen, Clock, Calculator,
  Table2, GitCompare, Crop, Image, ArrowRightLeft, ChevronDown
} from "lucide-react";

export type ClinicalTab =
  | "case" | "gallery" | "digitization" | "analysis" | "landmarks" | "comparison"
  | "pa" | "soft-tissue" | "occlusogram" | "moyers"
  | "assessment" | "treatment" | "movement"
  | "superimposition" | "profile-comparison"
  | "viewer" | "crop" | "timelapse";

interface CaseWorkspaceTabsProps {
  activeTab: ClinicalTab;
  onTabChange: (tab: ClinicalTab) => void;
}

const tabs: { id: ClinicalTab; label: string; icon: typeof Crosshair; group: string }[] = [
  { id: "case", label: "Case", icon: FolderOpen, group: "Case" },
  { id: "gallery", label: "Gallery", icon: Image, group: "Case" },
  { id: "digitization", label: "Digitization", icon: Crosshair, group: "Analysis" },
  { id: "analysis", label: "Analysis", icon: BarChart3, group: "Analysis" },
  { id: "landmarks", label: "Landmarks", icon: Table2, group: "Analysis" },
  { id: "comparison", label: "Compare", icon: GitCompare, group: "Analysis" },
  { id: "pa", label: "PA", icon: Users, group: "Analysis" },
  { id: "soft-tissue", label: "Soft-Tissue", icon: Smile, group: "Clinical" },
  { id: "occlusogram", label: "Occlusogram", icon: Circle, group: "Clinical" },
  { id: "moyers", label: "Moyers", icon: Calculator, group: "Clinical" },
  { id: "assessment", label: "Assessment", icon: Stethoscope, group: "Clinical" },
  { id: "treatment", label: "Treatment", icon: ClipboardList, group: "Treatment" },
  { id: "movement", label: "Movement", icon: ArrowRightLeft, group: "Treatment" },
  { id: "superimposition", label: "Superimposition", icon: Layers, group: "Treatment" },
  { id: "profile-comparison", label: "Profile", icon: Users, group: "Treatment" },
  { id: "viewer", label: "Viewer", icon: Eye, group: "Tools" },
  { id: "crop", label: "Crop", icon: Crop, group: "Tools" },
  { id: "timelapse", label: "Timelapse", icon: Clock, group: "Tools" },
];

// Primary tabs always visible; overflow goes to dropdown
const PRIMARY_COUNT = 8;

export function CaseWorkspaceTabs({ activeTab, onTabChange }: CaseWorkspaceTabsProps) {
  const [showOverflow, setShowOverflow] = useState(false);
  const [overflowNeeded, setOverflowNeeded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const primaryTabs = tabs.slice(0, PRIMARY_COUNT);
  const overflowTabs = tabs.slice(PRIMARY_COUNT);
  const activeInOverflow = overflowTabs.some(t => t.id === activeTab);
  const activeOverflowTab = overflowTabs.find(t => t.id === activeTab);

  // Detect if container is overflowing
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const check = () => setOverflowNeeded(el.scrollWidth > el.clientWidth + 4);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    if (!showOverflow) return;
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowOverflow(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showOverflow]);

  const groups = [...new Set(overflowTabs.map(t => t.group))];

  return (
    <div className="relative flex items-center border-b border-border bg-card">
      {/* Scrollable primary tabs */}
      <div ref={containerRef} className="flex items-center overflow-x-auto flex-1 scrollbar-none">
        {primaryTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition-colors shrink-0",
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

      {/* Overflow dropdown trigger — always show since we have 18 tabs */}
      <div ref={dropdownRef} className="relative shrink-0 border-l border-border">
        <button
          onClick={() => setShowOverflow(v => !v)}
          className={cn(
            "flex items-center gap-1 px-3 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition-colors",
            activeInOverflow
              ? "border-primary text-primary bg-primary/5"
              : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          )}
        >
          {activeInOverflow && activeOverflowTab ? (
            <>
              <activeOverflowTab.icon className="h-3.5 w-3.5" />
              {activeOverflowTab.label}
            </>
          ) : (
            "More"
          )}
          <ChevronDown className={cn("h-3 w-3 transition-transform", showOverflow && "rotate-180")} />
        </button>

        {showOverflow && (
          <div className="absolute right-0 top-full z-50 mt-0.5 w-52 rounded-lg border border-border bg-card shadow-lg py-1 max-h-80 overflow-y-auto">
            {groups.map(group => {
              const groupTabs = overflowTabs.filter(t => t.group === group);
              return (
                <div key={group}>
                  <p className="px-3 pt-2 pb-1 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{group}</p>
                  {groupTabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => { onTabChange(tab.id); setShowOverflow(false); }}
                      className={cn(
                        "flex items-center gap-2 w-full px-3 py-2 text-xs font-medium transition-colors",
                        activeTab === tab.id
                          ? "text-primary bg-primary/5"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                      )}
                    >
                      <tab.icon className="h-3.5 w-3.5 shrink-0" />
                      {tab.label}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
