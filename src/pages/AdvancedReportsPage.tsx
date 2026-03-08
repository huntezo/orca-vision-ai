import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { FileText, Download, Eye, Search, Plus, Printer, Archive, X, Trash2, Edit2 } from "lucide-react";
import { toast } from "sonner";

type ReportType = "cephalometric" | "facial" | "occlusogram" | "treatment" | "case_presentation";
type ReportStatus = "draft" | "final" | "archived";

interface Report {
  id: string;
  patient: string;
  type: ReportType;
  model: string;
  date: string;
  status: ReportStatus;
  template: "simple" | "full";
}

const reportTypeLabels: Record<ReportType, string> = {
  cephalometric: "Cephalometric Report",
  facial: "Facial Analysis Report",
  occlusogram: "Occlusogram Report",
  treatment: "Treatment Summary",
  case_presentation: "Case Presentation",
};

const INITIAL_REPORTS: Report[] = [
  { id: "RPT-1042", patient: "Sarah Johnson", type: "cephalometric", model: "ceph-net-v2", date: "2026-03-07", status: "final", template: "full" },
  { id: "RPT-1041", patient: "James Chen", type: "cephalometric", model: "ceph-net-v2", date: "2026-03-05", status: "draft", template: "simple" },
  { id: "RPT-1040", patient: "Sarah Johnson", type: "facial", model: "face-v1", date: "2026-03-06", status: "final", template: "full" },
  { id: "RPT-1039", patient: "Ahmad Hassan", type: "occlusogram", model: "occlu-v1", date: "2026-03-04", status: "final", template: "simple" },
  { id: "RPT-1038", patient: "Maria Garcia", type: "treatment", model: "—", date: "2026-03-03", status: "draft", template: "full" },
  { id: "RPT-1037", patient: "Sarah Johnson", type: "case_presentation", model: "—", date: "2026-03-02", status: "final", template: "full" },
  { id: "RPT-1036", patient: "Fatima Al-Said", type: "cephalometric", model: "ceph-net-v2", date: "2026-02-28", status: "final", template: "simple" },
];

let nextId = 1043;

type ModalMode = null | "view" | "generate";

