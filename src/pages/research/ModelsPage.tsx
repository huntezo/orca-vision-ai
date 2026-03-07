import { Activity, Download, Eye, Star, CheckCircle, Clock, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

const models = [
  { id: "M-001", name: "ceph-net-v2", version: "2.1.0", type: "Landmark Detection", accuracy: "97.2%", size: "245 MB", status: "production", deployedTo: ["Cloud API", "Edge Cairo", "Edge Dubai"], trainedOn: "DS-001", lastUpdated: "2026-02-28" },
  { id: "M-002", name: "ceph-net-lite", version: "1.8.0", type: "Landmark Detection", accuracy: "94.5%", size: "82 MB", status: "production", deployedTo: ["Local Inference"], trainedOn: "DS-001", lastUpdated: "2025-12-15" },
  { id: "M-003", name: "dental-det-v1", version: "1.2.0", type: "Object Detection", accuracy: "91.8%", size: "310 MB", status: "production", deployedTo: ["Cloud API"], trainedOn: "DS-003", lastUpdated: "2026-01-20" },
  { id: "M-004", name: "cbct-seg-v1", version: "1.0.0", type: "Segmentation", accuracy: "89.4%", size: "520 MB", status: "staging", deployedTo: ["Edge Riyadh"], trainedOn: "DS-004", lastUpdated: "2026-03-01" },
  { id: "M-005", name: "ceph-net-v3-exp", version: "3.0.0-beta", type: "Landmark Detection", accuracy: "94.1%", size: "380 MB", status: "experimental", deployedTo: [], trainedOn: "DS-001", lastUpdated: "2026-03-07" },
];

const statusStyles: Record<string, { bg: string; text: string }> = {
  production: { bg: "bg-success/10", text: "text-success" },
  staging: { bg: "bg-warning/10", text: "text-warning" },
  experimental: { bg: "bg-primary/10", text: "text-primary" },
  archived: { bg: "bg-muted", text: "text-muted-foreground" },
};

export default function ModelsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Models</h1>
          <p className="text-sm text-muted-foreground mt-1">AI model registry and deployment management</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Upload className="h-4 w-4" /> Register Model
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <Activity className="h-5 w-5 mx-auto text-primary" />
          <p className="mt-2 text-2xl font-bold text-foreground">{models.length}</p>
          <p className="text-xs text-muted-foreground">Total Models</p>
        </div>
        <div className="stat-card text-center">
          <CheckCircle className="h-5 w-5 mx-auto text-success" />
          <p className="mt-2 text-2xl font-bold text-foreground">{models.filter(m => m.status === "production").length}</p>
          <p className="text-xs text-muted-foreground">In Production</p>
        </div>
        <div className="stat-card text-center">
          <Star className="h-5 w-5 mx-auto text-warning" />
          <p className="mt-2 text-2xl font-bold text-foreground">97.2%</p>
          <p className="text-xs text-muted-foreground">Best Accuracy</p>
        </div>
        <div className="stat-card text-center">
          <Clock className="h-5 w-5 mx-auto text-muted-foreground" />
          <p className="mt-2 text-2xl font-bold text-foreground">{models.filter(m => m.status === "experimental").length}</p>
          <p className="text-xs text-muted-foreground">Experimental</p>
        </div>
      </div>

      <div className="space-y-4">
        {models.map((model) => (
          <div key={model.id} className="stat-card">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">{model.name}</h3>
                  <span className="text-xs text-muted-foreground font-mono">v{model.version}</span>
                  <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize", statusStyles[model.status]?.bg, statusStyles[model.status]?.text)}>
                    {model.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{model.type} • {model.size} • Trained on {model.trainedOn}</p>
                <div className="mt-3 flex items-center gap-6">
                  <div>
                    <p className="text-xs text-muted-foreground">Accuracy</p>
                    <p className="text-sm font-bold text-foreground">{model.accuracy}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Last Updated</p>
                    <p className="text-sm font-medium text-foreground">{model.lastUpdated}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Deployed To</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      {model.deployedTo.length > 0 ? model.deployedTo.map((d) => (
                        <span key={d} className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-foreground">{d}</span>
                      )) : <span className="text-xs text-muted-foreground">Not deployed</span>}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><Eye className="h-4 w-4" /></button>
                <button className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><Download className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
