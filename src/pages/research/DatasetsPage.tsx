import { useState, useMemo } from "react";
import { Database, Upload, Search, Filter, Eye, Download, Tag, X, FileText, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Dataset {
  id: string;
  name: string;
  images: number;
  labeled: number;
  version: string;
  status: string;
  size: string;
  created: string;
  description?: string;
}

const initialDatasets: Dataset[] = [
  { id: "DS-001", name: "Lateral Ceph 2025", images: 12540, labeled: 11200, version: "v3.2", status: "active", size: "48.2 GB", created: "2025-06-15", description: "High-resolution lateral cephalometric radiographs collected from multiple orthodontic clinics." },
  { id: "DS-002", name: "Frontal Ceph Collection", images: 5800, labeled: 4200, version: "v2.1", status: "active", size: "22.1 GB", created: "2025-08-20", description: "Frontal (PA) cephalometric images for facial symmetry analysis." },
  { id: "DS-003", name: "Dental Panoramic", images: 8400, labeled: 6100, version: "v1.8", status: "in_review", size: "35.7 GB", created: "2025-10-01", description: "Panoramic dental radiographs annotated for tooth detection and numbering." },
  { id: "DS-004", name: "CBCT Landmarks", images: 3200, labeled: 1800, version: "v1.0", status: "labeling", size: "128.4 GB", created: "2026-01-10", description: "3D CBCT volumes with landmark annotations for volumetric analysis." },
  { id: "DS-005", name: "TMJ MRI Scans", images: 1200, labeled: 400, version: "v0.5", status: "labeling", size: "45.8 GB", created: "2026-02-15", description: "MRI scans focused on temporomandibular joint morphology." },
];

const statusStyles: Record<string, { bg: string; text: string }> = {
  active: { bg: "bg-success/10", text: "text-success" },
  in_review: { bg: "bg-warning/10", text: "text-warning" },
  labeling: { bg: "bg-primary/10", text: "text-primary" },
};

const statusOptions = ["all", "active", "in_review", "labeling"];

export default function DatasetsPage() {
  const [datasets, setDatasets] = useState<Dataset[]>(initialDatasets);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showFilter, setShowFilter] = useState(false);
  const [viewDataset, setViewDataset] = useState<Dataset | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadName, setUploadName] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const filtered = useMemo(() => {
    return datasets.filter((ds) => {
      const matchSearch =
        ds.name.toLowerCase().includes(search.toLowerCase()) ||
        ds.id.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || ds.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [datasets, search, statusFilter]);

  const totalImages = filtered.reduce((a, d) => a + d.images, 0);
  const totalLabeled = filtered.reduce((a, d) => a + d.labeled, 0);
  const coverage = totalImages > 0 ? Math.round((totalLabeled / totalImages) * 100) : 0;

  const handleDownload = (ds: Dataset) => {
    const content = `Dataset Export: ${ds.name}\nID: ${ds.id}\nVersion: ${ds.version}\nStatus: ${ds.status}\nImages: ${ds.images}\nLabeled: ${ds.labeled}\nSize: ${ds.size}\nCreated: ${ds.created}\nDescription: ${ds.description || "N/A"}\n\nExported at: ${new Date().toISOString()}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ds.id}_${ds.name.replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded metadata for ${ds.name}`);
  };

  const handleUpload = () => {
    if (!uploadName.trim()) {
      toast.error("Please enter a dataset name");
      return;
    }
    const newId = `DS-${String(datasets.length + 1).padStart(3, "0")}`;
    const newDs: Dataset = {
      id: newId,
      name: uploadName.trim(),
      images: uploadFile ? Math.floor(Math.random() * 5000) + 500 : 0,
      labeled: 0,
      version: "v1.0",
      status: "labeling",
      size: uploadFile ? `${(uploadFile.size / (1024 * 1024 * 1024)).toFixed(1)} GB` : "0 GB",
      created: new Date().toISOString().split("T")[0],
      description: `Uploaded dataset: ${uploadName.trim()}`,
    };
    setDatasets((prev) => [...prev, newDs]);
    setShowUpload(false);
    setUploadName("");
    setUploadFile(null);
    toast.success(`Dataset "${newDs.name}" uploaded successfully`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Datasets</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage training datasets and annotations</p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
        >
          <Upload className="h-4 w-4" /> Upload Dataset
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <Database className="h-5 w-5 mx-auto text-primary" />
          <p className="mt-2 text-2xl font-bold text-foreground">{filtered.length}</p>
          <p className="text-xs text-muted-foreground">Total Datasets</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{totalImages.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Total Images</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{totalLabeled.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Labeled Images</p>
        </div>
        <div className="stat-card text-center">
          <Tag className="h-5 w-5 mx-auto text-warning" />
          <p className="mt-2 text-2xl font-bold text-foreground">{coverage}%</p>
          <p className="text-xs text-muted-foreground">Label Coverage</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search datasets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="relative">
          <button
            onClick={() => setShowFilter(!showFilter)}
            className={cn(
              "flex items-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors",
              statusFilter !== "all" && "border-primary text-primary"
            )}
          >
            <Filter className="h-4 w-4" /> Filter
            {statusFilter !== "all" && (
              <span className="ml-1 rounded-full bg-primary/10 px-1.5 py-0.5 text-xs text-primary">1</span>
            )}
          </button>
          {showFilter && (
            <div className="absolute right-0 top-full mt-2 z-50 w-48 rounded-lg border border-border bg-background p-2 shadow-lg">
              <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">Status</p>
              {statusOptions.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    setStatusFilter(opt);
                    setShowFilter(false);
                  }}
                  className={cn(
                    "w-full rounded px-3 py-2 text-left text-sm capitalize hover:bg-secondary transition-colors",
                    statusFilter === opt && "bg-primary/10 text-primary font-medium"
                  )}
                >
                  {opt === "all" ? "All Statuses" : opt.replace("_", " ")}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="stat-card overflow-hidden p-0">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">ID</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Name</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Images</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Labeled</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Size</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Version</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Status</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-sm text-muted-foreground">
                  No datasets found matching your search.
                </td>
              </tr>
            ) : (
              filtered.map((ds) => (
                <tr key={ds.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-primary">{ds.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{ds.name}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{ds.images.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {ds.labeled.toLocaleString()}
                    <span className="text-xs ml-1">({Math.round((ds.labeled / ds.images) * 100)}%)</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{ds.size}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{ds.version}</td>
                  <td className="px-6 py-4">
                    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", statusStyles[ds.status]?.bg, statusStyles[ds.status]?.text)}>
                      {ds.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setViewDataset(ds)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="View details">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDownload(ds)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Download">
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* View Modal */}
      {viewDataset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewDataset(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{viewDataset.name}</h2>
              <button onClick={() => setViewDataset(null)} className="rounded p-1 hover:bg-secondary transition-colors">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground">ID</p>
                  <p className="text-sm font-medium text-foreground">{viewDataset.id}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground">Version</p>
                  <p className="text-sm font-medium text-foreground">{viewDataset.version}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground">Images</p>
                  <p className="text-sm font-medium text-foreground">{viewDataset.images.toLocaleString()}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground">Labeled</p>
                  <p className="text-sm font-medium text-foreground">{viewDataset.labeled.toLocaleString()} ({Math.round((viewDataset.labeled / viewDataset.images) * 100)}%)</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground">Size</p>
                  <p className="text-sm font-medium text-foreground">{viewDataset.size}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-sm font-medium text-foreground">{viewDataset.created}</p>
                </div>
              </div>
              <div className="rounded-lg border border-border p-3">
                <p className="text-xs text-muted-foreground">Status</p>
                <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize mt-1", statusStyles[viewDataset.status]?.bg, statusStyles[viewDataset.status]?.text)}>
                  {viewDataset.status.replace("_", " ")}
                </span>
              </div>
              <div className="rounded-lg border border-border p-3">
                <p className="text-xs text-muted-foreground">Description</p>
                <p className="text-sm text-foreground mt-1">{viewDataset.description || "No description available."}</p>
              </div>
              {/* Label progress bar */}
              <div className="rounded-lg border border-border p-3">
                <p className="text-xs text-muted-foreground mb-2">Label Progress</p>
                <div className="w-full bg-secondary rounded-full h-2.5">
                  <div
                    className="bg-primary h-2.5 rounded-full transition-all"
                    style={{ width: `${Math.round((viewDataset.labeled / viewDataset.images) * 100)}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">{Math.round((viewDataset.labeled / viewDataset.images) * 100)}% complete</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => { handleDownload(viewDataset); }} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                <Download className="h-4 w-4" /> Download
              </button>
              <button onClick={() => setViewDataset(null)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowUpload(false)}>
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">Upload Dataset</h2>
              <button onClick={() => setShowUpload(false)} className="rounded p-1 hover:bg-secondary transition-colors">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Dataset Name</label>
                <input
                  type="text"
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  placeholder="e.g. Lateral Ceph 2026"
                  className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Dataset File</label>
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-input rounded-lg cursor-pointer hover:bg-secondary/30 transition-colors">
                  {uploadFile ? (
                    <div className="flex items-center gap-2 text-sm text-foreground">
                      <CheckCircle className="h-5 w-5 text-success" />
                      {uploadFile.name}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-muted-foreground">
                      <Upload className="h-8 w-8 mb-2" />
                      <p className="text-sm">Click to select file</p>
                      <p className="text-xs mt-1">ZIP, TAR, or folder</p>
                    </div>
                  )}
                  <input type="file" className="hidden" onChange={(e) => setUploadFile(e.target.files?.[0] || null)} />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowUpload(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                Cancel
              </button>
              <button onClick={handleUpload} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                Upload
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
