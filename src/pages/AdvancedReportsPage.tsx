import { useState } from "react";
import { cn } from "@/lib/utils";
import { FileText, Download, Eye, Search, Filter, Plus, Printer, Archive, ChevronDown } from "lucide-react";

type ReportType = "cephalometric" | "facial" | "occlusogram" | "treatment" | "case_presentation";

interface Report {
  id: string;
  patient: string;
  type: ReportType;
  model: string;
  date: string;
  status: "draft" | "final" | "archived";
  template: "simple" | "full";
}

const reportTypeLabels: Record<ReportType, string> = {
  cephalometric: "Cephalometric Report",
  facial: "Facial Analysis Report",
  occlusogram: "Occlusogram Report",
  treatment: "Treatment Summary",
  case_presentation: "Case Presentation",
};

const reports: Report[] = [
  { id: "RPT-1042", patient: "Sarah Johnson", type: "cephalometric", model: "ceph-net-v2", date: "2026-03-07", status: "final", template: "full" },
  { id: "RPT-1041", patient: "James Chen", type: "cephalometric", model: "ceph-net-v2", date: "2026-03-05", status: "draft", template: "simple" },
  { id: "RPT-1040", patient: "Sarah Johnson", type: "facial", model: "face-v1", date: "2026-03-06", status: "final", template: "full" },
  { id: "RPT-1039", patient: "Ahmad Hassan", type: "occlusogram", model: "occlu-v1", date: "2026-03-04", status: "final", template: "simple" },
  { id: "RPT-1038", patient: "Maria Garcia", type: "treatment", model: "—", date: "2026-03-03", status: "draft", template: "full" },
  { id: "RPT-1037", patient: "Sarah Johnson", type: "case_presentation", model: "—", date: "2026-03-02", status: "final", template: "full" },
  { id: "RPT-1036", patient: "Fatima Al-Said", type: "cephalometric", model: "ceph-net-v2", date: "2026-02-28", status: "archived", template: "simple" },
];

export default function AdvancedReportsPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<ReportType | "all">("all");
  const [templateFilter, setTemplateFilter] = useState<"all" | "simple" | "full">("all");

  const filtered = reports
    .filter(r => typeFilter === "all" || r.type === typeFilter)
    .filter(r => templateFilter === "all" || r.template === templateFilter)
    .filter(r => r.patient.toLowerCase().includes(search.toLowerCase()) || r.id.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">{reports.length} clinical reports • Cephalometric, Facial, Occlusogram, Treatment, Case Presentation</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> Generate Report
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Search reports..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="flex items-center gap-1">
          {(["all", "cephalometric", "facial", "occlusogram", "treatment", "case_presentation"] as const).map(t => (
            <button key={t} onClick={() => setTypeFilter(t)} className={cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", typeFilter === t ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80")}>
              {t === "all" ? "All" : reportTypeLabels[t]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 ml-auto">
          {(["all", "simple", "full"] as const).map(t => (
            <button key={t} onClick={() => setTemplateFilter(t)} className={cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", templateFilter === t ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80")}>
              {t === "all" ? "All Templates" : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="stat-card p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Report ID</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Patient</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Type</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Template</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Model</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Date</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Status</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-primary">{r.id}</td>
                <td className="px-6 py-4 text-sm font-medium text-foreground">{r.patient}</td>
                <td className="px-6 py-4">
                  <span className="text-xs font-medium text-foreground">{reportTypeLabels[r.type]}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium capitalize", r.template === "full" ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground")}>{r.template}</span>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground font-mono">{r.model}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{r.date}</td>
                <td className="px-6 py-4">
                  <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                    r.status === "final" ? "bg-success/10 text-success" : r.status === "draft" ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground"
                  )}>{r.status}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="View"><Eye className="h-4 w-4" /></button>
                    <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Download"><Download className="h-4 w-4" /></button>
                    <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Print"><Printer className="h-4 w-4" /></button>
                    <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Archive"><Archive className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Report includes info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          { title: "Cephalometric Report", items: ["Measurements table", "Skeletal/dental/soft tissue analysis", "Diagnosis summary", "AI model version", "Disclaimer"] },
          { title: "Case Presentation Report", items: ["Patient demographics", "Clinical photos", "Radiographic findings", "Treatment plan", "Prognosis"] },
          { title: "Treatment Summary", items: ["Problem list", "Treatment objectives", "Mechanics plan", "Expected outcomes", "Timeline"] },
        ].map(info => (
          <div key={info.title} className="stat-card">
            <h4 className="text-xs font-semibold text-foreground mb-2">{info.title}</h4>
            <ul className="space-y-1">
              {info.items.map(item => (
                <li key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FileText className="h-2.5 w-2.5 shrink-0" /> {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
