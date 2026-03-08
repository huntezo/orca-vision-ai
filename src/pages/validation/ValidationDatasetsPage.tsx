import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Database, Plus, Search, Filter, Lock, Unlock, Eye, MoreHorizontal,
  CheckCircle, Clock, Archive, FileEdit, Users, ChevronRight, Download
} from "lucide-react";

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

const MOCK_DATASETS: ValidationDataset[] = [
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
  cephalometric: "Cephalometric X-ray",
  panoramic: "Panoramic X-ray",
  cbct: "CBCT Slices",
  facial: "Facial Images",
  intraoral: "Dental Intraoral",
  occlusogram: "Occlusogram",
};

export default function ValidationDatasetsPage() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const filtered = MOCK_DATASETS.filter(d => {
    if (filterStatus !== "all" && d.status !== filterStatus) return false;
    if (search && !d.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = {
    all: MOCK_DATASETS.length,
    draft: MOCK_DATASETS.filter(d => d.status === "draft").length,
    in_review: MOCK_DATASETS.filter(d => d.status === "in_review").length,
    approved: MOCK_DATASETS.filter(d => d.status === "approved").length,
    archived: MOCK_DATASETS.filter(d => d.status === "archived").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Validation Datasets</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage clinical validation datasets, gold standards, and benchmark data</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> New Dataset
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {(["all", "draft", "in_review", "approved", "archived"] as const).map(s => {
          const cfg = s === "all" ? { label: "Total", icon: Database, color: "text-primary bg-primary/10" } : statusConfig[s];
          return (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={cn("stat-card flex items-center gap-3 text-left transition-all", filterStatus === s && "ring-2 ring-primary/30")}>
              <div className={cn("rounded-lg p-2", cfg.color)}>
                <cfg.icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{counts[s]}</p>
                <p className="text-[10px] text-muted-foreground">{cfg.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search datasets..." className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
        </div>
      </div>

      {/* Dataset List */}
      <div className="space-y-3">
        {filtered.map(ds => {
          const st = statusConfig[ds.status];
          return (
            <div key={ds.id} className="stat-card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-semibold text-foreground truncate">{ds.name}</h3>
                    {ds.frozen && (
                      <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-medium text-primary">
                        <Lock className="h-2.5 w-2.5" /> Frozen
                      </span>
                    )}
                    <span className={cn("flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-medium", st.color)}>
                      <st.icon className="h-2.5 w-2.5" /> {st.label}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{ds.description}</p>
                  <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
                    <span className="font-medium text-foreground">{modalityLabels[ds.modality] || ds.modality}</span>
                    <span>•</span>
                    <span>{ds.caseCount} cases</span>
                    <span>•</span>
                    <span>v{ds.version}</span>
                    <span>•</span>
                    <span>{ds.annotationType}</span>
                    {ds.reviewers.length > 0 && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {ds.reviewers.length} reviewers</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary transition-colors" title="View">
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary transition-colors" title="Export">
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary transition-colors" title="More">
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
