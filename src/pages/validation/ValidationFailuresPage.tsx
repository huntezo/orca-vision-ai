import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  AlertTriangle, XCircle, Eye, MessageSquare, RotateCcw, Send,
  Filter, Search, CheckCircle, Clock, UserCheck
} from "lucide-react";
import { toast } from "sonner";

interface FailureCase {
  id: string;
  caseRef: string;
  errorCategory: string;
  severity: "low" | "medium" | "high" | "critical";
  modelVersion: string;
  expectedSummary: string;
  actualSummary: string;
  rootCause?: string;
  reviewerNotes?: string;
  actionTaken?: string;
  sendToRetrain: boolean;
  status: "open" | "investigating" | "resolved" | "wont_fix";
  createdAt: string;
}

const INITIAL_FAILURES: FailureCase[] = [
  { id: "fc-001", caseRef: "VAL-CEPH-0042", errorCategory: "landmark_misplaced", severity: "high", modelVersion: "v3.2.0", expectedSummary: "Porion at (45.2, 31.8)", actualSummary: "Porion at (42.1, 29.3) — 3.8mm error", rootCause: "Ear rod artifact causing false edge detection", reviewerNotes: "Consistent issue with metallic artifacts", actionTaken: "Added to retrain set with augmented artifact data", sendToRetrain: true, status: "resolved", createdAt: "2026-03-01" },
  { id: "fc-002", caseRef: "VAL-CEPH-0187", errorCategory: "wrong_measurement", severity: "medium", modelVersion: "v3.2.0", expectedSummary: "SNA = 82°", actualSummary: "SNA = 78° — 4° deviation", rootCause: "Nasion placement 2mm inferior to consensus", sendToRetrain: false, status: "investigating", createdAt: "2026-03-02" },
  { id: "fc-003", caseRef: "VAL-PANO-0098", errorCategory: "wrong_diagnosis", severity: "critical", modelVersion: "PanoNet v1.4", expectedSummary: "Periapical lesion on #36", actualSummary: "No pathology detected — false negative", rootCause: "Low-contrast lesion below model confidence threshold", sendToRetrain: true, status: "open", createdAt: "2026-03-04" },
  { id: "fc-004", caseRef: "VAL-CEPH-0321", errorCategory: "landmark_missed", severity: "high", modelVersion: "v3.2.0", expectedSummary: "All 19 landmarks detected", actualSummary: "Gonion not detected — 18/19 landmarks", sendToRetrain: true, status: "open", createdAt: "2026-03-05" },
  { id: "fc-005", caseRef: "VAL-FACE-0055", errorCategory: "confidence_mismatch", severity: "low", modelVersion: "FacialNet v2.0", expectedSummary: "High confidence (>0.9)", actualSummary: "Confidence 0.72 despite correct placement", status: "open", sendToRetrain: false, createdAt: "2026-03-06" },
  { id: "fc-006", caseRef: "VAL-CEPH-0400", errorCategory: "provider_timeout", severity: "medium", modelVersion: "v3.2.0", expectedSummary: "Response in <30s", actualSummary: "Provider timeout at 60s — no result", rootCause: "Edge node memory pressure during batch eval", status: "resolved", actionTaken: "Increased memory allocation on edge node", sendToRetrain: false, createdAt: "2026-03-03" },
];

const severityStyles: Record<string, string> = { low: "text-muted-foreground bg-muted/50", medium: "text-warning bg-warning/10", high: "text-destructive bg-destructive/10", critical: "text-destructive bg-destructive/20 font-semibold" };
const statusStyles: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  open: { label: "Open", color: "text-destructive bg-destructive/10", icon: AlertTriangle },
  investigating: { label: "Investigating", color: "text-warning bg-warning/10", icon: Clock },
  resolved: { label: "Resolved", color: "text-success bg-success/10", icon: CheckCircle },
  wont_fix: { label: "Won't Fix", color: "text-muted-foreground bg-muted/30", icon: XCircle },
};
const categoryLabels: Record<string, string> = {
  landmark_missed: "Landmark Missed", landmark_misplaced: "Landmark Misplaced", wrong_tracing: "Wrong Tracing",
  wrong_measurement: "Wrong Measurement", wrong_diagnosis: "Wrong Diagnosis", confidence_mismatch: "Confidence Mismatch",
  report_issue: "Report Issue", provider_timeout: "Provider Timeout",
};

