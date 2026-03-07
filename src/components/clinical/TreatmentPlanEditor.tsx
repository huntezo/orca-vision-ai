import { useState } from "react";
import { Save, RotateCcw, Download, Brain, ClipboardList, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TreatmentSuggestion, DiagnosticFinding } from "@/lib/ceph-engine";

interface TreatmentPlanEditorProps {
  suggestions: TreatmentSuggestion[];
  findings: DiagnosticFinding[];
}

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

export function TreatmentPlanEditor({ suggestions, findings }: TreatmentPlanEditorProps) {
  const [planText, setPlanText] = useState("");
  const [saved, setSaved] = useState(false);
  const problemList = findings.filter(f => f.severity !== "normal");

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* AI Treatment Suggestions */}
      <div className="stat-card">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">AI Treatment Suggestions</h3>
        </div>
        <div className="space-y-3">
          {suggestions.map(s => (
            <div key={s.id} className={cn("rounded-lg border p-4", priorityStyles[s.priority])}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase", priorityBadge[s.priority])}>{s.priority}</span>
                  </div>
                  <p className="text-sm font-medium text-foreground">{s.suggestion}</p>
                  <p className="text-xs text-muted-foreground mt-1">{s.rationale}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Problem List Reference */}
      {problemList.length > 0 && (
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-3">
            <ClipboardList className="h-4 w-4 text-warning" />
            <h3 className="text-sm font-semibold text-foreground">Problem List Reference</h3>
          </div>
          <div className="space-y-1">
            {problemList.map((f, i) => (
              <div key={f.id} className="flex items-center gap-2 rounded px-3 py-1.5 text-sm">
                <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}.</span>
                <span className="text-foreground">{f.finding}</span>
                <ChevronRight className="h-3 w-3 text-muted-foreground ml-auto" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Treatment Plan Editor */}
      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-3">Treatment Plan</h3>
        <textarea
          value={planText}
          onChange={(e) => setPlanText(e.target.value)}
          rows={12}
          placeholder="Write your comprehensive treatment plan here...

1. OBJECTIVES
   - Primary treatment objectives
   - Secondary goals

2. TREATMENT MECHANICS
   - Appliance selection
   - Sequence and phasing

3. RETENTION
   - Retention protocol
   - Follow-up schedule

4. ALTERNATIVE OPTIONS
   - Other treatment considerations"
          className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm leading-relaxed placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-y font-mono"
        />
        <div className="flex items-center gap-3 mt-4">
          <button onClick={handleSave} className={cn("flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all", saved ? "bg-success text-success-foreground" : "medical-gradient text-primary-foreground hover:opacity-90")}>
            <Save className="h-4 w-4" /> {saved ? "Saved!" : "Save Plan"}
          </button>
          <button onClick={() => setPlanText("")} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
          <button className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors ml-auto">
            <Download className="h-4 w-4" /> Export Summary
          </button>
        </div>
      </div>
    </div>
  );
}
