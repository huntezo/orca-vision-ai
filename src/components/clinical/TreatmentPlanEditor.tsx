import { useState, useMemo } from "react";
import { Save, RotateCcw, Download, Brain, ClipboardList, ChevronRight, Check, X, Edit2, ChevronDown, ChevronUp, Sparkles, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TreatmentSuggestion, DiagnosticFinding } from "@/lib/ceph-engine";

interface TreatmentPlanEditorProps {
  suggestions: TreatmentSuggestion[];
  findings: DiagnosticFinding[];
}

type SuggestionStatus = "pending" | "accepted" | "rejected" | "modified";

const priorityStyles = {
  high: "border-destructive/30 bg-destructive/5",
  medium: "border-warning/30 bg-warning/5",
  low: "border-border bg-secondary/30",
};

const priorityBadge = {
  high: "bg-destructive/10 text-destructive",
  medium: "bg-warning/10 text-warning",
  low: "bg-muted text-muted-foreground",
};

const statusBadge: Record<SuggestionStatus, string> = {
  pending: "bg-muted text-muted-foreground",
  accepted: "bg-success/10 text-success",
  rejected: "bg-destructive/10 text-destructive",
  modified: "bg-primary/10 text-primary",
};

const PLAN_TEMPLATE = `1. OBJECTIVES
   - Primary treatment objectives
   - Secondary goals

2. TREATMENT MECHANICS
   - Appliance selection
   - Sequence and phasing
   - Anchorage planning

3. BIOMECHANICS
   - Force system
   - Movement sequence
   - Finishing and detailing

4. RETENTION
   - Retention protocol
   - Follow-up schedule

5. ALTERNATIVE OPTIONS
   - Other treatment considerations
   - Risk-benefit analysis`;

