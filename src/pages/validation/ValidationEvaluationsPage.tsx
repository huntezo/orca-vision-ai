import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  BarChart3, TrendingUp, Target, AlertTriangle, CheckCircle, Clock,
  Play, Eye, ArrowUpRight, ArrowDownRight, Minus, Layers, X, Download, Plus, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Tables, Json } from "@/integrations/supabase/types";
import { useLanguage } from "@/contexts/LanguageContext";

type EvalRow = Tables<"evaluation_runs">;

const statusStyles: Record<string, { color: string; icon: typeof CheckCircle }> = {
  completed: { color: "text-success bg-success/10", icon: CheckCircle },
  running: { color: "text-primary bg-primary/10", icon: Play },
  pending: { color: "text-warning bg-warning/10", icon: Clock },
  failed: { color: "text-destructive bg-destructive/10", icon: AlertTriangle },
};

function MetricCard({ label, value, unit, good }: { label: string; value?: number; unit: string; good?: boolean }) {
  if (value === undefined) return null;
  return (
    <div className="rounded-lg border border-border p-3 bg-card">
      <p className="text-[10px] text-muted-foreground mb-1">{label}</p>
      <p className={cn("text-lg font-bold", good === true ? "text-success" : good === false ? "text-warning" : "text-foreground")}>{value}{unit}</p>
    </div>
  );
}

const landmarkErrors = [
  { name: "Sella", error: 0.8 }, { name: "Nasion", error: 1.1 }, { name: "Orbitale", error: 1.5 },
  { name: "Porion", error: 2.1 }, { name: "A-point", error: 0.9 }, { name: "B-point", error: 1.0 },
  { name: "Pogonion", error: 0.7 }, { name: "Menton", error: 0.6 }, { name: "ANS", error: 1.3 },
  { name: "PNS", error: 1.8 }, { name: "Gonion", error: 2.4 }, { name: "Articulare", error: 1.9 },
];

const confusionMatrix = [
  { actual: "Class I", predictions: [142, 8, 3] },
  { actual: "Class II", predictions: [5, 118, 7] },
  { actual: "Class III", predictions: [2, 4, 61] },
];
const classLabels = ["Class I", "Class II", "Class III"];

function getMetric(metrics: Json | null, key: string): number | undefined {
  if (!metrics || typeof metrics !== "object" || Array.isArray(metrics)) return undefined;
  const val = (metrics as Record<string, Json | undefined>)[key];
  return typeof val === "number" ? val : undefined;
}

