import { Database, Upload, Search, Filter, Eye, Download, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

const datasets = [
  { id: "DS-001", name: "Lateral Ceph 2025", images: 12540, labeled: 11200, version: "v3.2", status: "active", size: "48.2 GB", created: "2025-06-15" },
  { id: "DS-002", name: "Frontal Ceph Collection", images: 5800, labeled: 4200, version: "v2.1", status: "active", size: "22.1 GB", created: "2025-08-20" },
  { id: "DS-003", name: "Dental Panoramic", images: 8400, labeled: 6100, version: "v1.8", status: "in_review", size: "35.7 GB", created: "2025-10-01" },
  { id: "DS-004", name: "CBCT Landmarks", images: 3200, labeled: 1800, version: "v1.0", status: "labeling", size: "128.4 GB", created: "2026-01-10" },
  { id: "DS-005", name: "TMJ MRI Scans", images: 1200, labeled: 400, version: "v0.5", status: "labeling", size: "45.8 GB", created: "2026-02-15" },
];

const statusStyles: Record<string, { bg: string; text: string }> = {
  active: { bg: "bg-success/10", text: "text-success" },
  in_review: { bg: "bg-warning/10", text: "text-warning" },
  labeling: { bg: "bg-primary/10", text: "text-primary" },
};

export default function DatasetsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Datasets</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage training datasets and annotations</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Upload className="h-4 w-4" /> Upload Dataset
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <Database className="h-5 w-5 mx-auto text-primary" />
          <p className="mt-2 text-2xl font-bold text-foreground">{datasets.length}</p>
          <p className="text-xs text-muted-foreground">Total Datasets</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{datasets.reduce((a, d) => a + d.images, 0).toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Total Images</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{datasets.reduce((a, d) => a + d.labeled, 0).toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Labeled Images</p>
        </div>
        <div className="stat-card text-center">
          <Tag className="h-5 w-5 mx-auto text-warning" />
          <p className="mt-2 text-2xl font-bold text-foreground">{Math.round(datasets.reduce((a, d) => a + d.labeled, 0) / datasets.reduce((a, d) => a + d.images, 0) * 100)}%</p>
          <p className="text-xs text-muted-foreground">Label Coverage</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Search datasets..." className="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <button className="flex items-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
          <Filter className="h-4 w-4" /> Filter
        </button>
      </div>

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
            {datasets.map((ds) => (
              <tr key={ds.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-primary">{ds.id}</td>
                <td className="px-6 py-4 text-sm font-medium text-foreground">{ds.name}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{ds.images.toLocaleString()}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  {ds.labeled.toLocaleString()}
                  <span className="text-xs ml-1">({Math.round(ds.labeled / ds.images * 100)}%)</span>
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
                    <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"><Eye className="h-4 w-4" /></button>
                    <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"><Download className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
