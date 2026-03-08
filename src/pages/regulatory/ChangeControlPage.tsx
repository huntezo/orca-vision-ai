import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  GitBranch, CheckCircle, Clock, AlertTriangle, RotateCcw,
  FileText, Shield, Database, Calendar, Plus, X, Download, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Tables } from "@/integrations/supabase/types";
import { useLanguage } from "@/contexts/LanguageContext";

type ChangeRow = Tables<"change_control_records">;

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  pending: { label: "Pending Approval", color: "text-warning bg-warning/10", icon: Clock },
  approved: { label: "Approved", color: "text-success bg-success/10", icon: CheckCircle },
  released: { label: "Released", color: "text-primary bg-primary/10", icon: GitBranch },
  rolled_back: { label: "Rolled Back", color: "text-destructive bg-destructive/10", icon: RotateCcw },
};

export default function ChangeControlPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [records, setRecords] = useState<ChangeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [newVersion, setNewVersion] = useState("");
  const [newModel, setNewModel] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [newRisk, setNewRisk] = useState("");

  useEffect(() => {
    if (!user) return;
    supabase.from("change_control_records").select("*").order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) { toast.error("Failed to load records"); console.error(error); }
        else setRecords(data || []);
        setLoading(false);
      });
  }, [user]);

  const handleNew = async () => {
    if (!newVersion.trim() || !user) { toast.error("Please enter a version"); return; }
    const { data, error } = await supabase.from("change_control_records").insert({
      software_version: newVersion.trim(),
      model_version: newModel.trim() || null,
      release_notes: newNotes.trim() || "New release",
      risk_impact: newRisk.trim() || "To be assessed",
      status: "pending",
      rollback_available: false,
      user_id: user.id,
    }).select().single();
    if (error) { toast.error("Failed to create record"); console.error(error); return; }
    setRecords(prev => [data, ...prev]);
    setShowNew(false); setNewVersion(""); setNewModel(""); setNewNotes(""); setNewRisk("");
    toast.success(`Release record ${data.software_version} created`);
  };

  const updateRecord = async (id: string, updates: Partial<ChangeRow>) => {
    const { error } = await supabase.from("change_control_records").update(updates as any).eq("id", id);
    if (error) { toast.error("Failed to update"); console.error(error); return; }
    setRecords(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const handleApprove = async (rec: ChangeRow) => {
    await updateRecord(rec.id, { status: "approved", approved_at: new Date().toISOString(), approved_by: "Current User" });
    toast.success(`${rec.software_version} approved`);
  };

  const handleRelease = async (rec: ChangeRow) => {
    await updateRecord(rec.id, { status: "released", rollback_available: true });
    toast.success(`${rec.software_version} released`);
  };

  const handleRollback = async (rec: ChangeRow) => {
    await updateRecord(rec.id, { status: "rolled_back", rollback_available: false });
    toast.warning(`${rec.software_version} rolled back`);
  };

  const handleExport = (rec: ChangeRow) => {
    const content = `Change Control Record\nVersion: ${rec.software_version}\nModel: ${rec.model_version || "N/A"}\nDataset: ${rec.dataset_version || "N/A"}\nStatus: ${rec.status}\nAccuracy: ${rec.validation_accuracy || "N/A"}%\nApproved By: ${rec.approved_by || "N/A"}\nCreated: ${rec.created_at}\n\nRelease Notes:\n${rec.release_notes}\n\nRisk Impact:\n${rec.risk_impact}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${rec.software_version.replace(/\./g, "_")}_record.txt`; a.click();
    URL.revokeObjectURL(url); toast.success(`Exported ${rec.software_version}`);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Change Control</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Regulated AI release governance — version tracking, approval workflow, and rollback</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> New Release Record
        </button>
      </div>

      <div className="space-y-4">
        {records.length === 0 && <div className="stat-card text-center py-12"><p className="text-sm text-muted-foreground">No change control records yet.</p></div>}
        {records.map((rec, i) => {
          const st = statusConfig[rec.status] || statusConfig.pending;
          return (
            <div key={rec.id} className="relative">
              {i < records.length - 1 && (<div className="absolute left-5 top-12 bottom-0 w-px bg-border -translate-x-1/2" />)}
              <div className="flex items-start gap-4">
                <div className={cn("shrink-0 rounded-full p-2 border-2 border-background z-10", st.color)}><st.icon className="h-4 w-4" /></div>
                <div className="flex-1 stat-card">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold font-mono text-foreground">{rec.software_version}</h3>
                      <span className={cn("flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-medium", st.color)}><st.icon className="h-2.5 w-2.5" /> {st.label}</span>
                      {rec.rollback_available && rec.status === "released" && (
                        <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[9px] font-medium text-muted-foreground"><RotateCcw className="h-2.5 w-2.5" /> Rollback available</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(rec.created_at).toLocaleDateString()}</span>
                      <button onClick={() => handleExport(rec)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary transition-colors" title="Export"><Download className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                  <p className="text-xs text-foreground mb-3">{rec.release_notes}</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                    {rec.model_version && (<div className="rounded-lg border border-border p-2"><p className="text-[9px] text-muted-foreground">Model</p><p className="text-xs font-semibold text-foreground">{rec.model_version}</p></div>)}
                    {rec.dataset_version && (<div className="rounded-lg border border-border p-2"><p className="text-[9px] text-muted-foreground">Dataset</p><p className="text-xs font-semibold text-foreground">{rec.dataset_version}</p></div>)}
                    {rec.validation_accuracy !== null && (<div className="rounded-lg border border-border p-2"><p className="text-[9px] text-muted-foreground">Validation Accuracy</p><p className={cn("text-xs font-bold", Number(rec.validation_accuracy) > 90 ? "text-success" : "text-warning")}>{String(rec.validation_accuracy)}%</p></div>)}
                    {rec.approved_by && (<div className="rounded-lg border border-border p-2"><p className="text-[9px] text-muted-foreground">Approved By</p><p className="text-xs font-semibold text-foreground">{rec.approved_by}</p></div>)}
                  </div>
                  <div className="rounded-lg bg-muted/30 px-3 py-2 mb-3"><p className="text-[10px] font-semibold text-muted-foreground mb-0.5">Risk Impact</p><p className="text-xs text-foreground">{rec.risk_impact}</p></div>
                  <div className="flex items-center gap-2">
                    {rec.status === "pending" && (
                      <button onClick={() => handleApprove(rec)} className="flex items-center gap-1 rounded-lg border border-success px-3 py-1.5 text-xs font-medium text-success hover:bg-success/10 transition-colors"><CheckCircle className="h-3 w-3" /> Approve</button>
                    )}
                    {rec.status === "approved" && (
                      <button onClick={() => handleRelease(rec)} className="flex items-center gap-1 rounded-lg border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"><GitBranch className="h-3 w-3" /> Release</button>
                    )}
                    {rec.rollback_available && rec.status === "released" && (
                      <button onClick={() => handleRollback(rec)} className="flex items-center gap-1 rounded-lg border border-destructive px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"><RotateCcw className="h-3 w-3" /> Rollback</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowNew(false)}>
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">New Release Record</h2>
              <button onClick={() => setShowNew(false)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-foreground mb-1">Software Version</label><input type="text" value={newVersion} onChange={e => setNewVersion(e.target.value)} placeholder="e.g. v3.4.0" className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Model Version</label><input type="text" value={newModel} onChange={e => setNewModel(e.target.value)} placeholder="e.g. CephNet v3.4" className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Release Notes</label><textarea value={newNotes} onChange={e => setNewNotes(e.target.value)} placeholder="What changed..." className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none h-20" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Risk Impact</label><input type="text" value={newRisk} onChange={e => setNewRisk(e.target.value)} placeholder="Risk impact assessment" className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowNew(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
              <button onClick={handleNew} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
