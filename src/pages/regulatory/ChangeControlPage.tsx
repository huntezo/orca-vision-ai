import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  GitBranch, CheckCircle, Clock, AlertTriangle, RotateCcw,
  FileText, Shield, Database, Calendar, Plus, X, Download
} from "lucide-react";
import { toast } from "sonner";

interface ChangeRecord {
  id: string; softwareVersion: string; modelVersion?: string; datasetVersion?: string;
  releaseNotes: string; validationAccuracy?: number; riskImpact: string;
  approvedBy?: string; status: "pending" | "approved" | "released" | "rolled_back";
  rollbackAvailable: boolean; createdAt: string; approvedAt?: string;
}

const INITIAL_RECORDS: ChangeRecord[] = [
  { id: "cr-001", softwareVersion: "v3.2.0", modelVersion: "CephNet v3.2", datasetVersion: "Ceph Benchmark v3", releaseNotes: "Major landmark detection accuracy improvement. Added Porion artifact handling. Reduced mean point error from 1.45mm to 1.12mm.", validationAccuracy: 94.2, riskImpact: "Low — no new hazards introduced. Improved existing mitigation for R-001 (landmark misplacement).", approvedBy: "Dr. Hassan (Regulatory Manager)", status: "released", rollbackAvailable: true, createdAt: "2026-03-01", approvedAt: "2026-03-03" },
  { id: "cr-002", softwareVersion: "v3.1.5", modelVersion: "PanoNet v1.4", datasetVersion: "OPG Validation v2", releaseNotes: "Panoramic pathology detection model update. Improved sensitivity for periapical lesions.", validationAccuracy: 88.7, riskImpact: "Medium — new diagnostic claim for panoramic pathology requires updated risk analysis.", approvedBy: "Dr. Kim (QA Manager)", status: "released", rollbackAvailable: true, createdAt: "2026-02-15", approvedAt: "2026-02-20" },
  { id: "cr-003", softwareVersion: "v3.3.0-rc1", modelVersion: "CephNet v3.3-beta", datasetVersion: "Ceph Benchmark v3", releaseNotes: "Release candidate for next major version. Includes PA analysis module and improved tracing algorithm.", validationAccuracy: 95.1, riskImpact: "Pending full risk assessment — new PA module introduces additional classification risks.", status: "pending", rollbackAvailable: false, createdAt: "2026-03-07" },
  { id: "cr-004", softwareVersion: "v3.0.2", modelVersion: "FacialNet v1.9", releaseNotes: "Hotfix for facial landmark confidence calibration. Resolved confidence mismatch issues in edge cases.", validationAccuracy: 91.3, riskImpact: "Low — calibration-only change.", approvedBy: "Dr. Patel (Validation Manager)", status: "released", rollbackAvailable: false, createdAt: "2025-12-10", approvedAt: "2025-12-12" },
  { id: "cr-005", softwareVersion: "v2.9.0", modelVersion: "CephNet v3.0", datasetVersion: "Ceph Benchmark v2", releaseNotes: "Legacy release — rolled back due to increased error rate on Gonion detection in specific scanner types.", validationAccuracy: 89.5, riskImpact: "High — Gonion error rate exceeded tolerance threshold.", status: "rolled_back", rollbackAvailable: false, createdAt: "2025-08-01", approvedAt: "2025-08-05" },
];

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  pending: { label: "Pending Approval", color: "text-warning bg-warning/10", icon: Clock },
  approved: { label: "Approved", color: "text-success bg-success/10", icon: CheckCircle },
  released: { label: "Released", color: "text-primary bg-primary/10", icon: GitBranch },
  rolled_back: { label: "Rolled Back", color: "text-destructive bg-destructive/10", icon: RotateCcw },
};

