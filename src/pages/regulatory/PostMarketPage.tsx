import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Activity, AlertTriangle, TrendingUp, TrendingDown, CheckCircle,
  MessageSquare, Clock, BarChart3, XCircle, ArrowUpRight, ArrowDownRight, Minus, X, Eye
} from "lucide-react";
import { toast } from "sonner";

interface PostMarketEvent {
  id: string; eventType: string; modelVersion: string; description: string;
  severity: "low" | "medium" | "high" | "critical"; source: string;
  status: "open" | "investigating" | "resolved" | "closed"; createdAt: string; resolvedAt?: string;
  resolution?: string;
}

const INITIAL_EVENTS: PostMarketEvent[] = [
  { id: "pm-001", eventType: "performance_drift", modelVersion: "CephNet v3.2", description: "Landmark MPE increased from 1.12mm to 1.38mm on recent 50-case batch from Clinic #7", severity: "medium", source: "Automated monitoring", status: "investigating", createdAt: "2026-03-06" },
  { id: "pm-002", eventType: "doctor_correction", modelVersion: "CephNet v3.2", description: "3 clinicians corrected Gonion placement on Class III cases — systematic bias suspected", severity: "medium", source: "Doctor feedback", status: "open", createdAt: "2026-03-05" },
  { id: "pm-003", eventType: "complaint", modelVersion: "PanoNet v1.4", description: "Clinic reported false-positive caries detection on panoramic radiographs with crowns", severity: "high", source: "Support ticket #4521", status: "investigating", createdAt: "2026-03-04" },
  { id: "pm-004", eventType: "provider_instability", modelVersion: "All", description: "Edge Node #3 intermittent timeouts during peak hours — 12 failures in 24h", severity: "medium", source: "System alerts", status: "resolved", createdAt: "2026-03-02", resolvedAt: "2026-03-03", resolution: "Increased memory allocation and enabled auto-scaling" },
  { id: "pm-005", eventType: "version_issue", modelVersion: "FacialNet v2.0", description: "Soft tissue confidence scores inconsistent between cloud and edge deployments", severity: "low", source: "QA testing", status: "resolved", createdAt: "2026-02-28", resolvedAt: "2026-03-01", resolution: "Synchronized model weights across deployments" },
  { id: "pm-006", eventType: "complaint", modelVersion: "CephNet v3.2", description: "User requested option to disable auto-landmark on lateral ceph — preference issue, not error", severity: "low", source: "Support ticket #4498", status: "closed", createdAt: "2026-02-25" },
];

const eventTypeLabels: Record<string, string> = {
  performance_drift: "Performance Drift", doctor_correction: "Doctor Correction",
  complaint: "Complaint", provider_instability: "Provider Instability", version_issue: "Version Issue",
};

const severityStyles: Record<string, string> = {
  low: "text-muted-foreground bg-muted/50", medium: "text-warning bg-warning/10",
  high: "text-destructive bg-destructive/10", critical: "text-destructive bg-destructive/20",
};

const driftData = [
  { month: "Oct", mpe: 1.15 }, { month: "Nov", mpe: 1.10 },
  { month: "Dec", mpe: 1.12 }, { month: "Jan", mpe: 1.18 },
  { month: "Feb", mpe: 1.25 }, { month: "Mar", mpe: 1.38 },
];