export default function AdvancedReportsPage() {
  const [reports, setReports] = useState<Report[]>(INITIAL_REPORTS);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<ReportType | "all">("all");
  const [templateFilter, setTemplateFilter] = useState<"all" | "simple" | "full">("all");

  // Modal
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  // Generate form
  const [genForm, setGenForm] = useState({ patient: "", type: "cephalometric" as ReportType, template: "full" as "simple" | "full", notes: "" });

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<Report | null>(null);

  const filtered = reports
    .filter(r => typeFilter === "all" || r.type === typeFilter)
    .filter(r => templateFilter === "all" || r.template === templateFilter)
    .filter(r => r.patient.toLowerCase().includes(search.toLowerCase()) || r.id.toLowerCase().includes(search.toLowerCase()));

  const handleView = useCallback((r: Report) => {
    setSelectedReport(r);
    setModalMode("view");
  }, []);

  const handleDownload = useCallback((r: Report) => {
    const content = [
      `REPORT: ${r.id}`,
      `Patient: ${r.patient}`,
      `Type: ${reportTypeLabels[r.type]}`,
      `Template: ${r.template}`,
      `Model: ${r.model}`,
      `Date: ${r.date}`,
      `Status: ${r.status}`,
      ``,
      `--- Report Content ---`,
      `This is a generated ${reportTypeLabels[r.type]} for ${r.patient}.`,
      `Analysis performed using model ${r.model}.`,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${r.id}_${r.patient.replace(/\s/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded", { description: r.id });
  }, []);

  const handlePrint = useCallback((r: Report) => {
    const w = window.open("", "_blank");
    if (w) {
      w.document.write(`<html><head><title>${r.id} - ${r.patient}</title><style>body{font-family:system-ui;padding:40px;max-width:700px;margin:auto}h1{font-size:20px}h2{font-size:14px;color:#666;margin-top:24px}p{font-size:13px;line-height:1.6}.meta{display:flex;gap:32px;margin:16px 0;font-size:12px;color:#888}.badge{display:inline-block;padding:2px 10px;border-radius:12px;font-size:11px;font-weight:600}</style></head><body>`);
      w.document.write(`<h1>${reportTypeLabels[r.type]}</h1>`);
      w.document.write(`<div class="meta"><span>ID: ${r.id}</span><span>Patient: ${r.patient}</span><span>Date: ${r.date}</span><span>Model: ${r.model}</span></div>`);
      w.document.write(`<h2>Analysis Summary</h2><p>This ${reportTypeLabels[r.type]} was generated for ${r.patient} using ${r.model} on ${r.date}. Template: ${r.template}. Status: ${r.status}.</p>`);
      w.document.write(`</body></html>`);
      w.document.close();
      w.onload = () => w.print();
    }
  }, []);

  const handleArchive = useCallback((r: Report) => {
    if (r.status === "archived") {
      setReports(prev => prev.map(p => p.id === r.id ? { ...p, status: "final" as ReportStatus } : p));
      toast.success("Report restored", { description: `${r.id} status set to Final.` });
    } else {
      setReports(prev => prev.map(p => p.id === r.id ? { ...p, status: "archived" as ReportStatus } : p));
      toast.success("Report archived", { description: r.id });
    }
  }, []);

  const handleDelete = useCallback(() => {
    if (!deleteTarget) return;
    setReports(prev => prev.filter(p => p.id !== deleteTarget.id));
    toast.success("Report deleted", { description: deleteTarget.id });
    setDeleteTarget(null);
    setModalMode(null);
    setSelectedReport(null);
  }, [deleteTarget]);

  const handleGenerate = useCallback(() => {
    if (!genForm.patient.trim()) { toast.error("Patient name is required"); return; }
    const newReport: Report = {
      id: `RPT-${nextId++}`,
      patient: genForm.patient,
      type: genForm.type,
      model: genForm.type === "treatment" || genForm.type === "case_presentation" ? "—" : "ceph-net-v2",
      date: new Date().toISOString().slice(0, 10),
      status: "draft",
      template: genForm.template,
    };
    setReports(prev => [newReport, ...prev]);
    toast.success("Report generated", { description: `${newReport.id} for ${newReport.patient}` });
    setModalMode(null);
    setGenForm({ patient: "", type: "cephalometric", template: "full", notes: "" });
  }, [genForm]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">{reports.length} clinical reports • Cephalometric, Facial, Occlusogram, Treatment, Case Presentation</p>
        </div>
        <button onClick={() => { setGenForm({ patient: "", type: "cephalometric", template: "full", notes: "" }); setModalMode("generate"); }} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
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
            {filtered.length === 0 ? (
              <tr><td colSpan={8} className="px-6 py-12 text-center text-sm text-muted-foreground">No reports match your filters.</td></tr>
            ) : filtered.map(r => (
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
                    <button onClick={() => handleView(r)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="View"><Eye className="h-4 w-4" /></button>
                    <button onClick={() => handleDownload(r)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Download"><Download className="h-4 w-4" /></button>
                    <button onClick={() => handlePrint(r)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Print"><Printer className="h-4 w-4" /></button>
                    <button onClick={() => handleArchive(r)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title={r.status === "archived" ? "Restore" : "Archive"}><Archive className="h-4 w-4" /></button>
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

      {/* ═══ VIEW REPORT MODAL ═══ */}
      {modalMode === "view" && selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setModalMode(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-card shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold text-foreground">{selectedReport.id}</h2>
              <button onClick={() => setModalMode(null)} className="rounded-full p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="px-6 py-5 space-y-3">
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Patient</span><span className="text-sm font-medium text-foreground">{selectedReport.patient}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Type</span><span className="text-sm text-foreground">{reportTypeLabels[selectedReport.type]}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Template</span><span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary capitalize">{selectedReport.template}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Model</span><span className="text-sm font-mono text-foreground">{selectedReport.model}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Date</span><span className="text-sm text-foreground">{selectedReport.date}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Status</span><span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", selectedReport.status === "final" ? "bg-success/10 text-success" : selectedReport.status === "draft" ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground")}>{selectedReport.status}</span></div>
              <div className="border-t border-border pt-3 mt-3">
                <p className="text-xs text-muted-foreground mb-1">Report Summary</p>
                <p className="text-sm text-foreground leading-relaxed">This {reportTypeLabels[selectedReport.type]} was generated for {selectedReport.patient} using the {selectedReport.template} template{selectedReport.model !== "—" ? ` with model ${selectedReport.model}` : ""}.</p>
              </div>
            </div>
            <div className="flex justify-between border-t border-border px-6 py-4">
              <button onClick={() => { setDeleteTarget(selectedReport); }} className="flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
              <div className="flex gap-2">
                <button onClick={() => { handleDownload(selectedReport); }} className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors flex items-center gap-1.5">
                  <Download className="h-3.5 w-3.5" /> Download
                </button>
                <button onClick={() => { handlePrint(selectedReport); }} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity flex items-center gap-1.5">
                  <Printer className="h-3.5 w-3.5" /> Print
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ GENERATE REPORT MODAL ═══ */}
      {modalMode === "generate" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setModalMode(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-card shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold text-foreground">Generate Report</h2>
              <button onClick={() => setModalMode(null)} className="rounded-full p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Patient Name *</label>
                <input value={genForm.patient} onChange={e => setGenForm(f => ({ ...f, patient: e.target.value }))} placeholder="e.g. Sarah Johnson"
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Report Type</label>
                <select value={genForm.type} onChange={e => setGenForm(f => ({ ...f, type: e.target.value as ReportType }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  {Object.entries(reportTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Template</label>
                <div className="flex gap-3 mt-1">
                  {(["simple", "full"] as const).map(t => (
                    <button key={t} onClick={() => setGenForm(f => ({ ...f, template: t }))} className={cn("flex-1 rounded-lg border p-3 text-sm font-medium transition-colors capitalize", genForm.template === t ? "border-primary bg-primary/5 text-primary" : "border-border text-foreground hover:bg-secondary")}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Notes (optional)</label>
                <textarea value={genForm.notes} onChange={e => setGenForm(f => ({ ...f, notes: e.target.value }))} rows={3} placeholder="Additional context..."
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-border px-6 py-4">
              <button onClick={() => setModalMode(null)} className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">Cancel</button>
              <button onClick={handleGenerate} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">Generate</button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ DELETE CONFIRMATION ═══ */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setDeleteTarget(null)}>
          <div className="w-full max-w-sm rounded-xl border border-border bg-card shadow-xl animate-scale-in p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-foreground">Delete Report</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Permanently delete <span className="font-medium text-foreground">{deleteTarget.id}</span> for {deleteTarget.patient}?
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setDeleteTarget(null)} className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">Cancel</button>
              <button onClick={handleDelete} className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground hover:opacity-90 transition-opacity">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
