import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Shield, Plus, Search, FileText, CheckCircle, Clock, XCircle,
  Link2, Download, Eye, FolderOpen, AlertTriangle, X
} from "lucide-react";
import { toast } from "sonner";

type EvidenceStatus = "draft" | "pending_review" | "approved" | "rejected";

interface EvidenceItem {
  id: string; title: string; category: string; description: string;
  modelVersion?: string; dataset?: string; owner: string;
  status: EvidenceStatus; files: number; createdAt: string; approvedAt?: string;
}

const INITIAL_EVIDENCE: EvidenceItem[] = [
  { id: "ev-001", title: "CephNet v3.2 Validation Report", category: "clinical_validation", description: "Comprehensive landmark detection accuracy report against 500-case benchmark dataset", modelVersion: "v3.2.0", dataset: "Ceph Lateral Benchmark v3", owner: "Dr. Hassan", status: "approved", files: 3, createdAt: "2026-02-15", approvedAt: "2026-03-01" },
  { id: "ev-002", title: "Model Training Documentation", category: "training_evidence", description: "Training methodology, hyperparameters, data augmentation, and convergence analysis for CephNet v3.2", modelVersion: "v3.2.0", owner: "ML Team", status: "approved", files: 5, createdAt: "2026-01-20", approvedAt: "2026-02-10" },
  { id: "ev-003", title: "Performance Benchmark — Q1 2026", category: "benchmark_report", description: "Quarterly performance summary across all active models and production datasets", owner: "QA Team", status: "pending_review", files: 2, createdAt: "2026-03-05" },
  { id: "ev-004", title: "Security Penetration Test Results", category: "security_compliance", description: "Third-party penetration testing report for ORCA platform infrastructure", owner: "Security Team", status: "approved", files: 1, createdAt: "2025-12-01", approvedAt: "2025-12-20" },
  { id: "ev-005", title: "Risk Management File — v2.1", category: "risk_management", description: "Complete risk analysis per ISO 14971 including FMEA, risk matrix, and mitigation strategy", owner: "Regulatory", status: "approved", files: 4, createdAt: "2025-11-15", approvedAt: "2026-01-05" },
  { id: "ev-006", title: "Software Release Notes v3.2", category: "release_notes", description: "Detailed changelog, feature list, and regression testing results for software release v3.2", modelVersion: "v3.2.0", owner: "Engineering", status: "draft", files: 1, createdAt: "2026-03-07" },
  { id: "ev-007", title: "Post-Market Surveillance — 2025 Annual", category: "post_market", description: "Annual post-market monitoring summary including complaint trends, corrections, and field actions", owner: "Regulatory", status: "pending_review", files: 2, createdAt: "2026-02-01" },
];

const categoryLabels: Record<string, { label: string; icon: typeof FileText }> = {
  clinical_validation: { label: "Clinical Validation", icon: CheckCircle },
  training_evidence: { label: "Training Evidence", icon: FolderOpen },
  benchmark_report: { label: "Benchmark Report", icon: FileText },
  security_compliance: { label: "Security & Compliance", icon: Shield },
  risk_management: { label: "Risk Management", icon: AlertTriangle },
  release_notes: { label: "Release Notes", icon: FileText },
  post_market: { label: "Post-Market Monitoring", icon: Eye },
};

const statusConfig: Record<EvidenceStatus, { label: string; color: string; icon: typeof CheckCircle }> = {
  draft: { label: "Draft", color: "text-muted-foreground bg-muted/50", icon: FileText },
  pending_review: { label: "Pending Review", color: "text-warning bg-warning/10", icon: Clock },
  approved: { label: "Approved", color: "text-success bg-success/10", icon: CheckCircle },
  rejected: { label: "Rejected", color: "text-destructive bg-destructive/10", icon: XCircle },
};

