import { useState, useMemo } from "react";
import { Activity, Download, Eye, Star, CheckCircle, Clock, Upload, X, Search, Filter, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Model {
  id: string;
  name: string;
  version: string;
  type: string;
  accuracy: string;
  size: string;
  status: string;
  deployedTo: string[];
  trainedOn: string;
  lastUpdated: string;
  description?: string;
  framework?: string;
  inputShape?: string;
}

const initialModels: Model[] = [
  { id: "M-001", name: "ceph-net-v2", version: "2.1.0", type: "Landmark Detection", accuracy: "97.2%", size: "245 MB", status: "production", deployedTo: ["Cloud API", "Edge Cairo", "Edge Dubai"], trainedOn: "DS-001", lastUpdated: "2026-02-28", description: "Primary cephalometric landmark detection model for lateral radiographs.", framework: "PyTorch", inputShape: "512×512" },
  { id: "M-002", name: "ceph-net-lite", version: "1.8.0", type: "Landmark Detection", accuracy: "94.5%", size: "82 MB", status: "production", deployedTo: ["Local Inference"], trainedOn: "DS-001", lastUpdated: "2025-12-15", description: "Lightweight model optimized for edge deployment.", framework: "ONNX", inputShape: "256×256" },
  { id: "M-003", name: "dental-det-v1", version: "1.2.0", type: "Object Detection", accuracy: "91.8%", size: "310 MB", status: "production", deployedTo: ["Cloud API"], trainedOn: "DS-003", lastUpdated: "2026-01-20", description: "Dental object detection for panoramic radiographs.", framework: "PyTorch", inputShape: "1024×512" },
  { id: "M-004", name: "cbct-seg-v1", version: "1.0.0", type: "Segmentation", accuracy: "89.4%", size: "520 MB", status: "staging", deployedTo: ["Edge Riyadh"], trainedOn: "DS-004", lastUpdated: "2026-03-01", description: "CBCT volumetric segmentation model.", framework: "TensorFlow", inputShape: "128×128×128" },
  { id: "M-005", name: "ceph-net-v3-exp", version: "3.0.0-beta", type: "Landmark Detection", accuracy: "94.1%", size: "380 MB", status: "experimental", deployedTo: [], trainedOn: "DS-001", lastUpdated: "2026-03-07", description: "Experimental next-gen architecture with attention mechanisms.", framework: "PyTorch", inputShape: "512×512" },
];

const statusStyles: Record<string, { bg: string; text: string }> = {
  production: { bg: "bg-success/10", text: "text-success" },
  staging: { bg: "bg-warning/10", text: "text-warning" },
  experimental: { bg: "bg-primary/10", text: "text-primary" },
  archived: { bg: "bg-muted", text: "text-muted-foreground" },
};

const statusOptions = ["all", "production", "staging", "experimental"];
const typeOptions = ["Landmark Detection", "Object Detection", "Segmentation", "Classification"];
const frameworkOptions = ["PyTorch", "TensorFlow", "ONNX", "TensorRT"];

export default function ModelsPage() {
  const [models, setModels] = useState<Model[]>(initialModels);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewModel, setViewModel] = useState<Model | null>(null);
  const [showRegister, setShowRegister] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Model | null>(null);

  // Register form
  const [newName, setNewName] = useState("");
  const [newVersion, setNewVersion] = useState("1.0.0");
  const [newType, setNewType] = useState("Landmark Detection");
  const [newFramework, setNewFramework] = useState("PyTorch");
  const [newDataset, setNewDataset] = useState("DS-001");
  const [newFile, setNewFile] = useState<File | null>(null);

  const filtered = useMemo(() => {
    return models.filter((m) => {
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) || m.type.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || m.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [models, search, statusFilter]);

  const bestAccuracy = useMemo(() => {
    const accs = models.map((m) => parseFloat(m.accuracy)).filter((a) => !isNaN(a));
    return accs.length > 0 ? `${Math.max(...accs)}%` : "-";
  }, [models]);

  const handleDownload = (model: Model) => {
    const content = `Model Export: ${model.name}\nVersion: v${model.version}\nType: ${model.type}\nAccuracy: ${model.accuracy}\nSize: ${model.size}\nFramework: ${model.framework || "N/A"}\nInput Shape: ${model.inputShape || "N/A"}\nStatus: ${model.status}\nTrained On: ${model.trainedOn}\nDeployed To: ${model.deployedTo.join(", ") || "Not deployed"}\nLast Updated: ${model.lastUpdated}\nDescription: ${model.description || "N/A"}\n\nExported at: ${new Date().toISOString()}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${model.name}_v${model.version}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded metadata for ${model.name}`);
  };

  const handleRegister = () => {
    if (!newName.trim()) { toast.error("Please enter a model name"); return; }
    const newId = `M-${String(models.length + 1).padStart(3, "0")}`;
    const newModel: Model = {
      id: newId, name: newName.trim(), version: newVersion, type: newType,
      accuracy: "-", size: newFile ? `${(newFile.size / (1024 * 1024)).toFixed(0)} MB` : "0 MB",
      status: "experimental", deployedTo: [], trainedOn: newDataset,
      lastUpdated: new Date().toISOString().split("T")[0],
      description: `Registered model: ${newName.trim()}`, framework: newFramework, inputShape: "512×512",
    };
    setModels((prev) => [...prev, newModel]);
    setShowRegister(false);
    setNewName(""); setNewFile(null);
    toast.success(`Model "${newModel.name}" registered successfully`);
  };

  const handleDelete = (model: Model) => {
    setModels((prev) => prev.filter((m) => m.id !== model.id));
    setConfirmDelete(null);
    if (viewModel?.id === model.id) setViewModel(null);
    toast.success(`Model ${model.name} deleted`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Models</h1>
          <p className="text-sm text-muted-foreground mt-1">AI model registry and deployment management</p>
        </div>
        <button onClick={() => setShowRegister(true)} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Upload className="h-4 w-4" /> Register Model
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <Activity className="h-5 w-5 mx-auto text-primary" />
          <p className="mt-2 text-2xl font-bold text-foreground">{models.length}</p>
          <p className="text-xs text-muted-foreground">Total Models</p>
        </div>
        <div className="stat-card text-center">
          <CheckCircle className="h-5 w-5 mx-auto text-success" />
          <p className="mt-2 text-2xl font-bold text-foreground">{models.filter((m) => m.status === "production").length}</p>
          <p className="text-xs text-muted-foreground">In Production</p>
        </div>
        <div className="stat-card text-center">
          <Star className="h-5 w-5 mx-auto text-warning" />
          <p className="mt-2 text-2xl font-bold text-foreground">{bestAccuracy}</p>
          <p className="text-xs text-muted-foreground">Best Accuracy</p>
        </div>
        <div className="stat-card text-center">
          <Clock className="h-5 w-5 mx-auto text-muted-foreground" />
          <p className="mt-2 text-2xl font-bold text-foreground">{models.filter((m) => m.status === "experimental").length}</p>
          <p className="text-xs text-muted-foreground">Experimental</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Search models..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="flex items-center gap-1.5">
          {statusOptions.map((opt) => (
            <button key={opt} onClick={() => setStatusFilter(opt)}
              className={cn("rounded-full px-3 py-1.5 text-xs font-medium capitalize border transition-colors",
                statusFilter === opt ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-secondary")}>
              {opt === "all" ? "All" : opt}
            </button>
          ))}
        </div>
      </div>

      {/* Model Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="stat-card text-center py-12">
            <p className="text-sm text-muted-foreground">No models found matching your criteria.</p>
          </div>
        ) : filtered.map((model) => (
          <div key={model.id} className="stat-card">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">{model.name}</h3>
                  <span className="text-xs text-muted-foreground font-mono">v{model.version}</span>
                  <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize", statusStyles[model.status]?.bg, statusStyles[model.status]?.text)}>
                    {model.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{model.type} • {model.size} • Trained on {model.trainedOn}</p>
                <div className="mt-3 flex items-center gap-6">
                  <div><p className="text-xs text-muted-foreground">Accuracy</p><p className="text-sm font-bold text-foreground">{model.accuracy}</p></div>
                  <div><p className="text-xs text-muted-foreground">Last Updated</p><p className="text-sm font-medium text-foreground">{model.lastUpdated}</p></div>
                  <div>
                    <p className="text-xs text-muted-foreground">Deployed To</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      {model.deployedTo.length > 0 ? model.deployedTo.map((d) => (
                        <span key={d} className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-foreground">{d}</span>
                      )) : <span className="text-xs text-muted-foreground">Not deployed</span>}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setViewModel(model)} className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" title="View details"><Eye className="h-4 w-4" /></button>
                <button onClick={() => handleDownload(model)} className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" title="Download"><Download className="h-4 w-4" /></button>
                <button onClick={() => setConfirmDelete(model)} className="rounded-lg p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" title="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* View Modal */}
      {viewModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewModel(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{viewModel.name} <span className="text-sm font-normal text-muted-foreground font-mono">v{viewModel.version}</span></h2>
              <button onClick={() => setViewModel(null)} className="rounded p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: "Type", value: viewModel.type },
                { label: "Framework", value: viewModel.framework || "-" },
                { label: "Accuracy", value: viewModel.accuracy },
                { label: "Size", value: viewModel.size },
                { label: "Input Shape", value: viewModel.inputShape || "-" },
                { label: "Trained On", value: viewModel.trainedOn },
                { label: "Last Updated", value: viewModel.lastUpdated },
                { label: "ID", value: viewModel.id },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-medium text-foreground">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-border p-3 mb-3">
              <p className="text-xs text-muted-foreground">Status</p>
              <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize mt-1", statusStyles[viewModel.status]?.bg, statusStyles[viewModel.status]?.text)}>{viewModel.status}</span>
            </div>
            <div className="rounded-lg border border-border p-3 mb-3">
              <p className="text-xs text-muted-foreground">Deployed To</p>
              <div className="flex items-center gap-1 mt-1 flex-wrap">
                {viewModel.deployedTo.length > 0 ? viewModel.deployedTo.map((d) => (
                  <span key={d} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-foreground">{d}</span>
                )) : <span className="text-xs text-muted-foreground">Not deployed</span>}
              </div>
            </div>
            <div className="rounded-lg border border-border p-3 mb-4">
              <p className="text-xs text-muted-foreground">Description</p>
              <p className="text-sm text-foreground mt-1">{viewModel.description || "No description available."}</p>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => handleDownload(viewModel)} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                <Download className="h-4 w-4" /> Download
              </button>
              <button onClick={() => setViewModel(null)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Register Modal */}
      {showRegister && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowRegister(false)}>
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">Register Model</h2>
              <button onClick={() => setShowRegister(false)} className="rounded p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Model Name</label>
                <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. ceph-net-v4"
                  className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Version</label>
                  <input type="text" value={newVersion} onChange={(e) => setNewVersion(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Type</label>
                  <select value={newType} onChange={(e) => setNewType(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {typeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Framework</label>
                  <select value={newFramework} onChange={(e) => setNewFramework(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {frameworkOptions.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Dataset</label>
                  <select value={newDataset} onChange={(e) => setNewDataset(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {["DS-001","DS-002","DS-003","DS-004","DS-005"].map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Model File</label>
                <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-input rounded-lg cursor-pointer hover:bg-secondary/30 transition-colors">
                  {newFile ? (
                    <div className="flex items-center gap-2 text-sm text-foreground"><CheckCircle className="h-5 w-5 text-success" />{newFile.name}</div>
                  ) : (
                    <div className="flex flex-col items-center text-muted-foreground"><Upload className="h-6 w-6 mb-1" /><p className="text-xs">Click to upload model weights</p></div>
                  )}
                  <input type="file" className="hidden" onChange={(e) => setNewFile(e.target.files?.[0] || null)} />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowRegister(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">Cancel</button>
              <button onClick={handleRegister} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">Register</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setConfirmDelete(null)}>
          <div className="w-full max-w-sm rounded-xl border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-foreground mb-2">Delete Model</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Are you sure you want to delete <span className="font-medium text-foreground">{confirmDelete.name} v{confirmDelete.version}</span>? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">Cancel</button>
              <button onClick={() => handleDelete(confirmDelete)} className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground hover:opacity-90 transition-opacity">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
