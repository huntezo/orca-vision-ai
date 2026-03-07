import { useState } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle, XCircle, Edit2, Check, X, Stethoscope } from "lucide-react";
import type { DiagnosticFinding } from "@/lib/ceph-engine";

interface DiagnosisPanelProps {
  findings: DiagnosticFinding[];
  onApprove?: () => void;
}

const severityConfig = {
  normal: { icon: CheckCircle, bg: "bg-success/10", text: "text-success", border: "border-success/20" },
  mild: { icon: AlertTriangle, bg: "bg-warning/10", text: "text-warning", border: "border-warning/20" },
  moderate: { icon: AlertTriangle, bg: "bg-warning/10", text: "text-warning", border: "border-warning/20" },
  severe: { icon: XCircle, bg: "bg-destructive/10", text: "text-destructive", border: "border-destructive/20" },
};

export function DiagnosisPanel({ findings, onApprove }: DiagnosisPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [approved, setApproved] = useState(false);

  const categories = ["skeletal", "dental", "soft_tissue", "functional"] as const;
  const categoryLabels: Record<string, string> = {
    skeletal: "Skeletal Findings",
    dental: "Dental Findings",
    soft_tissue: "Soft Tissue Findings",
    functional: "Functional Observations",
  };

  const problemList = findings.filter(f => f.severity !== "normal");

  return (
    <div className="space-y-6">
      {/* Problem List */}
      {problemList.length > 0 && (
        <div className="stat-card border-warning/20">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <h3 className="text-sm font-semibold text-foreground">Problem List</h3>
            <span className="rounded-full bg-warning/10 px-2 py-0.5 text-[10px] font-medium text-warning">{problemList.length} issues</span>
          </div>
          <div className="space-y-2">
            {problemList.map((f, i) => {
              const config = severityConfig[f.severity];
              return (
                <div key={f.id} className={cn("flex items-center gap-3 rounded-lg border px-3 py-2", config.border, config.bg)}>
                  <span className={cn("text-xs font-bold", config.text)}>{i + 1}</span>
                  <span className="text-sm font-medium text-foreground flex-1">{f.finding}</span>
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium capitalize", config.bg, config.text)}>{f.severity}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Categorized Findings */}
      {categories.map(cat => {
        const catFindings = findings.filter(f => f.category === cat);
        if (catFindings.length === 0) return null;
        return (
          <div key={cat} className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3">{categoryLabels[cat]}</h3>
            <div className="space-y-2">
              {catFindings.map(f => {
                const config = severityConfig[f.severity];
                const Icon = config.icon;
                return (
                  <div key={f.id} className={cn("rounded-lg border px-4 py-3", config.border)}>
                    <div className="flex items-start gap-3">
                      <Icon className={cn("h-4 w-4 shrink-0 mt-0.5", config.text)} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">{f.finding}</span>
                          <button onClick={() => setEditingId(editingId === f.id ? null : f.id)} className="rounded p-1 text-muted-foreground hover:bg-secondary transition-colors">
                            <Edit2 className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{f.details}</p>
                        {f.relatedMeasurements.length > 0 && (
                          <div className="flex gap-1 mt-1.5">
                            {f.relatedMeasurements.map(m => (
                              <span key={m} className="rounded bg-secondary px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground uppercase">{m}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Doctor Approval */}
      <div className="stat-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Doctor Approval</h3>
          </div>
          {approved ? (
            <span className="flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
              <CheckCircle className="h-3 w-3" /> Approved
            </span>
          ) : (
            <button onClick={() => { setApproved(true); onApprove?.(); }} className="rounded-lg medical-gradient px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
              Approve Diagnosis
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
