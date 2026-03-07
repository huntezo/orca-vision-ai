import { useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, Info, AlertTriangle, CheckCircle, XCircle, Download } from "lucide-react";
import type { CephMeasurement } from "@/lib/ceph-engine";

interface CephResultsTableProps {
  measurements: CephMeasurement[];
}

const severityStyles = {
  normal: { bg: "bg-success/10", text: "text-success", icon: CheckCircle },
  mild: { bg: "bg-warning/10", text: "text-warning", icon: AlertTriangle },
  moderate: { bg: "bg-warning/10", text: "text-warning", icon: AlertTriangle },
  severe: { bg: "bg-destructive/10", text: "text-destructive", icon: XCircle },
};

const categoryLabels = {
  skeletal: "Skeletal Analysis",
  dental: "Dental Analysis",
  soft_tissue: "Soft Tissue Analysis",
};

export function CephResultsTable({ measurements }: CephResultsTableProps) {
  const [expandedCategory, setExpandedCategory] = useState<string[]>(["skeletal", "dental", "soft_tissue"]);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const categories = ["skeletal", "dental", "soft_tissue"] as const;
  const toggleCategory = (cat: string) => setExpandedCategory(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]);

  const abnormalCount = measurements.filter(m => m.status !== "normal").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-foreground">Cephalometric Measurements</h3>
          <span className="text-xs text-muted-foreground">{measurements.length} measurements</span>
          {abnormalCount > 0 && (
            <span className="rounded-full bg-warning/10 px-2.5 py-0.5 text-xs font-medium text-warning">
              {abnormalCount} abnormal
            </span>
          )}
        </div>
        <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
          <Download className="h-3 w-3" /> Export
        </button>
      </div>

      {categories.map((category) => {
        const catMeasurements = measurements.filter(m => m.category === category);
        const isOpen = expandedCategory.includes(category);
        const catAbnormal = catMeasurements.filter(m => m.status !== "normal").length;

        return (
          <div key={category} className="stat-card p-0 overflow-hidden">
            <button onClick={() => toggleCategory(category)} className="flex items-center justify-between w-full px-5 py-3 hover:bg-secondary/30 transition-colors">
              <div className="flex items-center gap-2">
                {isOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                <span className="text-sm font-semibold text-foreground">{categoryLabels[category]}</span>
                <span className="text-xs text-muted-foreground">({catMeasurements.length})</span>
              </div>
              {catAbnormal > 0 && <span className="rounded-full bg-warning/10 px-2 py-0.5 text-[10px] font-medium text-warning">{catAbnormal} abnormal</span>}
            </button>

            {isOpen && (
              <div className="border-t border-border">
                <table className="w-full">
                  <thead>
                    <tr className="bg-secondary/20">
                      <th className="px-5 py-2 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider w-[200px]">Measurement</th>
                      <th className="px-3 py-2 text-center text-[10px] font-semibold text-muted-foreground uppercase tracking-wider w-[80px]">Value</th>
                      <th className="px-3 py-2 text-center text-[10px] font-semibold text-muted-foreground uppercase tracking-wider w-[80px]">Normal</th>
                      <th className="px-3 py-2 text-center text-[10px] font-semibold text-muted-foreground uppercase tracking-wider w-[80px]">Deviation</th>
                      <th className="px-3 py-2 text-center text-[10px] font-semibold text-muted-foreground uppercase tracking-wider w-[80px]">Status</th>
                      <th className="px-5 py-2 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Interpretation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {catMeasurements.map((m) => {
                      const style = severityStyles[m.status];
                      const StatusIcon = style.icon;
                      const isExpanded = expandedRow === m.id;
                      return (
                        <>
                          <tr key={m.id} onClick={() => setExpandedRow(isExpanded ? null : m.id)} className={cn("border-b border-border last:border-0 cursor-pointer transition-colors", isExpanded ? "bg-secondary/30" : "hover:bg-secondary/10")}>
                            <td className="px-5 py-2.5 text-sm font-medium text-foreground">{m.name}</td>
                            <td className="px-3 py-2.5 text-center">
                              <span className="text-sm font-bold text-foreground">{m.value}<span className="text-[10px] font-normal text-muted-foreground ml-0.5">{m.unit}</span></span>
                            </td>
                            <td className="px-3 py-2.5 text-center text-xs text-muted-foreground">{m.normalRange}</td>
                            <td className="px-3 py-2.5 text-center">
                              <span className={cn("text-xs font-medium", m.deviation > 0 ? "text-warning" : m.deviation < 0 ? "text-primary" : "text-success")}>
                                {m.deviation > 0 ? "+" : ""}{m.deviation}{m.unit}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium", style.bg, style.text)}>
                                <StatusIcon className="h-2.5 w-2.5" /> {m.status}
                              </span>
                            </td>
                            <td className="px-5 py-2.5 text-xs text-muted-foreground">{m.interpretation}</td>
                          </tr>
                          {isExpanded && (
                            <tr key={`${m.id}-detail`} className="bg-secondary/20">
                              <td colSpan={6} className="px-5 py-3">
                                <div className="flex items-start gap-2">
                                  <Info className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                                  <div>
                                    <p className="text-xs font-medium text-foreground">Clinical Meaning</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">{m.clinicalMeaning}</p>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
