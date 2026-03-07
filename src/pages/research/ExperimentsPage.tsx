import { BarChart3, Plus, Eye, CheckCircle, Clock, XCircle, GitCompare } from "lucide-react";
import { cn } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const experiments = [
  { id: "EXP-012", name: "Augmentation Comparison", hypothesis: "Heavy augmentation improves accuracy on small datasets", status: "completed", models: ["ceph-net-v2.1", "ceph-net-v2.1-aug"], bestAccuracy: "97.2%", date: "2026-03-05" },
  { id: "EXP-011", name: "Learning Rate Sweep", hypothesis: "Cosine annealing outperforms step decay for ceph models", status: "completed", models: ["ceph-net-v3-lr1", "ceph-net-v3-lr2", "ceph-net-v3-lr3"], bestAccuracy: "95.8%", date: "2026-03-02" },
  { id: "EXP-010", name: "Architecture Search", hypothesis: "ResNet-101 backbone provides better features than ResNet-50", status: "running", models: ["ceph-net-v3-r50", "ceph-net-v3-r101"], bestAccuracy: "94.1%", date: "2026-03-07" },
  { id: "EXP-009", name: "CBCT vs 2D Accuracy", hypothesis: "3D landmarks from CBCT improve 2D ceph analysis", status: "completed", models: ["cbct-seg-v1", "ceph-net-v2"], bestAccuracy: "89.4%", date: "2026-02-28" },
  { id: "EXP-008", name: "Transfer Learning Study", hypothesis: "Pre-training on general medical data improves dental accuracy", status: "failed", models: ["ceph-net-v2-ft"], bestAccuracy: "72.1%", date: "2026-02-20" },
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

export default function ExperimentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Experiments</h1>
          <p className="text-sm text-muted-foreground mt-1">Track and compare model experiments</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> New Experiment
        </button>
      </div>

      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-4">Landmark Accuracy Comparison</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="model" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
            <YAxis domain={[88, 100]} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="SNA" fill="hsl(210 100% 40%)" radius={[4, 4, 0, 0]} name="SNA" />
            <Bar dataKey="SNB" fill="hsl(195 90% 40%)" radius={[4, 4, 0, 0]} name="SNB" />
            <Bar dataKey="ANB" fill="hsl(142 71% 35%)" radius={[4, 4, 0, 0]} name="ANB" />
            <Bar dataKey="FMA" fill="hsl(45 93% 47%)" radius={[4, 4, 0, 0]} name="FMA" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-4">
        {experiments.map((exp) => {
          const s = statusStyles[exp.status];
          const StatusIcon = s.icon;
          return (
            <div key={exp.id} className="stat-card">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-primary">{exp.id}</span>
                    <h3 className="text-sm font-semibold text-foreground">{exp.name}</h3>
                    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize", s.bg, s.text)}>
                      <StatusIcon className="h-3 w-3" /> {exp.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 italic">"{exp.hypothesis}"</p>
                  <div className="mt-3 flex items-center gap-6">
                    <div>
                      <p className="text-xs text-muted-foreground">Best Accuracy</p>
                      <p className="text-sm font-bold text-foreground">{exp.bestAccuracy}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="text-sm font-medium text-foreground">{exp.date}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Models</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {exp.models.map((m) => (
                          <span key={m} className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-foreground">{m}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><Eye className="h-4 w-4" /></button>
                  <button className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><GitCompare className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
