import { FileText, Download, Eye, Search, Filter, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const reports = [
  { id: "RPT-1042", patient: "Sarah Johnson", type: "Cephalometric Analysis", model: "ceph-net-v2", date: "2026-03-05", status: "final" },
  { id: "RPT-1041", patient: "James Chen", type: "Dental Panoramic", model: "dental-det-v1", date: "2026-03-04", status: "draft" },
  { id: "RPT-1040", patient: "Maria Garcia", type: "Cephalometric Analysis", model: "ceph-net-v2", date: "2026-03-03", status: "final" },
  { id: "RPT-1039", patient: "Ahmad Hassan", type: "CBCT Analysis", model: "cbct-seg-v1", date: "2026-03-01", status: "final" },
  { id: "RPT-1038", patient: "Fatima Al-Said", type: "Cephalometric Analysis", model: "ceph-net-v2", date: "2026-02-28", status: "draft" },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-generated clinical reports</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> Generate Report
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Search reports..." className="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <button className="flex items-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
          <Filter className="h-4 w-4" /> Filter
        </button>
      </div>

      <div className="stat-card p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Report ID</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Patient</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Type</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Model</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Date</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Status</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-primary">{r.id}</td>
                <td className="px-6 py-4 text-sm font-medium text-foreground">{r.patient}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{r.type}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground font-mono">{r.model}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{r.date}</td>
                <td className="px-6 py-4">
                  <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                    r.status === "final" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                  )}>{r.status}</span>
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