export default function ValidationEvaluationsPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [runs, setRuns] = useState<EvalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRun, setSelectedRun] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [newModel, setNewModel] = useState("");
  const [newDataset, setNewDataset] = useState("");
  const [newProvider, setNewProvider] = useState("ORCA Cloud");

  useEffect(() => {
    if (!user) return;
    supabase.from("evaluation_runs").select("*").order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) { toast.error("Failed to load evaluations"); console.error(error); }
        else { setRuns(data || []); if (data && data.length > 0) setSelectedRun(data[0].id); }
        setLoading(false);
      });
  }, [user]);

  const selected = runs.find(r => r.id === selectedRun);

  const handleNew = async () => {
    if (!newName.trim() || !newModel.trim() || !user) { toast.error("Please fill in name and model version"); return; }
    const { data, error } = await supabase.from("evaluation_runs").insert({
      name: newName.trim(),
      model_version: newModel.trim(),
      provider: newProvider,
      status: "pending",
      metrics: {},
      user_id: user.id,
      started_at: new Date().toISOString(),
    }).select().single();
    if (error) { toast.error("Failed to create evaluation"); console.error(error); return; }
    setRuns(prev => [...prev, data]);
    setShowNew(false); setNewName(""); setNewModel(""); setNewDataset("");
    toast.success(`Evaluation "${data.name}" queued`);
  };

  const handleExport = (run: EvalRow) => {
    const m = run.metrics as Record<string, any> | null;
    const content = `Evaluation: ${run.name}\nModel: ${run.model_version}\nProvider: ${run.provider || "N/A"}\nStatus: ${run.status}\n${m?.landmarkMPE ? `MPE: ${m.landmarkMPE}mm\n` : ""}${m?.diagnosisAccuracy ? `Accuracy: ${m.diagnosisAccuracy}%\n` : ""}${m?.f1Score ? `F1: ${m.f1Score}\n` : ""}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${run.name.replace(/\s+/g, "_")}_report.txt`; a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${run.name}`);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">AI Accuracy Evaluations</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Model performance benchmarks, comparisons, and metric analysis</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Play className="h-4 w-4" /> New Evaluation
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">Evaluation Runs</h3>
          {runs.length === 0 && <div className="stat-card text-center py-8"><p className="text-xs text-muted-foreground">No evaluations yet. Create one to get started.</p></div>}
          {runs.map(run => {
            const st = statusStyles[run.status] || statusStyles.pending;
            return (
              <button key={run.id} onClick={() => setSelectedRun(run.id)}
                className={cn("w-full text-left stat-card transition-all", selectedRun === run.id && "ring-2 ring-primary/30")}>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-semibold text-foreground truncate">{run.name}</h4>
                  <span className={cn("flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-medium", st.color)}>
                    <st.icon className="h-2.5 w-2.5" /> {run.status}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                  <span>{run.model_version}</span><span>•</span><span>{run.provider || "N/A"}</span>
                </div>
                {run.comparison_target && (
                  <div className="mt-1 flex items-center gap-1 text-[9px] text-primary"><Layers className="h-2.5 w-2.5" /> vs {run.comparison_target}</div>
                )}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-2 space-y-4">
          {selected ? (
            <>
              <div className="stat-card">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{selected.name}</h3>
                    <p className="text-xs text-muted-foreground">{selected.model_version} • {selected.provider || "N/A"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {selected.comparison_target && (
                      <span className="rounded-lg bg-primary/10 px-3 py-1 text-xs font-medium text-primary flex items-center gap-1"><Layers className="h-3 w-3" /> vs {selected.comparison_target}</span>
                    )}
                    <button onClick={() => handleExport(selected)} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary transition-colors" title="Export"><Download className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <MetricCard label="Landmark Mean Point Error" value={getMetric(selected.metrics, "landmarkMPE")} unit="mm" good={getMetric(selected.metrics, "landmarkMPE") !== undefined && getMetric(selected.metrics, "landmarkMPE")! < 1.5} />
                  <MetricCard label="Measurement MAE" value={getMetric(selected.metrics, "measurementMAE")} unit="mm" good={getMetric(selected.metrics, "measurementMAE") !== undefined && getMetric(selected.metrics, "measurementMAE")! < 1.0} />
                  <MetricCard label="Diagnosis Accuracy" value={getMetric(selected.metrics, "diagnosisAccuracy")} unit="%" good={getMetric(selected.metrics, "diagnosisAccuracy") !== undefined && getMetric(selected.metrics, "diagnosisAccuracy")! > 90} />
                  <MetricCard label="F1 Score" value={getMetric(selected.metrics, "f1Score")} unit="" good={getMetric(selected.metrics, "f1Score") !== undefined && getMetric(selected.metrics, "f1Score")! > 0.85} />
                  <MetricCard label="Within Tolerance (2mm)" value={getMetric(selected.metrics, "withinTolerance")} unit="%" good={getMetric(selected.metrics, "withinTolerance") !== undefined && getMetric(selected.metrics, "withinTolerance")! > 95} />
                  <MetricCard label="Success Detection Rate" value={getMetric(selected.metrics, "successRate")} unit="%" good={getMetric(selected.metrics, "successRate") !== undefined && getMetric(selected.metrics, "successRate")! > 98} />
                </div>
                {(!selected.metrics || Object.keys(selected.metrics as object).length === 0) && (
                  <p className="text-sm text-muted-foreground text-center py-8">Metrics will appear once the evaluation completes.</p>
                )}
              </div>

              {getMetric(selected.metrics, "landmarkMPE") !== undefined && (
                <div className="stat-card">
                  <h4 className="text-xs font-semibold text-foreground mb-3">Landmark Error Distribution (mm)</h4>
                  <div className="space-y-2">
                    {landmarkErrors.map(lm => (
                      <div key={lm.name} className="flex items-center gap-3">
                        <span className="text-[10px] text-muted-foreground w-20 text-right">{lm.name}</span>
                        <div className="flex-1 bg-secondary/50 rounded-full h-4 overflow-hidden">
                          <div className={cn("h-full rounded-full", lm.error < 1.0 ? "bg-success" : lm.error < 2.0 ? "bg-warning" : "bg-destructive")} style={{ width: `${Math.min(100, (lm.error / 3) * 100)}%` }} />
                        </div>
                        <span className={cn("text-xs font-mono font-semibold w-12 text-right", lm.error < 1.0 ? "text-success" : lm.error < 2.0 ? "text-warning" : "text-destructive")}>{lm.error.toFixed(1)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-[9px] text-muted-foreground">
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-success" /> &lt;1mm</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-warning" /> 1-2mm</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-destructive" /> &gt;2mm</span>
                  </div>
                </div>
              )}

              {getMetric(selected.metrics, "diagnosisAccuracy") !== undefined && (
                <div className="stat-card">
                  <h4 className="text-xs font-semibold text-foreground mb-3">Diagnosis Confusion Matrix</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead><tr><th className="text-left py-2 px-3 text-muted-foreground font-medium">Actual ↓ / Predicted →</th>{classLabels.map(l => <th key={l} className="text-center py-2 px-3 font-medium text-muted-foreground">{l}</th>)}</tr></thead>
                      <tbody>
                        {confusionMatrix.map((row, ri) => (
                          <tr key={ri} className="border-t border-border">
                            <td className="py-2 px-3 font-medium text-foreground">{row.actual}</td>
                            {row.predictions.map((val, ci) => (
                              <td key={ci} className={cn("text-center py-2 px-3 font-mono font-semibold", ri === ci ? "bg-success/10 text-success" : val > 5 ? "bg-destructive/5 text-destructive" : "text-muted-foreground")}>{val}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="stat-card flex items-center justify-center h-64 text-muted-foreground"><p className="text-sm">Select an evaluation run to view details</p></div>
          )}
        </div>
      </div>

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowNew(false)}>
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">New Evaluation</h2>
              <button onClick={() => setShowNew(false)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-foreground mb-1">Evaluation Name</label><input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. CephNet v4 Benchmark" className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Model Version</label><input type="text" value={newModel} onChange={e => setNewModel(e.target.value)} placeholder="e.g. v4.0.0" className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Provider</label><select value={newProvider} onChange={e => setNewProvider(e.target.value)} className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">{["ORCA Cloud", "Edge Node #1", "Edge Node #2", "On-Prem GPU"].map(p => <option key={p}>{p}</option>)}</select></div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowNew(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
              <button onClick={handleNew} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Start Evaluation</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
