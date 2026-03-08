import { useState, useMemo } from "react";
import { BarChart3, Plus, Eye, CheckCircle, Clock, XCircle, GitCompare, X, Search, Download, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { toast } from "sonner";

interface Experiment {
  id: string;
  name: string;
  hypothesis: string;
  status: string;
  models: string[];
  bestAccuracy: string;
  date: string;
  description?: string;
  metrics?: Record<string, number>;
}

const initialExperiments: Experiment[] = [
  { id: "EXP-012", name: "Augmentation Comparison", hypothesis: "Heavy augmentation improves accuracy on small datasets", status: "completed", models: ["ceph-net-v2.1", "ceph-net-v2.1-aug"], bestAccuracy: "97.2%", date: "2026-03-05", description: "Compared standard vs heavy augmentation pipelines including rotation, flipping, color jitter, and elastic deformations.", metrics: { SNA: 97.5, SNB: 96.8, ANB: 95.2, FMA: 94.1 } },
  { id: "EXP-011", name: "Learning Rate Sweep", hypothesis: "Cosine annealing outperforms step decay for ceph models", status: "completed", models: ["ceph-net-v3-lr1", "ceph-net-v3-lr2", "ceph-net-v3-lr3"], bestAccuracy: "95.8%", date: "2026-03-02", description: "Tested three learning rate schedules: step decay, cosine annealing, and one-cycle policy.", metrics: { SNA: 95.2, SNB: 94.8, ANB: 93.1, FMA: 92.4 } },
  { id: "EXP-010", name: "Architecture Search", hypothesis: "ResNet-101 backbone provides better features than ResNet-50", status: "running", models: ["ceph-net-v3-r50", "ceph-net-v3-r101"], bestAccuracy: "94.1%", date: "2026-03-07", description: "Comparing ResNet-50 and ResNet-101 backbones for feature extraction quality.", metrics: { SNA: 94.5, SNB: 93.8, ANB: 92.1, FMA: 91.0 } },
  { id: "EXP-009", name: "CBCT vs 2D Accuracy", hypothesis: "3D landmarks from CBCT improve 2D ceph analysis", status: "completed", models: ["cbct-seg-v1", "ceph-net-v2"], bestAccuracy: "89.4%", date: "2026-02-28", description: "Evaluated whether 3D volumetric data provides better landmark accuracy than 2D projections.", metrics: { SNA: 89.0, SNB: 88.5, ANB: 87.2, FMA: 86.8 } },
  { id: "EXP-008", name: "Transfer Learning Study", hypothesis: "Pre-training on general medical data improves dental accuracy", status: "failed", models: ["ceph-net-v2-ft"], bestAccuracy: "72.1%", date: "2026-02-20", description: "Transfer learning from general medical imaging did not converge. Large domain gap between modalities.", metrics: { SNA: 72.5, SNB: 71.8, ANB: 70.2, FMA: 69.1 } },
];

const comparisonData = [
  { model: "v2.1", SNA: 97.5, SNB: 96.8, ANB: 95.2, FMA: 94.1 },
  { model: "v2.1-aug", SNA: 98.1, SNB: 97.2, ANB: 96.5, FMA: 95.8 },
  { model: "v3-exp", SNA: 95.2, SNB: 94.8, ANB: 93.1, FMA: 92.4 },
];

const statusStyles: Record<string, { bg: string; text: string; icon: typeof CheckCircle }> = {
  completed: { bg: "bg-success/10", text: "text-success", icon: CheckCircle },
  running: { bg: "bg-primary/10", text: "text-primary", icon: Clock },
  failed: { bg: "bg-destructive/10", text: "text-destructive", icon: XCircle },
};

const statusOptions = ["all", "completed", "running", "failed"];

export default function ExperimentsPage() {
  const [experiments, setExperiments] = useState<Experiment[]>(initialExperiments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewExp, setViewExp] = useState<Experiment | null>(null);
  const [compareExp, setCompareExp] = useState<Experiment | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Experiment | null>(null);

  // New form
  const [newName, setNewName] = useState("");
  const [newHypothesis, setNewHypothesis] = useState("");
  const [newModels, setNewModels] = useState("");

  const filtered = useMemo(() => {
    return experiments.filter((e) => {
      const matchSearch = e.name.toLowerCase().includes(search.toLowerCase()) || e.id.toLowerCase().includes(search.toLowerCase()) || e.hypothesis.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || e.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [experiments, search, statusFilter]);

  const handleNew = () => {
    if (!newName.trim()) { toast.error("Please enter an experiment name"); return; }
    if (!newHypothesis.trim()) { toast.error("Please enter a hypothesis"); return; }
    const newId = `EXP-${String(experiments.length + 8).padStart(3, "0")}`;
    const models = newModels.split(",").map((m) => m.trim()).filter(Boolean);
    const newExp: Experiment = {
      id: newId, name: newName.trim(), hypothesis: newHypothesis.trim(), status: "running",
      models: models.length > 0 ? models : ["model-1"], bestAccuracy: "-",
      date: new Date().toISOString().split("T")[0], description: `Experiment: ${newName.trim()}`,
    };
    setExperiments((prev) => [newExp, ...prev]);
    setShowNew(false);
    setNewName(""); setNewHypothesis(""); setNewModels("");
    toast.success(`Experiment ${newId} created`);
  };

  const handleDelete = (exp: Experiment) => {
    setExperiments((prev) => prev.filter((e) => e.id !== exp.id));
    setConfirmDelete(null);
    if (viewExp?.id === exp.id) setViewExp(null);
    toast.success(`Experiment ${exp.id} deleted`);
  };

  const handleExport = (exp: Experiment) => {
    const content = `Experiment: ${exp.name}\nID: ${exp.id}\nStatus: ${exp.status}\nDate: ${exp.date}\nHypothesis: ${exp.hypothesis}\nBest Accuracy: ${exp.bestAccuracy}\nModels: ${exp.models.join(", ")}\nDescription: ${exp.description || "N/A"}\n${exp.metrics ? `\nMetrics:\n${Object.entries(exp.metrics).map(([k, v]) => `  ${k}: ${v}%`).join("\n")}` : ""}\n\nExported: ${new Date().toISOString()}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${exp.id}_report.txt`; a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${exp.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Experiments</h1>
          <p className="text-sm text-muted-foreground mt-1">Track and compare model experiments</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> New Experiment
        </button>
      </div>

      {/* Chart */}
      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-4">Landmark Accuracy Comparison</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="model" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
            <YAxis domain={[88, 100]} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
            <Legend />
            <Bar dataKey="SNA" fill="hsl(210 100% 40%)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="SNB" fill="hsl(195 90% 40%)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="ANB" fill="hsl(142 71% 35%)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="FMA" fill="hsl(45 93% 47%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Search experiments..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="flex items-center gap-1.5">
          {statusOptions.map((opt) => (
            <button key={opt} onClick={() => setStatusFilter(opt)}
              className={cn("rounded-full px-3 py-1.5 text-xs font-medium capitalize border transition-colors",
                statusFilter === opt ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-secondary")}>
              {opt === "all" ? "All" : opt}
            </button>
          ))}
        </div>
      </div>

      {/* Experiment Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="stat-card text-center py-12"><p className="text-sm text-muted-foreground">No experiments found.</p></div>
        ) : filtered.map((exp) => {
          const s = statusStyles[exp.status] || statusStyles.running;
          const StatusIcon = s.icon;
          return (
            <div key={exp.id} className="stat-card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium text-primary">{exp.id}</span>
                    <h3 className="text-sm font-semibold text-foreground">{exp.name}</h3>
                    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize", s.bg, s.text)}>
                      <StatusIcon className="h-3 w-3" /> {exp.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 italic">"{exp.hypothesis}"</p>
                  <div className="mt-3 flex items-center gap-6 flex-wrap">
                    <div><p className="text-xs text-muted-foreground">Best Accuracy</p><p className="text-sm font-bold text-foreground">{exp.bestAccuracy}</p></div>
                    <div><p className="text-xs text-muted-foreground">Date</p><p className="text-sm font-medium text-foreground">{exp.date}</p></div>
                    <div>
                      <p className="text-xs text-muted-foreground">Models</p>
                      <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                        {exp.models.map((m) => (<span key={m} className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-foreground">{m}</span>))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => setViewExp(exp)} className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" title="View details"><Eye className="h-4 w-4" /></button>
                  <button onClick={() => setCompareExp(exp)} className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" title="Compare metrics"><GitCompare className="h-4 w-4" /></button>
                  <button onClick={() => handleExport(exp)} className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" title="Export"><Download className="h-4 w-4" /></button>
                  <button onClick={() => setConfirmDelete(exp)} className="rounded-lg p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" title="Delete"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* View Modal */}
      {viewExp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewExp(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{viewExp.id} — {viewExp.name}</h2>
              <button onClick={() => setViewExp(null)} className="rounded p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div className="rounded-lg border border-border p-3">
                <p className="text-xs text-muted-foreground">Hypothesis</p>
                <p className="text-sm text-foreground mt-1 italic">"{viewExp.hypothesis}"</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">Status</p>
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize mt-1", statusStyles[viewExp.status]?.bg, statusStyles[viewExp.status]?.text)}>{viewExp.status}</span>
                </div>
                <div className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">Best Accuracy</p><p className="text-sm font-bold text-foreground">{viewExp.bestAccuracy}</p></div>
                <div className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">Date</p><p className="text-sm font-medium text-foreground">{viewExp.date}</p></div>
                <div className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">Models</p><p className="text-sm text-foreground">{viewExp.models.join(", ")}</p></div>
              </div>
              {viewExp.description && (
                <div className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">Description</p><p className="text-sm text-foreground mt-1">{viewExp.description}</p></div>
              )}
              {viewExp.metrics && (
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground mb-2">Landmark Metrics</p>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(viewExp.metrics).map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between rounded bg-secondary/50 px-3 py-2">
                        <span className="text-xs font-medium text-foreground">{k}</span>
                        <span className="text-xs font-bold text-foreground">{v}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => handleExport(viewExp)} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors"><Download className="h-4 w-4" /> Export</button>
              <button onClick={() => setViewExp(null)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {compareExp && compareExp.metrics && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setCompareExp(null)}>
          <div className="w-full max-w-xl rounded-xl border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">Compare — {compareExp.name}</h2>
              <button onClick={() => setCompareExp(null)} className="rounded p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={[compareExp.metrics]}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey={() => compareExp.id} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="SNA" fill="hsl(210 100% 40%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="SNB" fill="hsl(195 90% 40%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="ANB" fill="hsl(142 71% 35%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="FMA" fill="hsl(45 93% 47%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-4 gap-2 mt-4">
              {Object.entries(compareExp.metrics).map(([k, v]) => (
                <div key={k} className="text-center rounded-lg border border-border p-2">
                  <p className="text-xs text-muted-foreground">{k}</p>
                  <p className="text-sm font-bold text-foreground">{v}%</p>
                </div>
              ))}
            </div>
            <div className="flex justify-end mt-4">
              <button onClick={() => setCompareExp(null)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* New Experiment Modal */}
      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowNew(false)}>
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">New Experiment</h2>
              <button onClick={() => setShowNew(false)} className="rounded p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Experiment Name</label>
                <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Backbone Comparison"
                  className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Hypothesis</label>
                <textarea value={newHypothesis} onChange={(e) => setNewHypothesis(e.target.value)} placeholder="What are you trying to prove?"
                  className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none h-20" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Models <span className="text-xs text-muted-foreground">(comma-separated)</span></label>
                <input type="text" value={newModels} onChange={(e) => setNewModels(e.target.value)} placeholder="e.g. model-a, model-b"
                  className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowNew(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">Cancel</button>
              <button onClick={handleNew} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">Create</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setConfirmDelete(null)}>
          <div className="w-full max-w-sm rounded-xl border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-foreground mb-2">Delete Experiment</h2>
            <p className="text-sm text-muted-foreground mb-4">Delete <span className="font-medium text-foreground">{confirmDelete.id} — {confirmDelete.name}</span>? This cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">Cancel</button>
              <button onClick={() => handleDelete(confirmDelete)} className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground hover:opacity-90 transition-opacity">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
