import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Database, Plus, Search, Lock, Unlock, Eye, MoreHorizontal,
  CheckCircle, Clock, Archive, FileEdit, Users, Download, X, Trash2
} from "lucide-react";
import { toast } from "sonner";

type DatasetStatus = "draft" | "in_review" | "approved" | "archived";

interface ValidationDataset {
  id: string;
  name: string;
  description: string;
  modality: string;
  annotationType: string;
  caseCount: number;
  status: DatasetStatus;
  version: number;
  frozen: boolean;
  reviewers: string[];
  createdAt: string;
  approvedAt?: string;
}

const INITIAL_DATASETS: ValidationDataset[] = [
  { id: "ds-001", name: "Ceph Lateral Benchmark v3", description: "Gold-standard lateral cephalometric dataset with 19-landmark consensus annotations", modality: "cephalometric", annotationType: "landmarks", caseCount: 500, status: "approved", version: 3, frozen: true, reviewers: ["Dr. Hassan", "Dr. Kim", "Dr. Müller"], createdAt: "2025-11-15", approvedAt: "2026-01-20" },
  { id: "ds-002", name: "Panoramic OPG Validation Set", description: "Panoramic radiographs annotated for tooth detection and pathology classification", modality: "panoramic", annotationType: "classification", caseCount: 320, status: "in_review", version: 2, frozen: false, reviewers: ["Dr. Patel", "Dr. Chen"], createdAt: "2026-01-10" },
  { id: "ds-003", name: "CBCT Axial Slice Dataset", description: "CBCT axial slices with segmentation masks for implant planning validation", modality: "cbct", annotationType: "segmentation", caseCount: 150, status: "draft", version: 1, frozen: false, reviewers: [], createdAt: "2026-02-28" },
  { id: "ds-004", name: "Facial Profile Analysis Set", description: "Lateral facial photographs with soft-tissue landmark annotations", modality: "facial", annotationType: "landmarks", caseCount: 275, status: "approved", version: 2, frozen: true, reviewers: ["Dr. Hassan", "Dr. Santos"], createdAt: "2025-09-01", approvedAt: "2025-12-15" },
  { id: "ds-005", name: "Intraoral Photo Classification", description: "Intraoral photographs annotated for caries detection and periodontal staging", modality: "intraoral", annotationType: "classification", caseCount: 800, status: "in_review", version: 1, frozen: false, reviewers: ["Dr. Kim", "Dr. Patel", "Dr. Chen", "Dr. Müller"], createdAt: "2026-02-01" },
  { id: "ds-006", name: "Occlusogram Reference Set", description: "Archived occlusogram dataset — superseded by v2", modality: "occlusogram", annotationType: "measurements", caseCount: 90, status: "archived", version: 1, frozen: true, reviewers: ["Dr. Hassan"], createdAt: "2024-06-01", approvedAt: "2024-08-01" },
];

const statusConfig: Record<DatasetStatus, { label: string; icon: typeof CheckCircle; color: string }> = {
  draft: { label: "Draft", icon: FileEdit, color: "text-muted-foreground bg-muted/50" },
  in_review: { label: "In Review", icon: Clock, color: "text-warning bg-warning/10" },
  approved: { label: "Approved", icon: CheckCircle, color: "text-success bg-success/10" },
  archived: { label: "Archived", icon: Archive, color: "text-muted-foreground bg-muted/30" },
};

const modalityLabels: Record<string, string> = {
  cephalometric: "Cephalometric X-ray", panoramic: "Panoramic X-ray", cbct: "CBCT Slices",
  facial: "Facial Images", intraoral: "Dental Intraoral", occlusogram: "Occlusogram",
};

const modalityOptions = Object.keys(modalityLabels);
const annotationOptions = ["landmarks", "classification", "segmentation", "measurements"];

