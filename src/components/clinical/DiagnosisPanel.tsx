import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle, XCircle, Edit2, Check, X, Stethoscope, ChevronDown, ChevronUp, Filter, Search } from "lucide-react";
import type { DiagnosticFinding } from "@/lib/ceph-engine";

interface DiagnosisPanelProps {
  findings: DiagnosticFinding[];
  onApprove?: () => void;
  onFindingEdit?: (id: string, updated: Partial<DiagnosticFinding>) => void;
}

const severityConfig = {
  normal: { icon: CheckCircle, bg: "bg-success/10", text: "text-success", border: "border-success/20", label: "Normal" },
  mild: { icon: AlertTriangle, bg: "bg-warning/10", text: "text-warning", border: "border-warning/20", label: "Mild" },
  moderate: { icon: AlertTriangle, bg: "bg-warning/10", text: "text-warning", border: "border-warning/20", label: "Moderate" },
  severe: { icon: XCircle, bg: "bg-destructive/10", text: "text-destructive", border: "border-destructive/20", label: "Severe" },
};

const categoryLabels: Record<string, string> = {
  skeletal: "Skeletal Findings",
  dental: "Dental Findings",
  soft_tissue: "Soft Tissue Findings",
  functional: "Functional Observations",
};

const severityOrder = { severe: 0, moderate: 1, mild: 2, normal: 3 };