export default function PostMarketPage() {
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [viewEvent, setViewEvent] = useState<PostMarketEvent | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");

  const openCount = events.filter(e => e.status === "open" || e.status === "investigating").length;

  const filteredEvents = filterStatus === "all" ? events : events.filter(e => e.status === filterStatus);

  const handleResolve = (ev: PostMarketEvent) => {
    setEvents(prev => prev.map(e => e.id === ev.id ? { ...e, status: "resolved" as const, resolvedAt: new Date().toISOString().split("T")[0] } : e));
    toast.success(`Event ${ev.id} resolved`);
    setViewEvent(null);
  };

  const handleInvestigate = (ev: PostMarketEvent) => {
    setEvents(prev => prev.map(e => e.id === ev.id ? { ...e, status: "investigating" as const } : e));
    toast.info(`Event ${ev.id} moved to investigating`);
    setViewEvent(null);
  };

  const handleClose = (ev: PostMarketEvent) => {
    setEvents(prev => prev.map(e => e.id === ev.id ? { ...e, status: "closed" as const } : e));
    toast.success(`Event ${ev.id} closed`);
    setViewEvent(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Post-Market Monitoring</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Real-world performance tracking, complaint management, and drift detection</p>
        </div>
        {openCount > 0 && (
          <span className="flex items-center gap-1 rounded-full bg-warning/10 px-3 py-1 text-xs font-semibold text-warning"><AlertTriangle className="h-3.5 w-3.5" /> {openCount} Active Events</span>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="stat-card"><div className="flex items-center justify-between mb-2"><Activity className="h-4 w-4 text-warning" /><span className="flex items-center gap-0.5 text-[9px] text-destructive"><ArrowUpRight className="h-3 w-3" /> +23%</span></div><p className="text-lg font-bold text-foreground">1.38mm</p><p className="text-[10px] text-muted-foreground">Current MPE (drift)</p></div>
        <div className="stat-card"><div className="flex items-center justify-between mb-2"><MessageSquare className="h-4 w-4 text-muted-foreground" /><span className="flex items-center gap-0.5 text-[9px] text-destructive"><ArrowUpRight className="h-3 w-3" /> +25%</span></div><p className="text-lg font-bold text-foreground">5</p><p className="text-[10px] text-muted-foreground">Complaints this month</p></div>
        <div className="stat-card"><div className="flex items-center justify-between mb-2"><TrendingDown className="h-4 w-4 text-success" /><span className="flex items-center gap-0.5 text-[9px] text-success"><ArrowDownRight className="h-3 w-3" /> -15%</span></div><p className="text-lg font-bold text-foreground">2.1%</p><p className="text-[10px] text-muted-foreground">Failure rate (30d)</p></div>
        <div className="stat-card"><div className="flex items-center justify-between mb-2"><CheckCircle className="h-4 w-4 text-success" /><Minus className="h-3 w-3 text-muted-foreground" /></div><p className="text-lg font-bold text-foreground">97.9%</p><p className="text-[10px] text-muted-foreground">Provider uptime (30d)</p></div>
      </div>

      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-4">Model Performance Drift — CephNet v3.2 (Mean Point Error)</h3>
        <div className="flex items-end gap-2 h-32">
          {driftData.map((d, i) => {
            const maxMpe = 2.0; const h = (d.mpe / maxMpe) * 100; const isAboveThreshold = d.mpe > 1.3;
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className={cn("text-[9px] font-mono font-semibold", isAboveThreshold ? "text-destructive" : "text-foreground")}>{d.mpe}</span>
                <div className={cn("w-full rounded-t-md transition-all", isAboveThreshold ? "bg-destructive/30" : "bg-primary/20")} style={{ height: `${h}%` }} />
                <span className="text-[9px] text-muted-foreground">{d.month}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex items-center gap-2"><div className="flex-1 h-px bg-destructive/30 relative"><span className="absolute -top-2.5 right-0 text-[8px] text-destructive">Threshold: 1.3mm</span></div></div>
      </div>

      {/* Status Filter */}
      <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-0.5 w-fit">
        {["all", "open", "investigating", "resolved", "closed"].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={cn("rounded-md px-3 py-1.5 text-[10px] font-medium transition-colors capitalize",
              filterStatus === s ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            {s === "all" ? "All" : s}
          </button>
        ))}
      </div>

      <div className="stat-card p-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-border"><h4 className="text-xs font-semibold text-foreground">Post-Market Events</h4></div>
        <div className="divide-y divide-border">
          {filteredEvents.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">No events found.</div>
          ) : filteredEvents.map(ev => (
            <div key={ev.id} className="px-4 py-3 hover:bg-muted/20 transition-colors cursor-pointer" onClick={() => setViewEvent(ev)}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-medium", severityStyles[ev.severity])}>{ev.severity}</span>
                  <span className="text-xs font-semibold text-foreground">{eventTypeLabels[ev.eventType]}</span>
                  <span className="text-[10px] text-muted-foreground">• {ev.modelVersion}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-medium capitalize",
                    ev.status === "resolved" || ev.status === "closed" ? "text-success bg-success/10" :
                    ev.status === "investigating" ? "text-warning bg-warning/10" : "text-destructive bg-destructive/10"
                  )}>{ev.status}</span>
                  <span className="text-[10px] text-muted-foreground">{ev.createdAt}</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">{ev.description}</p>
              <p className="text-[10px] text-muted-foreground mt-1">Source: {ev.source}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="stat-card border-dashed">
        <h3 className="text-sm font-semibold text-muted-foreground mb-1">CAPA Workflow</h3>
        <p className="text-xs text-muted-foreground">Corrective and Preventive Action tracking will be integrated here.</p>
      </div>

      {/* Event Detail Modal */}
      {viewEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewEvent(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{eventTypeLabels[viewEvent.eventType]}</h2>
              <button onClick={() => setViewEvent(null)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[{ l: "Severity", v: viewEvent.severity }, { l: "Model", v: viewEvent.modelVersion }, { l: "Status", v: viewEvent.status }, { l: "Source", v: viewEvent.source }, { l: "Created", v: viewEvent.createdAt }, { l: "Resolved", v: viewEvent.resolvedAt || "—" }].map(i => (
                <div key={i.l} className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">{i.l}</p><p className="text-sm font-medium text-foreground capitalize">{i.v}</p></div>
              ))}
            </div>
            <div className="rounded-lg border border-border p-3 mb-4"><p className="text-xs text-muted-foreground">Description</p><p className="text-sm text-foreground mt-1">{viewEvent.description}</p></div>
            {viewEvent.resolution && (<div className="rounded-lg border border-success/20 bg-success/5 p-3 mb-4"><p className="text-xs text-success font-medium">Resolution</p><p className="text-sm text-foreground mt-1">{viewEvent.resolution}</p></div>)}
            <div className="flex justify-end gap-2">
              {viewEvent.status === "open" && (
                <button onClick={() => handleInvestigate(viewEvent)} className="flex items-center gap-1 rounded-lg border border-warning px-3 py-2 text-xs font-medium text-warning hover:bg-warning/10"><Clock className="h-3 w-3" /> Investigate</button>
              )}
              {(viewEvent.status === "open" || viewEvent.status === "investigating") && (
                <button onClick={() => handleResolve(viewEvent)} className="flex items-center gap-1 rounded-lg border border-success px-3 py-2 text-xs font-medium text-success hover:bg-success/10"><CheckCircle className="h-3 w-3" /> Resolve</button>
              )}
              {viewEvent.status === "resolved" && (
                <button onClick={() => handleClose(viewEvent)} className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary"><XCircle className="h-3 w-3" /> Close</button>
              )}
              <button onClick={() => setViewEvent(null)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