export default function RegulatoryEvidencePage() {
  const [evidence, setEvidence] = useState(INITIAL_EVIDENCE);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [viewEv, setViewEv] = useState<EvidenceItem | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState("clinical_validation");
  const [newOwner, setNewOwner] = useState("");

  const filtered = evidence.filter(e => {
    if (filterCategory !== "all" && e.category !== filterCategory) return false;
    if (search && !e.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const approvedCount = evidence.filter(e => e.status === "approved").length;
  const pendingCount = evidence.filter(e => e.status === "pending_review").length;

  const handleDownload = (ev: EvidenceItem) => {
    const content = `Evidence: ${ev.title}\nCategory: ${categoryLabels[ev.category]?.label}\nOwner: ${ev.owner}\nStatus: ${ev.status}\nModel: ${ev.modelVersion || "N/A"}\nDataset: ${ev.dataset || "N/A"}\nFiles: ${ev.files}\nCreated: ${ev.createdAt}\nApproved: ${ev.approvedAt || "N/A"}\n\nDescription: ${ev.description}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${ev.id}_${ev.title.replace(/\s+/g, "_")}.txt`; a.click();
    URL.revokeObjectURL(url); toast.success(`Downloaded ${ev.title}`);
  };

  const handleNew = () => {
    if (!newTitle.trim()) { toast.error("Please enter a title"); return; }
    const newItem: EvidenceItem = {
      id: `ev-${String(evidence.length + 1).padStart(3, "0")}`,
      title: newTitle.trim(), category: newCategory, description: newDesc.trim() || "New evidence item",
      owner: newOwner.trim() || "Current User", status: "draft", files: 0,
      createdAt: new Date().toISOString().split("T")[0],
    };
    setEvidence(prev => [newItem, ...prev]);
    setShowNew(false); setNewTitle(""); setNewDesc(""); setNewOwner("");
    toast.success(`Evidence "${newItem.title}" created`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Regulatory Evidence</h1>
          <p className="text-sm text-muted-foreground mt-0.5">FDA / CE evidence repository — validation reports, test data, and compliance documents</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">{approvedCount} Approved</span>
          <span className="rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning">{pendingCount} Pending</span>
          <button onClick={() => setShowNew(true)} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
            <Plus className="h-4 w-4" /> Add Evidence
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={() => setFilterCategory("all")} className={cn("rounded-full px-3 py-1 text-xs font-medium transition-colors", filterCategory === "all" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground")}>All</button>
        {Object.entries(categoryLabels).map(([k, v]) => (
          <button key={k} onClick={() => setFilterCategory(k)} className={cn("rounded-full px-3 py-1 text-xs font-medium transition-colors", filterCategory === k ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground")}>{v.label}</button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search evidence..." className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="stat-card text-center py-12"><p className="text-sm text-muted-foreground">No evidence items found.</p></div>
        ) : filtered.map(ev => {
          const st = statusConfig[ev.status]; const cat = categoryLabels[ev.category];
          return (
            <div key={ev.id} className="stat-card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="text-sm font-semibold text-foreground">{ev.title}</h3>
                    <span className={cn("flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-medium", st.color)}><st.icon className="h-2.5 w-2.5" /> {st.label}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{ev.description}</p>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground flex-wrap">
                    {cat && <span className="flex items-center gap-1 font-medium text-foreground"><cat.icon className="h-3 w-3" /> {cat.label}</span>}
                    <span>•</span><span>{ev.owner}</span>
                    {ev.modelVersion && <><span>•</span><span>Model {ev.modelVersion}</span></>}
                    {ev.dataset && <><span>•</span><span className="flex items-center gap-1"><Link2 className="h-3 w-3" /> {ev.dataset}</span></>}
                    <span>•</span><span>{ev.files} file{ev.files > 1 ? "s" : ""}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => setViewEv(ev)} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary transition-colors"><Eye className="h-3.5 w-3.5" /></button>
                  <button onClick={() => handleDownload(ev)} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary transition-colors"><Download className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {viewEv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewEv(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{viewEv.title}</h2>
              <button onClick={() => setViewEv(null)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[{ l: "Category", v: categoryLabels[viewEv.category]?.label }, { l: "Owner", v: viewEv.owner }, { l: "Status", v: viewEv.status }, { l: "Files", v: String(viewEv.files) }, { l: "Model", v: viewEv.modelVersion || "N/A" }, { l: "Created", v: viewEv.createdAt }].map(i => (
                <div key={i.l} className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">{i.l}</p><p className="text-sm font-medium text-foreground capitalize">{i.v}</p></div>
              ))}
            </div>
            <div className="rounded-lg border border-border p-3 mb-4"><p className="text-xs text-muted-foreground">Description</p><p className="text-sm text-foreground mt-1">{viewEv.description}</p></div>
            <div className="flex justify-end gap-2">
              <button onClick={() => handleDownload(viewEv)} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"><Download className="h-4 w-4" /> Download</button>
              <button onClick={() => setViewEv(null)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Close</button>
            </div>
          </div>
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowNew(false)}>
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">Add Evidence</h2>
              <button onClick={() => setShowNew(false)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-foreground mb-1">Title</label><input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Evidence title" className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Description</label><textarea value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Description..." className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none h-20" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium text-foreground mb-1">Category</label><select value={newCategory} onChange={e => setNewCategory(e.target.value)} className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">{Object.entries(categoryLabels).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-foreground mb-1">Owner</label><input type="text" value={newOwner} onChange={e => setNewOwner(e.target.value)} placeholder="e.g. Dr. Hassan" className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowNew(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
              <button onClick={handleNew} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
