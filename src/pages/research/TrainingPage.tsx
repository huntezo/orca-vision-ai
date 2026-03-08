import { useState, useMemo } from "react";
import { FlaskConical, Play, CheckCircle, Clock, XCircle, RefreshCw, Eye, X, StopCircle, Download, Trash2, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { toast } from "sonner";

interface TrainingJob {
  id: string;
  model: string;
  dataset: string;
  epochsCurrent: number;
  epochsTotal: number;
  accuracy: string;
  loss: string;
  status: string;
  time: string;
  gpu: string;
  learningRate?: string;
  batchSize?: number;
  optimizer?: string;
  createdAt?: string;
}

const initialJobs: TrainingJob[] = [
  { id: "TJ-042", model: "ceph-net-v2.1", dataset: "DS-001", epochsCurrent: 150, epochsTotal: 150, accuracy: "97.2%", loss: "0.028", status: "completed", time: "2h 45m", gpu: "A100 x2", learningRate: "0.001", batchSize: 32, optimizer: "AdamW", createdAt: "2026-02-20" },
  { id: "TJ-043", model: "ceph-net-v3-exp", dataset: "DS-001", epochsCurrent: 82, epochsTotal: 200, accuracy: "94.1%", loss: "0.058", status: "running", time: "1h 20m", gpu: "A100 x4", learningRate: "0.0005", batchSize: 64, optimizer: "AdamW", createdAt: "2026-03-05" },
  { id: "TJ-041", model: "dental-seg-v1", dataset: "DS-003", epochsCurrent: 100, epochsTotal: 100, accuracy: "91.8%", loss: "0.042", status: "completed", time: "4h 10m", gpu: "A100 x2", learningRate: "0.001", batchSize: 16, optimizer: "SGD", createdAt: "2026-02-15" },
  { id: "TJ-040", model: "frontal-det-v2", dataset: "DS-002", epochsCurrent: 0, epochsTotal: 150, accuracy: "-", loss: "-", status: "queued", time: "-", gpu: "A100 x2", learningRate: "0.001", batchSize: 32, optimizer: "AdamW", createdAt: "2026-03-07" },
  { id: "TJ-039", model: "cbct-seg-v1", dataset: "DS-004", epochsCurrent: 50, epochsTotal: 50, accuracy: "89.4%", loss: "0.065", status: "completed", time: "6h 30m", gpu: "A100 x4", learningRate: "0.0003", batchSize: 8, optimizer: "Adam", createdAt: "2026-02-10" },
  { id: "TJ-038", model: "ceph-net-v2-ft", dataset: "DS-001", epochsCurrent: 23, epochsTotal: 50, accuracy: "72.1%", loss: "0.312", status: "failed", time: "45m", gpu: "A100 x2", learningRate: "0.01", batchSize: 32, optimizer: "SGD", createdAt: "2026-02-08" },
];

const trainingCurves: Record<string, { epoch: number; loss: number; accuracy: number }[]> = {
  "TJ-042": [
    { epoch: 0, loss: 2.5, accuracy: 10 }, { epoch: 20, loss: 0.8, accuracy: 55 }, { epoch: 40, loss: 0.35, accuracy: 75 },
    { epoch: 60, loss: 0.15, accuracy: 85 }, { epoch: 80, loss: 0.08, accuracy: 92 }, { epoch: 100, loss: 0.05, accuracy: 95 },
    { epoch: 120, loss: 0.035, accuracy: 96.5 }, { epoch: 150, loss: 0.028, accuracy: 97.2 },
  ],
  "TJ-043": [
    { epoch: 0, loss: 2.3, accuracy: 12 }, { epoch: 20, loss: 0.9, accuracy: 50 }, { epoch: 40, loss: 0.4, accuracy: 70 },
    { epoch: 60, loss: 0.2, accuracy: 82 }, { epoch: 82, loss: 0.058, accuracy: 94.1 },
  ],
  "TJ-041": [
    { epoch: 0, loss: 2.8, accuracy: 8 }, { epoch: 25, loss: 1.1, accuracy: 45 }, { epoch: 50, loss: 0.5, accuracy: 68 },
    { epoch: 75, loss: 0.15, accuracy: 84 }, { epoch: 100, loss: 0.042, accuracy: 91.8 },
  ],
  "TJ-039": [
    { epoch: 0, loss: 3.0, accuracy: 5 }, { epoch: 10, loss: 1.5, accuracy: 40 }, { epoch: 25, loss: 0.6, accuracy: 65 },
    { epoch: 40, loss: 0.12, accuracy: 83 }, { epoch: 50, loss: 0.065, accuracy: 89.4 },
  ],
  "TJ-038": [
    { epoch: 0, loss: 2.5, accuracy: 10 }, { epoch: 10, loss: 1.8, accuracy: 35 }, { epoch: 23, loss: 0.312, accuracy: 72.1 },
  ],
};

const statusStyles: Record<string, { bg: string; text: string }> = {
  completed: { bg: "bg-success/10", text: "text-success" },
  running: { bg: "bg-primary/10", text: "text-primary" },
  queued: { bg: "bg-muted", text: "text-muted-foreground" },
  failed: { bg: "bg-destructive/10", text: "text-destructive" },
};

const statusOptions = ["all", "completed", "running", "queued", "failed"];
const datasetOptions = ["DS-001", "DS-002", "DS-003", "DS-004", "DS-005"];
const gpuOptions = ["A100 x2", "A100 x4", "A100 x8"];
const optimizerOptions = ["AdamW", "Adam", "SGD", "RMSprop"];

export default function TrainingPage() {
  const [jobs, setJobs] = useState<TrainingJob[]>(initialJobs);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedCurve, setSelectedCurve] = useState("TJ-042");
  const [viewJob, setViewJob] = useState<TrainingJob | null>(null);
  const [showNewJob, setShowNewJob] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<TrainingJob | null>(null);

  // New job form
  const [newModel, setNewModel] = useState("");
  const [newDataset, setNewDataset] = useState("DS-001");
  const [newEpochs, setNewEpochs] = useState("100");
  const [newGpu, setNewGpu] = useState("A100 x2");
  const [newLr, setNewLr] = useState("0.001");
  const [newBatch, setNewBatch] = useState("32");
  const [newOptimizer, setNewOptimizer] = useState("AdamW");

  const filtered = useMemo(() => {
    return jobs.filter((j) => statusFilter === "all" || j.status === statusFilter);
  }, [jobs, statusFilter]);

  const curveData = trainingCurves[selectedCurve] || trainingCurves["TJ-042"];
  const curveJob = jobs.find((j) => j.id === selectedCurve);

  const summaryItems = useMemo(() => [
    { label: "Completed", count: jobs.filter((j) => j.status === "completed").length, color: "text-success" },
    { label: "Running", count: jobs.filter((j) => j.status === "running").length, color: "text-primary" },
    { label: "Queued", count: jobs.filter((j) => j.status === "queued").length, color: "text-muted-foreground" },
    { label: "Failed", count: jobs.filter((j) => j.status === "failed").length, color: "text-destructive" },
  ], [jobs]);

  const handleNewJob = () => {
    if (!newModel.trim()) {
      toast.error("Please enter a model name");
      return;
    }
    const newId = `TJ-${String(jobs.length + 40).padStart(3, "0")}`;
    const newJob: TrainingJob = {
      id: newId,
      model: newModel.trim(),
      dataset: newDataset,
      epochsCurrent: 0,
      epochsTotal: parseInt(newEpochs) || 100,
      accuracy: "-",
      loss: "-",
      status: "queued",
      time: "-",
      gpu: newGpu,
      learningRate: newLr,
      batchSize: parseInt(newBatch) || 32,
      optimizer: newOptimizer,
      createdAt: new Date().toISOString().split("T")[0],
    };
    setJobs((prev) => [newJob, ...prev]);
    setShowNewJob(false);
    setNewModel("");
    toast.success(`Training job ${newId} queued successfully`);
  };

  const handleStop = (job: TrainingJob) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === job.id ? { ...j, status: "failed", accuracy: j.accuracy, loss: j.loss } : j
      )
    );
    toast.info(`Training job ${job.id} stopped`);
  };

  const handleRetry = (job: TrainingJob) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === job.id ? { ...j, status: "queued", epochsCurrent: 0, accuracy: "-", loss: "-", time: "-" } : j
      )
    );
    toast.success(`Training job ${job.id} re-queued`);
  };

  const handleDelete = (job: TrainingJob) => {
    setJobs((prev) => prev.filter((j) => j.id !== job.id));
    setConfirmDelete(null);
    if (viewJob?.id === job.id) setViewJob(null);
    toast.success(`Training job ${job.id} deleted`);
  };

  const handleExportLogs = (job: TrainingJob) => {
    const curve = trainingCurves[job.id];
    let content = `Training Job Log: ${job.id}\nModel: ${job.model}\nDataset: ${job.dataset}\nGPU: ${job.gpu}\nOptimizer: ${job.optimizer}\nLearning Rate: ${job.learningRate}\nBatch Size: ${job.batchSize}\nEpochs: ${job.epochsCurrent}/${job.epochsTotal}\nAccuracy: ${job.accuracy}\nLoss: ${job.loss}\nStatus: ${job.status}\nDuration: ${job.time}\nCreated: ${job.createdAt}\n`;
    if (curve) {
      content += `\nTraining Curve:\nEpoch\tLoss\tAccuracy\n`;
      curve.forEach((p) => {
        content += `${p.epoch}\t${p.loss}\t${p.accuracy}%\n`;
      });
    }
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${job.id}_logs.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Logs exported for ${job.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Training Jobs</h1>
          <p className="text-sm text-muted-foreground mt-1">Model training pipeline management</p>
        </div>
        <button
          onClick={() => setShowNewJob(true)}
          className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
        >
          <Play className="h-4 w-4" /> New Training Job
        </button>
      </div>

      {/* Chart + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Training Curve — {curveJob?.model || selectedCurve}</h3>
            <select
              value={selectedCurve}
              onChange={(e) => setSelectedCurve(e.target.value)}
              className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {jobs.filter((j) => trainingCurves[j.id]).map((j) => (
                <option key={j.id} value={j.id}>{j.id} — {j.model}</option>
              ))}
            </select>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={curveData}>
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
            {summaryItems.map((s) => (
              <button
                key={s.label}
                onClick={() => setStatusFilter(statusFilter === s.label.toLowerCase() ? "all" : s.label.toLowerCase())}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-secondary/50",
                  statusFilter === s.label.toLowerCase() && "border-primary bg-primary/5"
                )}
              >
                <span className="text-sm text-foreground">{s.label}</span>
                <span className={cn("text-lg font-bold", s.color)}>{s.count}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2 flex-wrap">
        {statusOptions.map((opt) => (
          <button
            key={opt}
            onClick={() => setStatusFilter(opt)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium capitalize border transition-colors",
              statusFilter === opt
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:bg-secondary"
            )}
          >
            {opt === "all" ? "All" : opt}
          </button>
        ))}
        {statusFilter !== "all" && (
          <button onClick={() => setStatusFilter("all")} className="text-xs text-muted-foreground hover:text-foreground underline ml-1">
            Clear filter
          </button>
        )}
      </div>

      {/* Table */}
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
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-6 py-12 text-center text-sm text-muted-foreground">
                  No training jobs found.
                </td>
              </tr>
            ) : (
              filtered.map((job) => (
                <tr key={job.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-primary">{job.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{job.model}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{job.dataset}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{job.epochsCurrent}/{job.epochsTotal}</td>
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
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setViewJob(job)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="View details">
                        <Eye className="h-4 w-4" />
                      </button>
                      {job.status === "running" && (
                        <button onClick={() => handleStop(job)} className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors" title="Stop">
                          <Square className="h-4 w-4" />
                        </button>
                      )}
                      {job.status === "failed" && (
                        <button onClick={() => handleRetry(job)} className="rounded p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors" title="Retry">
                          <RefreshCw className="h-4 w-4" />
                        </button>
                      )}
                      {(job.status === "completed" || job.status === "failed") && (
                        <button onClick={() => handleExportLogs(job)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Export logs">
                          <Download className="h-4 w-4" />
                        </button>
                      )}
                      {job.status !== "running" && (
                        <button onClick={() => setConfirmDelete(job)} className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* View Job Modal */}
      {viewJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewJob(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{viewJob.id} — {viewJob.model}</h2>
              <button onClick={() => setViewJob(null)} className="rounded p-1 hover:bg-secondary transition-colors">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: "Dataset", value: viewJob.dataset },
                { label: "GPU", value: viewJob.gpu },
                { label: "Epochs", value: `${viewJob.epochsCurrent}/${viewJob.epochsTotal}` },
                { label: "Accuracy", value: viewJob.accuracy },
                { label: "Loss", value: viewJob.loss },
                { label: "Duration", value: viewJob.time },
                { label: "Learning Rate", value: viewJob.learningRate || "-" },
                { label: "Batch Size", value: String(viewJob.batchSize || "-") },
                { label: "Optimizer", value: viewJob.optimizer || "-" },
                { label: "Created", value: viewJob.createdAt || "-" },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-medium text-foreground">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-border p-3 mb-4">
              <p className="text-xs text-muted-foreground mb-1">Status</p>
              <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", statusStyles[viewJob.status]?.bg, statusStyles[viewJob.status]?.text)}>
                {viewJob.status === "running" && <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />}
                {viewJob.status}
              </span>
            </div>
            {/* Epoch progress bar */}
            <div className="rounded-lg border border-border p-3 mb-4">
              <p className="text-xs text-muted-foreground mb-2">Training Progress</p>
              <div className="w-full bg-secondary rounded-full h-2.5">
                <div
                  className={cn("h-2.5 rounded-full transition-all", viewJob.status === "failed" ? "bg-destructive" : "bg-primary")}
                  style={{ width: `${Math.round((viewJob.epochsCurrent / viewJob.epochsTotal) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {Math.round((viewJob.epochsCurrent / viewJob.epochsTotal) * 100)}% — {viewJob.epochsCurrent}/{viewJob.epochsTotal} epochs
              </p>
            </div>
            <div className="flex justify-end gap-2">
              {viewJob.status === "running" && (
                <button onClick={() => { handleStop(viewJob); setViewJob(null); }} className="flex items-center gap-2 rounded-lg border border-destructive px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
                  <Square className="h-4 w-4" /> Stop
                </button>
              )}
              {viewJob.status === "failed" && (
                <button onClick={() => { handleRetry(viewJob); setViewJob(null); }} className="flex items-center gap-2 rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10 transition-colors">
                  <RefreshCw className="h-4 w-4" /> Retry
                </button>
              )}
              {(viewJob.status === "completed" || viewJob.status === "failed") && (
                <button onClick={() => handleExportLogs(viewJob)} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                  <Download className="h-4 w-4" /> Export Logs
                </button>
              )}
              <button onClick={() => setViewJob(null)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Training Job Modal */}
      {showNewJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowNewJob(false)}>
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">New Training Job</h2>
              <button onClick={() => setShowNewJob(false)} className="rounded p-1 hover:bg-secondary transition-colors">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Model Name</label>
                <input type="text" value={newModel} onChange={(e) => setNewModel(e.target.value)} placeholder="e.g. ceph-net-v4"
                  className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Dataset</label>
                  <select value={newDataset} onChange={(e) => setNewDataset(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {datasetOptions.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Epochs</label>
                  <input type="number" value={newEpochs} onChange={(e) => setNewEpochs(e.target.value)} min="1"
                    className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">GPU</label>
                  <select value={newGpu} onChange={(e) => setNewGpu(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {gpuOptions.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Optimizer</label>
                  <select value={newOptimizer} onChange={(e) => setNewOptimizer(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {optimizerOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Learning Rate</label>
                  <input type="text" value={newLr} onChange={(e) => setNewLr(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Batch Size</label>
                  <input type="number" value={newBatch} onChange={(e) => setNewBatch(e.target.value)} min="1"
                    className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowNewJob(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                Cancel
              </button>
              <button onClick={handleNewJob} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                Queue Job
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setConfirmDelete(null)}>
          <div className="w-full max-w-sm rounded-xl border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-foreground mb-2">Delete Training Job</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Are you sure you want to delete <span className="font-medium text-foreground">{confirmDelete.id} — {confirmDelete.model}</span>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                Cancel
              </button>
              <button onClick={() => handleDelete(confirmDelete)} className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground hover:opacity-90 transition-opacity">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
