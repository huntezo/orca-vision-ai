import { Cpu, CheckCircle, AlertTriangle, XCircle, RefreshCw, Settings, MapPin, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const edgeNodes = [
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
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Edge Nodes</h1>
        <p className="text-sm text-muted-foreground mt-1">Distributed inference nodes for low-latency AI processing</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{edgeNodes.length}</p>
          <p className="text-xs text-muted-foreground">Total Nodes</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-success">{edgeNodes.filter(n => n.status === "healthy").length}</p>
          <p className="text-xs text-muted-foreground">Healthy</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-warning">{edgeNodes.filter(n => n.status === "degraded").length}</p>
          <p className="text-xs text-muted-foreground">Degraded</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-destructive">{edgeNodes.filter(n => n.status === "down").length}</p>
          <p className="text-xs text-muted-foreground">Down</p>
        </div>
      </div>

      <div className="space-y-4">
        {edgeNodes.map((node) => {
          const s = statusStyles[node.status as keyof typeof statusStyles];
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
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><RefreshCw className="h-4 w-4" /></button>
                  <button className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><Activity className="h-4 w-4" /></button>
                  <button className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><Settings className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
