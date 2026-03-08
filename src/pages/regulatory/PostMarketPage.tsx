import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  Activity, AlertTriangle, TrendingUp, TrendingDown, CheckCircle,
  MessageSquare, Clock, BarChart3, XCircle, ArrowUpRight, ArrowDownRight, Minus, X, Eye, Plus, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Tables } from "@/integrations/supabase/types";
import { useLanguage } from "@/contexts/LanguageContext";

type EventRow = Tables<"post_market_events">;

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
  const { t } = useLanguage();
  const { user } = useAuth();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewEvent, setViewEvent] = useState<EventRow | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [showNew, setShowNew] = useState(false);
  const [newType, setNewType] = useState("complaint");
  const [newDesc, setNewDesc] = useState("");
  const [newSeverity, setNewSeverity] = useState("medium");
  const [newSource, setNewSource] = useState("");

  useEffect(() => {
    if (!user) return;
    supabase.from("post_market_events").select("*").order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) { toast.error("Failed to load events"); console.error(error); }
        else setEvents(data || []);
        setLoading(false);
      });
  }, [user]);

  const openCount = events.filter(e => e.status === "open" || e.status === "investigating").length;
  const filteredEvents = filterStatus === "all" ? events : events.filter(e => e.status === filterStatus);

  const updateEvent = async (id: string, updates: Partial<EventRow>) => {
    const { error } = await supabase.from("post_market_events").update(updates as any).eq("id", id);
    if (error) { toast.error("Failed to update"); console.error(error); return; }
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const handleResolve = async (ev: EventRow) => {
    await updateEvent(ev.id, { status: "resolved", resolved_at: new Date().toISOString() });
    toast.success(`Event resolved`);
    setViewEvent(null);
  };

  const handleInvestigate = async (ev: EventRow) => {
    await updateEvent(ev.id, { status: "investigating" });
    toast.info(`Event moved to investigating`);
    setViewEvent(null);
  };

  const handleClose = async (ev: EventRow) => {
    await updateEvent(ev.id, { status: "closed" });
    toast.success(`Event closed`);
    setViewEvent(null);
  };

  const handleNew = async () => {
    if (!newDesc.trim() || !user) { toast.error("Please enter a description"); return; }
    const { data, error } = await supabase.from("post_market_events").insert({
      event_type: newType,
      description: newDesc.trim(),
      severity: newSeverity,
      source: newSource.trim() || "Manual entry",
      status: "open",
      user_id: user.id,
    }).select().single();
    if (error) { toast.error("Failed to create event"); console.error(error); return; }
    setEvents(prev => [data, ...prev]);
    setShowNew(false); setNewDesc(""); setNewSource("");
    toast.success("Post-market event created");
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Post-Market Monitoring</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Real-world performance tracking, complaint management, and drift detection</p>
        </div>
        <div className="flex items-center gap-3">
          {openCount > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-warning/10 px-3 py-1 text-xs font-semibold text-warning"><AlertTriangle className="h-3.5 w-3.5" /> {openCount} Active Events</span>
          )}
          <button onClick={() => setShowNew(true)} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
            <Plus className="h-4 w-4" /> Report Event
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="stat-card"><div className="flex items-center justify-between mb-2"><Activity className="h-4 w-4 text-warning" /><span className="flex items-center gap-0.5 text-[9px] text-destructive"><ArrowUpRight className="h-3 w-3" /> +23%</span></div><p className="text-lg font-bold text-foreground">1.38mm</p><p className="text-[10px] text-muted-foreground">Current MPE (drift)</p></div>
        <div className="stat-card"><div className="flex items-center justify-between mb-2"><MessageSquare className="h-4 w-4 text-muted-foreground" /><span className="flex items-center gap-0.5 text-[9px] text-destructive"><ArrowUpRight className="h-3 w-3" /> +25%</span></div><p className="text-lg font-bold text-foreground">{events.filter(e => e.event_type === "complaint").length}</p><p className="text-[10px] text-muted-foreground">Total Complaints</p></div>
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
                  <span className="text-xs font-semibold text-foreground">{eventTypeLabels[ev.event_type] || ev.event_type}</span>
                  <span className="text-[10px] text-muted-foreground">• {ev.model_version || "N/A"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-medium capitalize",
                    ev.status === "resolved" || ev.status === "closed" ? "text-success bg-success/10" :
                    ev.status === "investigating" ? "text-warning bg-warning/10" : "text-destructive bg-destructive/10"
                  )}>{ev.status}</span>
                  <span className="text-[10px] text-muted-foreground">{new Date(ev.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">{ev.description}</p>
              <p className="text-[10px] text-muted-foreground mt-1">Source: {ev.source || "N/A"}</p>
            </div>
          ))}
        </div>
      </div>

      {viewEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewEvent(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{eventTypeLabels[viewEvent.event_type] || viewEvent.event_type}</h2>
              <button onClick={() => setViewEvent(null)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[{ l: "Severity", v: viewEvent.severity }, { l: "Model", v: viewEvent.model_version || "N/A" }, { l: "Status", v: viewEvent.status }, { l: "Source", v: viewEvent.source || "N/A" }, { l: "Created", v: new Date(viewEvent.created_at).toLocaleDateString() }, { l: "Resolved", v: viewEvent.resolved_at ? new Date(viewEvent.resolved_at).toLocaleDateString() : "—" }].map(i => (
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

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowNew(false)}>
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">Report Event</h2>
              <button onClick={() => setShowNew(false)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium text-foreground mb-1">Event Type</label><select value={newType} onChange={e => setNewType(e.target.value)} className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">{Object.entries(eventTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-foreground mb-1">Severity</label><select value={newSeverity} onChange={e => setNewSeverity(e.target.value)} className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm capitalize focus:outline-none focus:ring-2 focus:ring-ring">{["low", "medium", "high", "critical"].map(s => <option key={s} value={s}>{s}</option>)}</select></div>
              </div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Description</label><textarea value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Describe the event..." className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none h-20" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Source</label><input type="text" value={newSource} onChange={e => setNewSource(e.target.value)} placeholder="e.g. Support ticket, Automated monitoring" className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowNew(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
              <button onClick={handleNew} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