export default function ValidationDatasetsPage() {
  const [datasets, setDatasets] = useState<ValidationDataset[]>(INITIAL_DATASETS);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [viewDs, setViewDs] = useState<ValidationDataset | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [moreMenu, setMoreMenu] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ValidationDataset | null>(null);

  // New form
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newModality, setNewModality] = useState("cephalometric");
  const [newAnnotation, setNewAnnotation] = useState("landmarks");

  const filtered = datasets.filter(d => {
    if (filterStatus !== "all" && d.status !== filterStatus) return false;
    if (search && !d.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = {
    all: datasets.length,
    draft: datasets.filter(d => d.status === "draft").length,
    in_review: datasets.filter(d => d.status === "in_review").length,
    approved: datasets.filter(d => d.status === "approved").length,
    archived: datasets.filter(d => d.status === "archived").length,
  };

  const handleNew = () => {
    if (!newName.trim()) { toast.error("Please enter a name"); return; }
    const newDs: ValidationDataset = {
      id: `ds-${String(datasets.length + 1).padStart(3, "0")}`,
      name: newName.trim(), description: newDesc.trim() || "New validation dataset",
      modality: newModality, annotationType: newAnnotation, caseCount: 0,
      status: "draft", version: 1, frozen: false, reviewers: [],
      createdAt: new Date().toISOString().split("T")[0],
    };
    setDatasets(prev => [newDs, ...prev]);
    setShowNew(false); setNewName(""); setNewDesc("");
    toast.success(`Dataset "${newDs.name}" created`);
  };

  const handleDownload = (ds: ValidationDataset) => {
    const content = `Validation Dataset: ${ds.name}\nID: ${ds.id}\nModality: ${modalityLabels[ds.modality]}\nAnnotation: ${ds.annotationType}\nCases: ${ds.caseCount}\nVersion: v${ds.version}\nStatus: ${ds.status}\nFrozen: ${ds.frozen}\nReviewers: ${ds.reviewers.join(", ") || "None"}\nCreated: ${ds.createdAt}\n${ds.approvedAt ? `Approved: ${ds.approvedAt}` : ""}\nDescription: ${ds.description}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${ds.id}_${ds.name.replace(/\s+/g, "_")}.txt`; a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${ds.name}`);
  };

  const handleFreeze = (ds: ValidationDataset) => {
    setDatasets(prev => prev.map(d => d.id === ds.id ? { ...d, frozen: !d.frozen } : d));
    toast.success(`${ds.name} ${ds.frozen ? "unfrozen" : "frozen"}`);
    setMoreMenu(null);
  };

  const handleArchive = (ds: ValidationDataset) => {
    setDatasets(prev => prev.map(d => d.id === ds.id ? { ...d, status: d.status === "archived" ? "draft" : "archived" as DatasetStatus } : d));
    toast.success(`${ds.name} ${ds.status === "archived" ? "restored" : "archived"}`);
    setMoreMenu(null);
  };

  const handleDelete = (ds: ValidationDataset) => {
    setDatasets(prev => prev.filter(d => d.id !== ds.id));
    setConfirmDelete(null); setMoreMenu(null);
    toast.success(`${ds.name} deleted`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Validation Datasets</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage clinical validation datasets, gold standards, and benchmark data</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> New Dataset
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {(["all", "draft", "in_review", "approved", "archived"] as const).map(s => {
          const cfg = s === "all" ? { label: "Total", icon: Database, color: "text-primary bg-primary/10" } : statusConfig[s];
          return (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={cn("stat-card flex items-center gap-3 text-left transition-all", filterStatus === s && "ring-2 ring-primary/30")}>
              <div className={cn("rounded-lg p-2", cfg.color)}><cfg.icon className="h-4 w-4" /></div>
              <div><p className="text-lg font-bold text-foreground">{counts[s]}</p><p className="text-[10px] text-muted-foreground">{cfg.label}</p></div>
            </button>
          );
        })}
      </div>

      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search datasets..." className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="stat-card text-center py-12"><p className="text-sm text-muted-foreground">No datasets found.</p></div>
        ) : filtered.map(ds => {
          const st = statusConfig[ds.status];
          return (
            <div key={ds.id} className="stat-card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="text-sm font-semibold text-foreground truncate">{ds.name}</h3>
                    {ds.frozen && (<span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-medium text-primary"><Lock className="h-2.5 w-2.5" /> Frozen</span>)}
                    <span className={cn("flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-medium", st.color)}><st.icon className="h-2.5 w-2.5" /> {st.label}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{ds.description}</p>
                  <div className="flex items-center gap-4 text-[10px] text-muted-foreground flex-wrap">
                    <span className="font-medium text-foreground">{modalityLabels[ds.modality] || ds.modality}</span>
                    <span>•</span><span>{ds.caseCount} cases</span><span>•</span><span>v{ds.version}</span><span>•</span><span>{ds.annotationType}</span>
                    {ds.reviewers.length > 0 && (<><span>•</span><span className="flex items-center gap-1"><Users className="h-3 w-3" /> {ds.reviewers.length} reviewers</span></>)}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => setViewDs(ds)} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary transition-colors" title="View"><Eye className="h-3.5 w-3.5" /></button>
                  <button onClick={() => handleDownload(ds)} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary transition-colors" title="Export"><Download className="h-3.5 w-3.5" /></button>
                  <div className="relative">
                    <button onClick={() => setMoreMenu(moreMenu === ds.id ? null : ds.id)} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary transition-colors" title="More"><MoreHorizontal className="h-3.5 w-3.5" /></button>
                    {moreMenu === ds.id && (
                      <div className="absolute right-0 top-full mt-1 z-50 w-40 rounded-lg border border-border bg-background shadow-lg p-1">
                        <button onClick={() => handleFreeze(ds)} className="w-full text-left rounded px-3 py-2 text-xs hover:bg-secondary transition-colors flex items-center gap-2">
                          {ds.frozen ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />} {ds.frozen ? "Unfreeze" : "Freeze"}
                        </button>
                        <button onClick={() => handleArchive(ds)} className="w-full text-left rounded px-3 py-2 text-xs hover:bg-secondary transition-colors flex items-center gap-2">
                          <Archive className="h-3 w-3" /> {ds.status === "archived" ? "Restore" : "Archive"}
                        </button>
                        <button onClick={() => { setConfirmDelete(ds); setMoreMenu(null); }} className="w-full text-left rounded px-3 py-2 text-xs hover:bg-destructive/10 text-destructive transition-colors flex items-center gap-2">
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* View Modal */}
      {viewDs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewDs(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{viewDs.name}</h2>
              <button onClick={() => setViewDs(null)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[{ l: "Modality", v: modalityLabels[viewDs.modality] }, { l: "Annotation", v: viewDs.annotationType }, { l: "Cases", v: String(viewDs.caseCount) }, { l: "Version", v: `v${viewDs.version}` }, { l: "Status", v: viewDs.status }, { l: "Frozen", v: viewDs.frozen ? "Yes" : "No" }, { l: "Created", v: viewDs.createdAt }, { l: "Reviewers", v: viewDs.reviewers.join(", ") || "None" }].map(i => (
                <div key={i.l} className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">{i.l}</p><p className="text-sm font-medium text-foreground capitalize">{i.v}</p></div>
              ))}
            </div>
            <div className="rounded-lg border border-border p-3 mb-4"><p className="text-xs text-muted-foreground">Description</p><p className="text-sm text-foreground mt-1">{viewDs.description}</p></div>
            <div className="flex justify-end gap-2">
              <button onClick={() => handleDownload(viewDs)} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"><Download className="h-4 w-4" /> Export</button>
              <button onClick={() => setViewDs(null)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* New Modal */}
      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowNew(false)}>
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">New Dataset</h2>
              <button onClick={() => setShowNew(false)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-foreground mb-1">Name</label><input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Ceph Benchmark v4" className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Description</label><textarea value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Dataset description..." className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none h-20" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium text-foreground mb-1">Modality</label><select value={newModality} onChange={e => setNewModality(e.target.value)} className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring capitalize">{modalityOptions.map(m => <option key={m} value={m}>{modalityLabels[m]}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-foreground mb-1">Annotation Type</label><select value={newAnnotation} onChange={e => setNewAnnotation(e.target.value)} className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring capitalize">{annotationOptions.map(a => <option key={a} value={a}>{a}</option>)}</select></div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowNew(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
              <button onClick={handleNew} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Create</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setConfirmDelete(null)}>
          <div className="w-full max-w-sm rounded-xl border border-border bg-background p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-foreground mb-2">Delete Dataset</h2>
            <p className="text-sm text-muted-foreground mb-4">Delete <span className="font-medium text-foreground">{confirmDelete.name}</span>?</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
              <button onClick={() => handleDelete(confirmDelete)} className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