export function TreatmentPlanEditor({ suggestions, findings }: TreatmentPlanEditorProps) {
  const [planText, setPlanText] = useState("");
  const [saved, setSaved] = useState(false);
  const [suggestionStatuses, setSuggestionStatuses] = useState<Record<string, SuggestionStatus>>({});
  const [modifiedTexts, setModifiedTexts] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [expandedSuggestion, setExpandedSuggestion] = useState<string | null>(null);
  const [doctorNotes, setDoctorNotes] = useState<Record<string, string>>({});
  const [showLinkedFindings, setShowLinkedFindings] = useState(false);

  const problemList = useMemo(() => findings.filter(f => f.severity !== "normal"), [findings]);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const setStatus = (id: string, status: SuggestionStatus) => {
    setSuggestionStatuses(prev => ({ ...prev, [id]: status }));
  };

  const startModify = (s: TreatmentSuggestion) => {
    setEditingId(s.id);
    setEditText(modifiedTexts[s.id] || s.suggestion);
  };

  const saveModify = (id: string) => {
    setModifiedTexts(prev => ({ ...prev, [id]: editText }));
    setSuggestionStatuses(prev => ({ ...prev, [id]: "modified" }));
    setEditingId(null);
  };

  const insertAcceptedIntoPlan = () => {
    const accepted = suggestions
      .filter(s => {
        const st = suggestionStatuses[s.id];
        return st === "accepted" || st === "modified";
      })
      .map(s => {
        const text = modifiedTexts[s.id] || s.suggestion;
        return `• ${text}`;
      });

    if (accepted.length === 0) return;

    const block = `\n\nACCEPTED AI RECOMMENDATIONS:\n${accepted.join("\n")}\n`;
    setPlanText(prev => prev + block);
  };

  const stats = useMemo(() => ({
    accepted: suggestions.filter(s => suggestionStatuses[s.id] === "accepted").length,
    rejected: suggestions.filter(s => suggestionStatuses[s.id] === "rejected").length,
    modified: suggestions.filter(s => suggestionStatuses[s.id] === "modified").length,
    pending: suggestions.filter(s => !suggestionStatuses[s.id] || suggestionStatuses[s.id] === "pending").length,
  }), [suggestions, suggestionStatuses]);

  return (
    <div className="space-y-6">
      {/* AI Treatment Suggestions */}
      <div className="stat-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">AI Treatment Suggestions</h3>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">{suggestions.length} suggestions</span>
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            {stats.accepted > 0 && <span className="rounded-full bg-success/10 px-2 py-0.5 font-medium text-success">{stats.accepted} accepted</span>}
            {stats.modified > 0 && <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">{stats.modified} modified</span>}
            {stats.rejected > 0 && <span className="rounded-full bg-destructive/10 px-2 py-0.5 font-medium text-destructive">{stats.rejected} rejected</span>}
          </div>
        </div>

        <div className="space-y-3">
          {suggestions.map(s => {
            const status = suggestionStatuses[s.id] || "pending";
            const isExpanded = expandedSuggestion === s.id;
            const isEditing = editingId === s.id;
            const displayText = modifiedTexts[s.id] || s.suggestion;
            const linkedFindings = findings.filter(f => s.relatedFindings.includes(f.id));

            return (
              <div key={s.id} className={cn("rounded-lg border p-4 transition-all", priorityStyles[s.priority], status === "rejected" && "opacity-50")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase", priorityBadge[s.priority])}>{s.priority}</span>
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium capitalize", statusBadge[status])}>{status}</span>
                    </div>

                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          value={editText}
                          onChange={e => setEditText(e.target.value)}
                          rows={3}
                          className="w-full rounded border border-input bg-background px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring resize-y"
                        />
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => saveModify(s.id)} className="flex items-center gap-1 rounded bg-primary px-2.5 py-1 text-[10px] font-medium text-primary-foreground hover:bg-primary/90">
                            <Check className="h-3 w-3" /> Save
                          </button>
                          <button onClick={() => setEditingId(null)} className="flex items-center gap-1 rounded border border-border px-2.5 py-1 text-[10px] font-medium text-foreground hover:bg-secondary">
                            <X className="h-3 w-3" /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-foreground">{displayText}</p>
                        <button
                          onClick={() => setExpandedSuggestion(isExpanded ? null : s.id)}
                          className="flex items-center gap-1 text-xs text-muted-foreground mt-1.5 hover:text-foreground transition-colors"
                        >
                          {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                          {isExpanded ? "Hide details" : "Show rationale"}
                        </button>
                      </>
                    )}

                    {isExpanded && !isEditing && (
                      <div className="mt-2 space-y-2 border-t border-border/30 pt-2">
                        <p className="text-xs text-muted-foreground">{s.rationale}</p>

                        {/* Linked findings */}
                        {linkedFindings.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-semibold text-muted-foreground uppercase">Linked Findings:</span>
                            {linkedFindings.map(f => (
                              <div key={f.id} className="flex items-center gap-2 rounded bg-secondary/50 px-2 py-1">
                                <span className="text-xs text-foreground">{f.finding}</span>
                                <span className="rounded-full bg-muted px-1.5 py-0.5 text-[9px] text-muted-foreground capitalize">{f.severity}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Doctor note per suggestion */}
                        <textarea
                          value={doctorNotes[s.id] || ""}
                          onChange={e => setDoctorNotes(prev => ({ ...prev, [s.id]: e.target.value }))}
                          placeholder="Add doctor note for this suggestion..."
                          rows={2}
                          className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                        />
                      </div>
                    )}
                  </div>

                  {/* Action buttons */}
                  {!isEditing && (
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        onClick={() => setStatus(s.id, status === "accepted" ? "pending" : "accepted")}
                        className={cn("rounded p-1.5 transition-colors", status === "accepted" ? "bg-success/10 text-success" : "text-muted-foreground hover:bg-success/10 hover:text-success")}
                        title="Accept"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => startModify(s)}
                        className="rounded p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                        title="Modify"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setStatus(s.id, status === "rejected" ? "pending" : "rejected")}
                        className={cn("rounded p-1.5 transition-colors", status === "rejected" ? "bg-destructive/10 text-destructive" : "text-muted-foreground hover:bg-destructive/10 hover:text-destructive")}
                        title="Reject"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Insert accepted into plan */}
        {(stats.accepted > 0 || stats.modified > 0) && (
          <button
            onClick={insertAcceptedIntoPlan}
            className="mt-4 flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2 text-xs font-medium text-primary hover:bg-primary/10 transition-colors w-full justify-center"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Insert {stats.accepted + stats.modified} accepted suggestion{stats.accepted + stats.modified > 1 ? "s" : ""} into treatment plan
          </button>
        )}
      </div>

      {/* Problem List Reference */}
      {problemList.length > 0 && (
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-warning" />
              <h3 className="text-sm font-semibold text-foreground">Problem List Reference</h3>
              <span className="rounded-full bg-warning/10 px-2 py-0.5 text-[10px] font-medium text-warning">{problemList.length} problems</span>
            </div>
            <button
              onClick={() => setShowLinkedFindings(!showLinkedFindings)}
              className="text-[10px] font-medium text-primary hover:underline"
            >
              {showLinkedFindings ? "Collapse" : "Expand all"}
            </button>
          </div>
          <div className="space-y-1">
            {problemList.map((f, i) => (
              <div key={f.id}>
                <div className="flex items-center gap-2 rounded px-3 py-1.5 text-sm hover:bg-secondary/30 transition-colors">
                  <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}.</span>
                  <span className="text-foreground flex-1">{f.finding}</span>
                  <span className={cn("rounded-full px-1.5 py-0.5 text-[9px] font-medium capitalize",
                    f.severity === "severe" ? "bg-destructive/10 text-destructive" :
                    f.severity === "moderate" ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground"
                  )}>{f.severity}</span>
                  <ChevronRight className="h-3 w-3 text-muted-foreground" />
                </div>
                {showLinkedFindings && (
                  <div className="ml-8 mb-1 text-xs text-muted-foreground">{f.details}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Treatment Plan Editor */}
      <div className="stat-card">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Treatment Plan</h3>
          </div>
          {!planText && (
            <button
              onClick={() => setPlanText(PLAN_TEMPLATE)}
              className="text-[10px] font-medium text-primary hover:underline"
            >
              Insert template
            </button>
          )}
        </div>
        <textarea
          value={planText}
          onChange={(e) => setPlanText(e.target.value)}
          rows={14}
          placeholder="Write your comprehensive treatment plan here...

Click 'Insert template' above for a structured starting point, or accept AI suggestions and insert them automatically."
          className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm leading-relaxed placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-y font-mono"
        />
        <div className="flex items-center gap-3 mt-4">
          <button onClick={handleSave} className={cn("flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all", saved ? "bg-success text-success-foreground" : "medical-gradient text-primary-foreground hover:opacity-90")}>
            <Save className="h-4 w-4" /> {saved ? "Saved!" : "Save Plan"}
          </button>
          <button onClick={() => setPlanText("")} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
          <button onClick={() => {
            const content = planText || "No treatment plan written yet.";
            const blob = new Blob([content], { type: "text/plain" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `Treatment_Plan_Summary_${new Date().toISOString().slice(0, 10)}.txt`;
            a.click();
            URL.revokeObjectURL(url);
          }} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors ml-auto">
            <Download className="h-4 w-4" /> Export Summary
          </button>
        </div>
      </div>
    </div>
  );
}