export default function ChangeControlPage() {
  const [records, setRecords] = useState(INITIAL_RECORDS);
  const [showNew, setShowNew] = useState(false);
  const [newVersion, setNewVersion] = useState("");
  const [newModel, setNewModel] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [newRisk, setNewRisk] = useState("");

  const handleNew = () => {
    if (!newVersion.trim()) { toast.error("Please enter a version"); return; }
    const item: ChangeRecord = {
      id: `cr-${String(records.length + 1).padStart(3, "0")}`,
      softwareVersion: newVersion.trim(), modelVersion: newModel.trim() || undefined,
      releaseNotes: newNotes.trim() || "New release", riskImpact: newRisk.trim() || "To be assessed",
      status: "pending", rollbackAvailable: false,
      createdAt: new Date().toISOString().split("T")[0],
    };
    setRecords(prev => [item, ...prev]);
    setShowNew(false); setNewVersion(""); setNewModel(""); setNewNotes(""); setNewRisk("");
    toast.success(`Release record ${item.softwareVersion} created`);
  };

  const handleApprove = (rec: ChangeRecord) => {
    setRecords(prev => prev.map(r => r.id === rec.id ? { ...r, status: "approved" as const, approvedAt: new Date().toISOString().split("T")[0], approvedBy: "Current User" } : r));
    toast.success(`${rec.softwareVersion} approved`);
  };

  const handleRelease = (rec: ChangeRecord) => {
    setRecords(prev => prev.map(r => r.id === rec.id ? { ...r, status: "released" as const, rollbackAvailable: true } : r));
    toast.success(`${rec.softwareVersion} released`);
  };

  const handleRollback = (rec: ChangeRecord) => {
    setRecords(prev => prev.map(r => r.id === rec.id ? { ...r, status: "rolled_back" as const, rollbackAvailable: false } : r));
    toast.warning(`${rec.softwareVersion} rolled back`);
  };

  const handleExport = (rec: ChangeRecord) => {
    const content = `Change Control Record\nVersion: ${rec.softwareVersion}\nModel: ${rec.modelVersion || "N/A"}\nDataset: ${rec.datasetVersion || "N/A"}\nStatus: ${rec.status}\nAccuracy: ${rec.validationAccuracy || "N/A"}%\nApproved By: ${rec.approvedBy || "N/A"}\nCreated: ${rec.createdAt}\n\nRelease Notes:\n${rec.releaseNotes}\n\nRisk Impact:\n${rec.riskImpact}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${rec.softwareVersion.replace(/\./g, "_")}_record.txt`; a.click();
    URL.revokeObjectURL(url); toast.success(`Exported ${rec.softwareVersion}`);
  };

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
        {records.map((rec, i) => {
          const st = statusConfig[rec.status];
          return (
            <div key={rec.id} className="relative">
              {i < records.length - 1 && (<div className="absolute left-5 top-12 bottom-0 w-px bg-border -translate-x-1/2" />)}
              <div className="flex items-start gap-4">
                <div className={cn("shrink-0 rounded-full p-2 border-2 border-background z-10", st.color)}><st.icon className="h-4 w-4" /></div>
                <div className="flex-1 stat-card">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold font-mono text-foreground">{rec.softwareVersion}</h3>
                      <span className={cn("flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-medium", st.color)}><st.icon className="h-2.5 w-2.5" /> {st.label}</span>
                      {rec.rollbackAvailable && rec.status === "released" && (
                        <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[9px] font-medium text-muted-foreground"><RotateCcw className="h-2.5 w-2.5" /> Rollback available</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> {rec.createdAt}</span>
                      <button onClick={() => handleExport(rec)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary transition-colors" title="Export"><Download className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                  <p className="text-xs text-foreground mb-3">{rec.releaseNotes}</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                    {rec.modelVersion && (<div className="rounded-lg border border-border p-2"><p className="text-[9px] text-muted-foreground">Model</p><p className="text-xs font-semibold text-foreground">{rec.modelVersion}</p></div>)}
                    {rec.datasetVersion && (<div className="rounded-lg border border-border p-2"><p className="text-[9px] text-muted-foreground">Dataset</p><p className="text-xs font-semibold text-foreground">{rec.datasetVersion}</p></div>)}
                    {rec.validationAccuracy !== undefined && (<div className="rounded-lg border border-border p-2"><p className="text-[9px] text-muted-foreground">Validation Accuracy</p><p className={cn("text-xs font-bold", rec.validationAccuracy > 90 ? "text-success" : "text-warning")}>{rec.validationAccuracy}%</p></div>)}
                    {rec.approvedBy && (<div className="rounded-lg border border-border p-2"><p className="text-[9px] text-muted-foreground">Approved By</p><p className="text-xs font-semibold text-foreground">{rec.approvedBy}</p></div>)}
                  </div>
                  <div className="rounded-lg bg-muted/30 px-3 py-2 mb-3"><p className="text-[10px] font-semibold text-muted-foreground mb-0.5">Risk Impact</p><p className="text-xs text-foreground">{rec.riskImpact}</p></div>
                  {/* Action buttons */}
                  <div className="flex items-center gap-2">
                    {rec.status === "pending" && (
                      <button onClick={() => handleApprove(rec)} className="flex items-center gap-1 rounded-lg border border-success px-3 py-1.5 text-xs font-medium text-success hover:bg-success/10 transition-colors"><CheckCircle className="h-3 w-3" /> Approve</button>
                    )}
                    {rec.status === "approved" && (
                      <button onClick={() => handleRelease(rec)} className="flex items-center gap-1 rounded-lg border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"><GitBranch className="h-3 w-3" /> Release</button>
                    )}
                    {rec.rollbackAvailable && rec.status === "released" && (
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
