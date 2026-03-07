import { Database, Upload, FlaskConical, Activity, BarChart3, Search, Tag, CheckCircle, Clock, Play, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const datasets = [
  { id: "DS-001", name: "Lateral Ceph 2025", images: 12540, labeled: 11200, version: "v3.2", status: "active" },
  { id: "DS-002", name: "Frontal Ceph Collection", images: 5800, labeled: 4200, version: "v2.1", status: "active" },
  { id: "DS-003", name: "Dental Panoramic", images: 8400, labeled: 6100, version: "v1.8", status: "in_review" },
  { id: "DS-004", name: "CBCT Landmarks", images: 3200, labeled: 1800, version: "v1.0", status: "labeling" },
];

const trainingJobs = [
  { id: "TJ-042", model: "ceph-net-v2.1", dataset: "DS-001", epochs: "150/150", accuracy: "97.2%", status: "completed", time: "2h 45m" },
  { id: "TJ-043", model: "ceph-net-v3-exp", dataset: "DS-001", epochs: "82/200", accuracy: "94.1%", status: "running", time: "1h 20m" },
  { id: "TJ-041", model: "dental-seg-v1", dataset: "DS-003", epochs: "100/100", accuracy: "91.8%", status: "completed", time: "4h 10m" },
  { id: "TJ-040", model: "frontal-det-v2", dataset: "DS-002", epochs: "0/150", accuracy: "-", status: "queued", time: "-" },
];

const statusStyles: Record<string, { bg: string; text: string }> = {
  active: { bg: "bg-success/10", text: "text-success" },
  in_review: { bg: "bg-warning/10", text: "text-warning" },
  labeling: { bg: "bg-primary/10", text: "text-primary" },
  completed: { bg: "bg-success/10", text: "text-success" },
  running: { bg: "bg-primary/10", text: "text-primary" },
  queued: { bg: "bg-muted", text: "text-muted-foreground" },
  failed: { bg: "bg-destructive/10", text: "text-destructive" },
};

export default function ResearchPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Research Lab</h1>
        <p className="text-sm text-muted-foreground mt-1">Dataset management, model training, and experiment tracking</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <Database className="h-5 w-5 mx-auto text-primary" />
          <p className="mt-2 text-2xl font-bold text-foreground">4</p>
          <p className="text-xs text-muted-foreground">Datasets</p>
        </div>
        <div className="stat-card text-center">
          <Tag className="h-5 w-5 mx-auto text-accent" />
          <p className="mt-2 text-2xl font-bold text-foreground">29,940</p>
          <p className="text-xs text-muted-foreground">Total Images</p>
        </div>
        <div className="stat-card text-center">
          <FlaskConical className="h-5 w-5 mx-auto text-warning" />
          <p className="mt-2 text-2xl font-bold text-foreground">42</p>
          <p className="text-xs text-muted-foreground">Training Jobs</p>
        </div>
        <div className="stat-card text-center">
          <Activity className="h-5 w-5 mx-auto text-success" />
          <p className="mt-2 text-2xl font-bold text-foreground">97.2%</p>
          <p className="text-xs text-muted-foreground">Best Accuracy</p>
        </div>
      </div>

      {/* Datasets */}
      <div className="stat-card p-0">
        <div className="flex items-center justify-between p-6 pb-4">
          <h3 className="text-sm font-semibold text-foreground">Datasets</h3>
          <button className="flex items-center gap-2 rounded-lg medical-gradient px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
            <Upload className="h-3 w-3" /> Upload Dataset
          </button>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">ID</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Name</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Images</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Labeled</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Version</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {datasets.map((ds) => (
              <tr key={ds.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors cursor-pointer">
                <td className="px-6 py-3.5 text-sm font-medium text-primary">{ds.id}</td>
                <td className="px-6 py-3.5 text-sm font-medium text-foreground">{ds.name}</td>
                <td className="px-6 py-3.5 text-sm text-muted-foreground">{ds.images.toLocaleString()}</td>
                <td className="px-6 py-3.5 text-sm text-muted-foreground">
                  {ds.labeled.toLocaleString()}
                  <span className="text-xs text-muted-foreground ml-1">({Math.round(ds.labeled / ds.images * 100)}%)</span>
                </td>
                <td className="px-6 py-3.5 text-sm text-muted-foreground">{ds.version}</td>
                <td className="px-6 py-3.5">
                  <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", statusStyles[ds.status]?.bg, statusStyles[ds.status]?.text)}>
                    {ds.status.replace("_", " ")}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Training Jobs */}
      <div className="stat-card p-0">
        <div className="flex items-center justify-between p-6 pb-4">
          <h3 className="text-sm font-semibold text-foreground">Training Jobs</h3>
          <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
            <Play className="h-3 w-3" /> New Training Job
          </button>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Job ID</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Model</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Dataset</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Epochs</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Accuracy</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Status</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Duration</th>
            </tr>
          </thead>
          <tbody>
            {trainingJobs.map((job) => (
              <tr key={job.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                <td className="px-6 py-3.5 text-sm font-medium text-primary">{job.id}</td>
                <td className="px-6 py-3.5 text-sm font-medium text-foreground">{job.model}</td>
                <td className="px-6 py-3.5 text-sm text-muted-foreground">{job.dataset}</td>
                <td className="px-6 py-3.5 text-sm text-muted-foreground">{job.epochs}</td>
                <td className="px-6 py-3.5 text-sm font-medium text-foreground">{job.accuracy}</td>
                <td className="px-6 py-3.5">
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", statusStyles[job.status]?.bg, statusStyles[job.status]?.text)}>
                    {job.status === "running" && <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />}
                    {job.status}
                  </span>
                </td>
                <td className="px-6 py-3.5 text-sm text-muted-foreground">{job.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
