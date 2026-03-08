import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  AlertTriangle, XCircle, Eye, MessageSquare, RotateCcw, Send,
  Filter, Search, CheckCircle, Clock, UserCheck, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Tables } from "@/integrations/supabase/types";
import { useLanguage } from "@/contexts/LanguageContext";

type FailureRow = Tables<"failure_cases">;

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
  const { t } = useLanguage();
  const { user } = useAuth();
  const [failures, setFailures] = useState<FailureRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("failure_cases").select("*").order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) { toast.error("Failed to load failure cases"); console.error(error); }
        else { setFailures(data || []); if (data && data.length > 0) setSelectedId(data[0].id); }
        setLoading(false);
      });
  }, [user]);

  const filtered = failures.filter(f => {
    if (filterStatus !== "all" && f.status !== filterStatus) return false;
    if (search && !f.case_ref.toLowerCase().includes(search.toLowerCase()) && !categoryLabels[f.error_category]?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const selected = failures.find(f => f.id === selectedId);
  const openCount = failures.filter(f => f.status === "open").length;
  const criticalCount = failures.filter(f => f.severity === "critical" && f.status !== "resolved").length;

  const updateFailure = async (id: string, updates: Partial<FailureRow>) => {
    const { error } = await supabase.from("failure_cases").update(updates as any).eq("id", id);
    if (error) { toast.error("Failed to update"); console.error(error); return false; }
    setFailures(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
    return true;
  };

  const handleMarkResolved = async () => {
    if (!selected) return;
    if (await updateFailure(selected.id, { status: "resolved", resolved_at: new Date().toISOString() }))
      toast.success(`${selected.case_ref} marked as resolved`);
  };

  const handleSendRetrain = async () => {
    if (!selected) return;
    if (await updateFailure(selected.id, { send_to_retrain: true }))
      toast.success(`${selected.case_ref} sent to retrain queue`);
  };

  const handleAssignReviewer = async () => {
    if (!selected) return;
    if (await updateFailure(selected.id, { status: "investigating", reviewer_notes: selected.reviewer_notes || "Assigned for review" }))
      toast.success(`Reviewer assigned to ${selected.case_ref}`);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  const getExpected = (f: FailureRow) => {
    if (!f.expected_output || typeof f.expected_output !== "object") return "N/A";
    return (f.expected_output as any).summary || JSON.stringify(f.expected_output);
  };
  const getActual = (f: FailureRow) => {
    if (!f.actual_output || typeof f.actual_output !== "object") return "N/A";
    return (f.actual_output as any).summary || JSON.stringify(f.actual_output);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">{t("failures_title")}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{t("failures_subtitle")}</p>
        </div>
        <div className="flex items-center gap-3">
          {criticalCount > 0 && (<span className="flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive"><XCircle className="h-3.5 w-3.5" /> {criticalCount} {t("critical")}</span>)}
          <span className="flex items-center gap-1 rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning">{openCount} {t("open")}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t("search_cases")} className="w-full rounded-lg border border-input bg-background ps-10 pe-4 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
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
            const st = statusStyles[f.status] || statusStyles.open;
            return (
              <button key={f.id} onClick={() => setSelectedId(f.id)}
                className={cn("w-full text-left stat-card transition-all p-3", selectedId === f.id && "ring-2 ring-primary/30")}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono font-semibold text-foreground">{f.case_ref}</span>
                  <span className={cn("rounded-full px-1.5 py-0.5 text-[8px] font-medium", severityStyles[f.severity])}>{f.severity}</span>
                </div>
                <p className="text-[10px] text-muted-foreground mb-1">{categoryLabels[f.error_category] || f.error_category}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-muted-foreground">{new Date(f.created_at).toLocaleDateString()}</span>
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
                    <h3 className="text-sm font-semibold text-foreground font-mono">{selected.case_ref}</h3>
                    <p className="text-xs text-muted-foreground">{categoryLabels[selected.error_category] || selected.error_category}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-medium", severityStyles[selected.severity])}>{selected.severity.toUpperCase()}</span>
                    {selected.send_to_retrain && (<span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-medium text-primary"><Send className="h-2.5 w-2.5" /> Retrain</span>)}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="rounded-lg border border-success/20 bg-success/5 p-3"><p className="text-[10px] font-medium text-success mb-1">Expected (Gold Standard)</p><p className="text-xs text-foreground">{getExpected(selected)}</p></div>
                  <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"><p className="text-[10px] font-medium text-destructive mb-1">Actual (AI Output)</p><p className="text-xs text-foreground">{getActual(selected)}</p></div>
                </div>
                <div className="space-y-3">
                  {selected.root_cause && (<div><p className="text-[10px] font-semibold text-muted-foreground mb-0.5">Root Cause</p><p className="text-xs text-foreground">{selected.root_cause}</p></div>)}
                  {selected.reviewer_notes && (<div><p className="text-[10px] font-semibold text-muted-foreground mb-0.5">Reviewer Notes</p><p className="text-xs text-foreground">{selected.reviewer_notes}</p></div>)}
                  {selected.action_taken && (<div><p className="text-[10px] font-semibold text-muted-foreground mb-0.5">Action Taken</p><p className="text-xs text-foreground">{selected.action_taken}</p></div>)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={handleAssignReviewer} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"><UserCheck className="h-3 w-3" /> {t("assign_reviewer")}</button>
                <button onClick={handleMarkResolved} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"><CheckCircle className="h-3 w-3" /> {t("mark_resolved")}</button>
                <button onClick={handleSendRetrain} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"><Send className="h-3 w-3" /> {t("send_to_retrain")}</button>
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