export function DiagnosisPanel({ findings, onApprove, onFindingEdit }: DiagnosisPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editSeverity, setEditSeverity] = useState<DiagnosticFinding["severity"]>("normal");
  const [approved, setApproved] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [localOverrides, setLocalOverrides] = useState<Record<string, Partial<DiagnosticFinding>>>({});
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [doctorNotes, setDoctorNotes] = useState<Record<string, string>>({});
  const [expandedProblem, setExpandedProblem] = useState<string | null>(null);

  const categories = ["skeletal", "dental", "soft_tissue", "functional"] as const;

  // Merge AI findings with doctor overrides
  const effectiveFindings = useMemo(() =>
    findings.map(f => ({ ...f, ...localOverrides[f.id] })).filter(f => !dismissedIds.has(f.id)),
    [findings, localOverrides, dismissedIds]
  );

  const problemList = useMemo(() =>
    effectiveFindings
      .filter(f => f.severity !== "normal")
      .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]),
    [effectiveFindings]
  );

  const filteredFindings = useMemo(() => {
    let result = effectiveFindings;
    if (filterCategory !== "all") result = result.filter(f => f.category === filterCategory);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(f => f.finding.toLowerCase().includes(q) || f.details.toLowerCase().includes(q));
    }
    return result;
  }, [effectiveFindings, filterCategory, searchQuery]);

  const startEdit = (f: DiagnosticFinding) => {
    setEditingId(f.id);
    setEditText(f.finding);
    setEditSeverity(f.severity);
  };

  const saveEdit = (id: string) => {
    const override = { finding: editText, severity: editSeverity };
    setLocalOverrides(prev => ({ ...prev, [id]: override }));
    onFindingEdit?.(id, override);
    setEditingId(null);
  };

  const dismissFinding = (id: string) => {
    setDismissedIds(prev => new Set(prev).add(id));
  };

  const restoreFinding = (id: string) => {
    setDismissedIds(prev => { const s = new Set(prev); s.delete(id); return s; });
  };

  const severityStats = useMemo(() => ({
    severe: problemList.filter(f => f.severity === "severe").length,
    moderate: problemList.filter(f => f.severity === "moderate").length,
    mild: problemList.filter(f => f.severity === "mild").length,
  }), [problemList]);

  const editCount = Object.keys(localOverrides).length + dismissedIds.size;

  return (
    <div className="space-y-6">
      {/* Summary Bar */}
      <div className="stat-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">AI Diagnostic Assessment</h3>
            </div>
            <div className="flex items-center gap-2">
              {severityStats.severe > 0 && (
                <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-bold text-destructive">{severityStats.severe} severe</span>
              )}
              {severityStats.moderate > 0 && (
                <span className="rounded-full bg-warning/10 px-2 py-0.5 text-[10px] font-bold text-warning">{severityStats.moderate} moderate</span>
              )}
              {severityStats.mild > 0 && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">{severityStats.mild} mild</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {editCount > 0 && (
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-medium text-primary">{editCount} doctor edits</span>
            )}
            <span className="text-xs text-muted-foreground">{effectiveFindings.length} findings</span>
          </div>
        </div>
      </div>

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
              const isExpanded = expandedProblem === f.id;
              return (
                <div key={f.id} className={cn("rounded-lg border transition-colors", config.border, config.bg)}>
                  <button
                    onClick={() => setExpandedProblem(isExpanded ? null : f.id)}
                    className="flex items-center gap-3 w-full px-3 py-2 text-left"
                  >
                    <span className={cn("text-xs font-bold min-w-[1.25rem]", config.text)}>{i + 1}</span>
                    <span className="text-sm font-medium text-foreground flex-1">{f.finding}</span>
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium capitalize shrink-0", config.bg, config.text)}>{f.severity}</span>
                    {isExpanded ? <ChevronUp className="h-3 w-3 text-muted-foreground shrink-0" /> : <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />}
                  </button>
                  {isExpanded && (
                    <div className="px-3 pb-3 pt-1 border-t border-border/30 space-y-2">
                      <p className="text-xs text-muted-foreground">{f.details}</p>
                      {f.relatedMeasurements.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {f.relatedMeasurements.map(m => (
                            <span key={m} className="rounded bg-secondary px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground uppercase">{m}</span>
                          ))}
                        </div>
                      )}
                      {/* Doctor note */}
                      <div className="pt-1">
                        <textarea
                          value={doctorNotes[f.id] || ""}
                          onChange={e => setDoctorNotes(prev => ({ ...prev, [f.id]: e.target.value }))}
                          placeholder="Add clinical note..."
                          rows={2}
                          className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search findings..."
            className="w-full rounded-lg border border-input bg-background pl-8 pr-3 py-1.5 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-0.5">
          <button onClick={() => setFilterCategory("all")} className={cn("rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors", filterCategory === "all" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>All</button>
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilterCategory(cat)} className={cn("rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors capitalize", filterCategory === cat ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              {cat.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Categorized Findings with Editing */}
      {categories.map(cat => {
        const catFindings = filteredFindings.filter(f => f.category === cat);
        if (catFindings.length === 0) return null;
        return (
          <div key={cat} className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3">{categoryLabels[cat]}</h3>
            <div className="space-y-2">
              {catFindings.map(f => {
                const config = severityConfig[f.severity];
                const Icon = config.icon;
                const isEditing = editingId === f.id;
                const isOverridden = !!localOverrides[f.id];

                return (
                  <div key={f.id} className={cn("rounded-lg border px-4 py-3 transition-all", config.border, isOverridden && "ring-1 ring-primary/20")}>
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          value={editText}
                          onChange={e => setEditText(e.target.value)}
                          className="w-full rounded border border-input bg-background px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-muted-foreground font-medium">Severity:</span>
                          {(["normal", "mild", "moderate", "severe"] as const).map(sev => (
                            <button
                              key={sev}
                              onClick={() => setEditSeverity(sev)}
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[10px] font-medium capitalize transition-colors",
                                editSeverity === sev
                                  ? cn(severityConfig[sev].bg, severityConfig[sev].text, "ring-1 ring-current")
                                  : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                              )}
                            >
                              {sev}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => saveEdit(f.id)} className="flex items-center gap-1 rounded bg-primary px-2.5 py-1 text-[10px] font-medium text-primary-foreground hover:bg-primary/90">
                            <Check className="h-3 w-3" /> Save
                          </button>
                          <button onClick={() => setEditingId(null)} className="flex items-center gap-1 rounded border border-border px-2.5 py-1 text-[10px] font-medium text-foreground hover:bg-secondary">
                            <X className="h-3 w-3" /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3">
                        <Icon className={cn("h-4 w-4 shrink-0 mt-0.5", config.text)} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-sm font-medium text-foreground truncate">{f.finding}</span>
                              {isOverridden && (
                                <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-medium text-primary shrink-0">edited</span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button onClick={() => startEdit(f)} className="rounded p-1 text-muted-foreground hover:bg-secondary transition-colors" title="Edit finding">
                                <Edit2 className="h-3 w-3" />
                              </button>
                              <button onClick={() => dismissFinding(f.id)} className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors" title="Dismiss">
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{f.details}</p>
                          {f.relatedMeasurements.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {f.relatedMeasurements.map(m => (
                                <span key={m} className="rounded bg-secondary px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground uppercase">{m}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Dismissed Findings */}
      {dismissedIds.size > 0 && (
        <div className="stat-card border-dashed">
          <h4 className="text-xs font-semibold text-muted-foreground mb-2">Dismissed Findings ({dismissedIds.size})</h4>
          <div className="space-y-1">
            {findings.filter(f => dismissedIds.has(f.id)).map(f => (
              <div key={f.id} className="flex items-center justify-between rounded px-3 py-1.5 bg-secondary/30">
                <span className="text-xs text-muted-foreground line-through">{f.finding}</span>
                <button onClick={() => restoreFinding(f.id)} className="text-[10px] font-medium text-primary hover:underline">Restore</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Doctor Approval */}
      <div className="stat-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Doctor Approval</h3>
          </div>
          <div className="flex items-center gap-3">
            {editCount > 0 && (
              <span className="text-xs text-muted-foreground">{editCount} modification{editCount > 1 ? "s" : ""} applied</span>
            )}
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
    </div>
  );
}
