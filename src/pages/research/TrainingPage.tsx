import { FlaskConical, Play, CheckCircle, Clock, XCircle, RefreshCw, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const trainingJobs = [
  { id: "TJ-042", model: "ceph-net-v2.1", dataset: "DS-001", epochs: "150/150", accuracy: "97.2%", loss: "0.028", status: "completed", time: "2h 45m", gpu: "A100 x2" },
  { id: "TJ-043", model: "ceph-net-v3-exp", dataset: "DS-001", epochs: "82/200", accuracy: "94.1%", loss: "0.058", status: "running", time: "1h 20m", gpu: "A100 x4" },
  { id: "TJ-041", model: "dental-seg-v1", dataset: "DS-003", epochs: "100/100", accuracy: "91.8%", loss: "0.042", status: "completed", time: "4h 10m", gpu: "A100 x2" },
  { id: "TJ-040", model: "frontal-det-v2", dataset: "DS-002", epochs: "0/150", accuracy: "-", loss: "-", status: "queued", time: "-", gpu: "A100 x2" },
  { id: "TJ-039", model: "cbct-seg-v1", dataset: "DS-004", epochs: "50/50", accuracy: "89.4%", loss: "0.065", status: "completed", time: "6h 30m", gpu: "A100 x4" },
  { id: "TJ-038", model: "ceph-net-v2-ft", dataset: "DS-001", epochs: "23/50", accuracy: "72.1%", loss: "0.312", status: "failed", time: "45m", gpu: "A100 x2" },
];

const trainingCurve = [
  { epoch: 0, loss: 2.5, accuracy: 10 },
  { epoch: 20, loss: 0.8, accuracy: 55 },
  { epoch: 40, loss: 0.35, accuracy: 75 },
  { epoch: 60, loss: 0.15, accuracy: 85 },
  { epoch: 80, loss: 0.08, accuracy: 92 },
  { epoch: 100, loss: 0.05, accuracy: 95 },
  { epoch: 120, loss: 0.035, accuracy: 96.5 },
  { epoch: 150, loss: 0.028, accuracy: 97.2 },
];

const statusStyles: Record<string, { bg: string; text: string }> = {
  completed: { bg: "bg-success/10", text: "text-success" },
  running: { bg: "bg-primary/10", text: "text-primary" },
  queued: { bg: "bg-muted", text: "text-muted-foreground" },
  failed: { bg: "bg-destructive/10", text: "text-destructive" },
};

export default function TrainingPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Training Jobs</h1>
          <p className="text-sm text-muted-foreground mt-1">Model training pipeline management</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Play className="h-4 w-4" /> New Training Job
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Training Curve — ceph-net-v2.1</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trainingCurve}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="epoch" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} label={{ value: "Epoch", position: "insideBottom", offset: -5, fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis yAxisId="left" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Line yAxisId="left" type="monotone" dataKey="loss" stroke="hsl(var(--destructive))" strokeWidth={2} name="Loss" dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="accuracy" stroke="hsl(var(--primary))" strokeWidth={2} name="Accuracy %" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Summary</h3>
          <div className="space-y-3">
            {[
              { label: "Completed", count: trainingJobs.filter(j => j.status === "completed").length, color: "text-success" },
              { label: "Running", count: trainingJobs.filter(j => j.status === "running").length, color: "text-primary" },
              { label: "Queued", count: trainingJobs.filter(j => j.status === "queued").length, color: "text-muted-foreground" },
              { label: "Failed", count: trainingJobs.filter(j => j.status === "failed").length, color: "text-destructive" },
            ].map((s) => (
              <div key={s.label} className="flex items-center justify-between rounded-lg border border-border p-3">
                <span className="text-sm text-foreground">{s.label}</span>
                <span className={cn("text-lg font-bold", s.color)}>{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="stat-card overflow-hidden p-0">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Job ID</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Model</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Dataset</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Epochs</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Accuracy</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Loss</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">GPU</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Status</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Duration</th>
            </tr>
          </thead>
          <tbody>
            {trainingJobs.map((job) => (
              <tr key={job.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-primary">{job.id}</td>
                <td className="px-6 py-4 text-sm font-medium text-foreground">{job.model}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{job.dataset}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{job.epochs}</td>
                <td className="px-6 py-4 text-sm font-medium text-foreground">{job.accuracy}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{job.loss}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{job.gpu}</td>
                <td className="px-6 py-4">
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", statusStyles[job.status]?.bg, statusStyles[job.status]?.text)}>
                    {job.status === "running" && <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />}
                    {job.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{job.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
