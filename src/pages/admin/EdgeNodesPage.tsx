import { useState } from "react";
import { Cpu, CheckCircle, AlertTriangle, XCircle, RefreshCw, Settings, MapPin, Activity, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface EdgeNode {
  id: string;
  name: string;
  location: string;
  status: "healthy" | "degraded" | "down";
  latency: number;
  cpu: number;
  memory: number;
  models: string[];
  lastHeartbeat: string;
}

const INITIAL_NODES: EdgeNode[] = [
  { id: "EN-001", name: "Edge Node Cairo", location: "Cairo, Egypt", status: "healthy", latency: 120, cpu: 42, memory: 58, models: ["ceph-net-v2", "dental-det-v1"], lastHeartbeat: "2s ago" },
  { id: "EN-002", name: "Edge Node Dubai", location: "Dubai, UAE", status: "healthy", latency: 85, cpu: 35, memory: 45, models: ["ceph-net-v2"], lastHeartbeat: "1s ago" },
  { id: "EN-003", name: "Edge Node Riyadh", location: "Riyadh, KSA", status: "degraded", latency: 520, cpu: 89, memory: 92, models: ["ceph-net-v2", "cbct-seg-v1"], lastHeartbeat: "15s ago" },
  { id: "EN-004", name: "Edge Node London", location: "London, UK", status: "down", latency: 0, cpu: 0, memory: 0, models: ["ceph-net-v2"], lastHeartbeat: "2h ago" },
];

const statusStyles = {
  healthy: { color: "text-success", bg: "bg-success/10", icon: CheckCircle },
  degraded: { color: "text-warning", bg: "bg-warning/10", icon: AlertTriangle },
  down: { color: "text-destructive", bg: "bg-destructive/10", icon: XCircle },
};

export default function EdgeNodesPage() {
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [showActivity, setShowActivity] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState<EdgeNode | null>(null);

  const handleRefresh = (id: string) => {
    setNodes(prev => prev.map(n => {
      if (n.id !== id) return n;
      if (n.status === "down") return n;
      return {
        ...n,
        latency: Math.floor(Math.random() * 300) + 50,
        cpu: Math.floor(Math.random() * 60) + 20,
        memory: Math.floor(Math.random() * 50) + 30,
        lastHeartbeat: "just now",
      };
    }));
    toast.success("Node health refreshed");
  };

  const handleRestart = (node: EdgeNode) => {
    setNodes(prev => prev.map(n => n.id === node.id ? { ...n, status: "healthy" as const, latency: Math.floor(Math.random() * 200) + 50, cpu: Math.floor(Math.random() * 40) + 20, memory: Math.floor(Math.random() * 40) + 30, lastHeartbeat: "just now" } : n));
    toast.success(`${node.name} restarted successfully`);
    setShowSettings(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Edge Nodes</h1>
        <p className="text-sm text-muted-foreground mt-1">Distributed inference nodes for low-latency AI processing</p>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowSettings(null)}>
          <div className="w-full max-w-md rounded-xl bg-card border border-border p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">{showSettings.name} — Settings</h3>
              <button onClick={() => setShowSettings(null)} className="rounded p-1 hover:bg-secondary"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <span className={cn("font-medium capitalize", statusStyles[showSettings.status].color)}>{showSettings.status}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Location</span>
                <span className="text-foreground">{showSettings.location}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Models</span>
                <span className="text-foreground">{showSettings.models.join(", ")}</span>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => handleRestart(showSettings)} className="flex-1 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground">
                {showSettings.status === "down" ? "Restart Node" : "Restart"}
              </button>
              <button onClick={() => setShowSettings(null)} className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary">Close</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{nodes.length}</p>
          <p className="text-xs text-muted-foreground">Total Nodes</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-success">{nodes.filter(n => n.status === "healthy").length}</p>
          <p className="text-xs text-muted-foreground">Healthy</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-warning">{nodes.filter(n => n.status === "degraded").length}</p>
          <p className="text-xs text-muted-foreground">Degraded</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-destructive">{nodes.filter(n => n.status === "down").length}</p>
          <p className="text-xs text-muted-foreground">Down</p>
        </div>
      </div>

      <div className="space-y-4">
        {nodes.map((node) => {
          const s = statusStyles[node.status];
          const StatusIcon = s.icon;
          return (
            <div key={node.id} className="stat-card">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className={cn("rounded-xl p-3", s.bg)}>
                    <Cpu className={cn("h-5 w-5", s.color)} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-foreground">{node.name}</h3>
                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium capitalize", s.bg, s.color)}>
                        <StatusIcon className="h-3 w-3" /> {node.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {node.location}
                    </p>
                    <div className="mt-3 flex items-center gap-6">
                      {node.status !== "down" && (
                        <>
                          <div>
                            <p className="text-xs text-muted-foreground">Latency</p>
                            <p className={cn("text-sm font-bold", node.latency > 300 ? "text-warning" : "text-foreground")}>{node.latency}ms</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">CPU</p>
                            <p className={cn("text-sm font-bold", node.cpu > 80 ? "text-warning" : "text-foreground")}>{node.cpu}%</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Memory</p>
                            <p className={cn("text-sm font-bold", node.memory > 80 ? "text-warning" : "text-foreground")}>{node.memory}%</p>
                          </div>
                        </>
                      )}
                      <div>
                        <p className="text-xs text-muted-foreground">Heartbeat</p>
                        <p className="text-sm font-medium text-foreground">{node.lastHeartbeat}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Models:</span>
                      {node.models.map((m) => (
                        <span key={m} className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-foreground">{m}</span>
                      ))}
                    </div>

                    {/* Activity Panel */}
                    {showActivity === node.id && (
                      <div className="mt-3 rounded-lg border border-border p-3 bg-secondary/20">
                        <p className="text-xs font-semibold text-foreground mb-2">Recent Activity</p>
                        <div className="space-y-1.5 text-xs text-muted-foreground">
                          <p>• Processed 24 inference requests in last hour</p>
                          <p>• Average response time: {node.latency}ms</p>
                          <p>• Last model sync: 5 minutes ago</p>
                          <p>• Uptime: {node.status === "down" ? "0%" : "99.2%"}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleRefresh(node.id)} className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" title="Refresh"><RefreshCw className="h-4 w-4" /></button>
                  <button onClick={() => setShowActivity(showActivity === node.id ? null : node.id)} className={cn("rounded-lg p-2 transition-colors", showActivity === node.id ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-secondary")} title="Activity"><Activity className="h-4 w-4" /></button>
                  <button onClick={() => setShowSettings(node)} className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" title="Settings"><Settings className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