export default function ValidationFailuresPage() {
  const [failures, setFailures] = useState(INITIAL_FAILURES);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>("fc-003");

  const filtered = failures.filter(f => {
    if (filterStatus !== "all" && f.status !== filterStatus) return false;
    if (search && !f.caseRef.toLowerCase().includes(search.toLowerCase()) && !categoryLabels[f.errorCategory]?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const selected = failures.find(f => f.id === selectedId);
  const openCount = failures.filter(f => f.status === "open").length;
  const criticalCount = failures.filter(f => f.severity === "critical" && f.status !== "resolved").length;

  const handleMarkResolved = () => {
    if (!selected) return;
    setFailures(prev => prev.map(f => f.id === selected.id ? { ...f, status: "resolved" as const } : f));
    toast.success(`${selected.caseRef} marked as resolved`);
  };

  const handleSendRetrain = () => {
    if (!selected) return;
    setFailures(prev => prev.map(f => f.id === selected.id ? { ...f, sendToRetrain: true } : f));
    toast.success(`${selected.caseRef} sent to retrain queue`);
  };

  const handleAssignReviewer = () => {
    if (!selected) return;
    setFailures(prev => prev.map(f => f.id === selected.id ? { ...f, status: "investigating" as const, reviewerNotes: f.reviewerNotes || "Assigned for review" } : f));
    toast.success(`Reviewer assigned to ${selected.caseRef}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Failure Case Review</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Triage AI failures, assign root causes, and route to retraining</p>
        </div>
        <div className="flex items-center gap-3">
          {criticalCount > 0 && (<span className="flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive"><XCircle className="h-3.5 w-3.5" /> {criticalCount} Critical</span>)}
          <span className="flex items-center gap-1 rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning">{openCount} Open</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search cases..." className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
        </div>
        <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-0.5">
          {["all", "open", "investigating", "resolved"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={cn("rounded-md px-3 py-1.5 text-[10px] font-medium transition-colors capitalize",
                filterStatus === s ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              {s === "all" ? "All" : s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-2 max-h-[600px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="stat-card text-center py-8"><p className="text-xs text-muted-foreground">No cases found.</p></div>
          ) : filtered.map(f => {
            const st = statusStyles[f.status];
            return (
              <button key={f.id} onClick={() => setSelectedId(f.id)}
                className={cn("w-full text-left stat-card transition-all p-3", selectedId === f.id && "ring-2 ring-primary/30")}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono font-semibold text-foreground">{f.caseRef}</span>
                  <span className={cn("rounded-full px-1.5 py-0.5 text-[8px] font-medium", severityStyles[f.severity])}>{f.severity}</span>
                </div>
                <p className="text-[10px] text-muted-foreground mb-1">{categoryLabels[f.errorCategory]}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-muted-foreground">{f.modelVersion}</span>
                  <span className={cn("flex items-center gap-0.5 text-[9px]", st.color)}><st.icon className="h-2.5 w-2.5" /> {st.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-2">
          {selected ? (
            <div className="space-y-4">
              <div className="stat-card">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground font-mono">{selected.caseRef}</h3>
                    <p className="text-xs text-muted-foreground">{categoryLabels[selected.errorCategory]} • {selected.modelVersion}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-medium", severityStyles[selected.severity])}>{selected.severity.toUpperCase()}</span>
                    {selected.sendToRetrain && (<span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-medium text-primary"><Send className="h-2.5 w-2.5" /> Retrain</span>)}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="rounded-lg border border-success/20 bg-success/5 p-3"><p className="text-[10px] font-medium text-success mb-1">Expected (Gold Standard)</p><p className="text-xs text-foreground">{selected.expectedSummary}</p></div>
                  <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"><p className="text-[10px] font-medium text-destructive mb-1">Actual (AI Output)</p><p className="text-xs text-foreground">{selected.actualSummary}</p></div>
                </div>
                <div className="space-y-3">
                  {selected.rootCause && (<div><p className="text-[10px] font-semibold text-muted-foreground mb-0.5">Root Cause</p><p className="text-xs text-foreground">{selected.rootCause}</p></div>)}
                  {selected.reviewerNotes && (<div><p className="text-[10px] font-semibold text-muted-foreground mb-0.5">Reviewer Notes</p><p className="text-xs text-foreground">{selected.reviewerNotes}</p></div>)}
                  {selected.actionTaken && (<div><p className="text-[10px] font-semibold text-muted-foreground mb-0.5">Action Taken</p><p className="text-xs text-foreground">{selected.actionTaken}</p></div>)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={handleAssignReviewer} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"><UserCheck className="h-3 w-3" /> Assign Reviewer</button>
                <button onClick={handleMarkResolved} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"><CheckCircle className="h-3 w-3" /> Mark Resolved</button>
                <button onClick={handleSendRetrain} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"><Send className="h-3 w-3" /> Send to Retrain</button>
              </div>
            </div>
          ) : (
            <div className="stat-card flex items-center justify-center h-48 text-muted-foreground text-sm">Select a failure case</div>
          )}
        </div>
      </div>
    </div>
  );
}
