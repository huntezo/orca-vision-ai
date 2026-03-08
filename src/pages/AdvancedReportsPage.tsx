import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { FileText, Download, Eye, Search, Plus, Printer, Archive, X, Trash2, Edit2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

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
  const { t } = useLanguage();
  const [reports, setReports] = useState<Report[]>(INITIAL_REPORTS);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<ReportType | "all">("all");
  const [templateFilter, setTemplateFilter] = useState<"all" | "simple" | "full">("all");
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [genForm, setGenForm] = useState({ patient: "", type: "cephalometric" as ReportType, template: "full" as "simple" | "full", notes: "" });
  const [deleteTarget, setDeleteTarget] = useState<Report | null>(null);

  const reportTypeLabels: Record<ReportType, string> = {
    cephalometric: t("cephalometric_report"),
    facial: t("facial_analysis_report"),
    occlusogram: t("occlusogram_report"),
    treatment: t("treatment_summary_report"),
    case_presentation: t("case_presentation_report"),
  };

  const filtered = reports
    .filter(r => typeFilter === "all" || r.type === typeFilter)
    .filter(r => templateFilter === "all" || r.template === templateFilter)
    .filter(r => r.patient.toLowerCase().includes(search.toLowerCase()) || r.id.toLowerCase().includes(search.toLowerCase()));

  const handleView = useCallback((r: Report) => { setSelectedReport(r); setModalMode("view"); }, []);

  const handleDownload = useCallback((r: Report) => {
    const content = [`REPORT: ${r.id}`, `Patient: ${r.patient}`, `Type: ${r.type}`, `Template: ${r.template}`, `Model: ${r.model}`, `Date: ${r.date}`, `Status: ${r.status}`].join("\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${r.id}_${r.patient.replace(/\s/g, "_")}.txt`; a.click();
    URL.revokeObjectURL(url);
    toast.success(t("report_downloaded"), { description: r.id });
  }, [t]);

  const handlePrint = useCallback((r: Report) => {
    const w = window.open("", "_blank");
    if (w) {
      w.document.write(`<html><head><title>${r.id} - ${r.patient}</title><style>body{font-family:system-ui;padding:40px;max-width:700px;margin:auto}h1{font-size:20px}h2{font-size:14px;color:#666;margin-top:24px}p{font-size:13px;line-height:1.6}.meta{display:flex;gap:32px;margin:16px 0;font-size:12px;color:#888}</style></head><body>`);
      w.document.write(`<h1>${r.type}</h1><div class="meta"><span>ID: ${r.id}</span><span>Patient: ${r.patient}</span><span>Date: ${r.date}</span><span>Model: ${r.model}</span></div></body></html>`);
      w.document.close();
      w.onload = () => w.print();
    }
  }, []);

  const handleArchive = useCallback((r: Report) => {
    if (r.status === "archived") {
      setReports(prev => prev.map(p => p.id === r.id ? { ...p, status: "final" as ReportStatus } : p));
      toast.success(t("report_restored"));
    } else {
      setReports(prev => prev.map(p => p.id === r.id ? { ...p, status: "archived" as ReportStatus } : p));
      toast.success(t("report_archived"), { description: r.id });
    }
  }, [t]);

  const handleDelete = useCallback(() => {
    if (!deleteTarget) return;
    setReports(prev => prev.filter(p => p.id !== deleteTarget.id));
    toast.success(t("report_deleted"), { description: deleteTarget.id });
    setDeleteTarget(null); setModalMode(null); setSelectedReport(null);
  }, [deleteTarget, t]);

  const handleGenerate = useCallback(() => {
    if (!genForm.patient.trim()) { toast.error(t("patient_name_required")); return; }
    const newReport: Report = {
      id: `RPT-${nextId++}`, patient: genForm.patient, type: genForm.type,
      model: genForm.type === "treatment" || genForm.type === "case_presentation" ? "—" : "ceph-net-v2",
      date: new Date().toISOString().slice(0, 10), status: "draft", template: genForm.template,
    };
    setReports(prev => [newReport, ...prev]);
    toast.success(t("report_generated"), { description: `${newReport.id}` });
    setModalMode(null); setGenForm({ patient: "", type: "cephalometric", template: "full", notes: "" });
  }, [genForm, t]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("reports_title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{reports.length} {t("adv_reports_subtitle")}</p>
        </div>
        <button onClick={() => { setGenForm({ patient: "", type: "cephalometric", template: "full", notes: "" }); setModalMode("generate"); }} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> {t("generate_report")}
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder={t("search_reports")} value={search} onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2.5 ps-10 pe-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="flex items-center gap-1">
          {(["all", "cephalometric", "facial", "occlusogram", "treatment", "case_presentation"] as const).map(tp => (
            <button key={tp} onClick={() => setTypeFilter(tp)} className={cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", typeFilter === tp ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80")}>
              {tp === "all" ? t("all") : reportTypeLabels[tp]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 ms-auto">
          {(["all", "simple", "full"] as const).map(tp => (
            <button key={tp} onClick={() => setTemplateFilter(tp)} className={cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", templateFilter === tp ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80")}>
              {tp === "all" ? t("all_templates") : t(tp)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="stat-card p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("report_id")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("patient")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("type")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("template")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("model")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("date")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("status")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} className="px-6 py-12 text-center text-sm text-muted-foreground">{t("no_reports_found")}</td></tr>
            ) : filtered.map(r => (
              <tr key={r.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-primary">{r.id}</td>
                <td className="px-6 py-4 text-sm font-medium text-foreground">{r.patient}</td>
                <td className="px-6 py-4"><span className="text-xs font-medium text-foreground">{reportTypeLabels[r.type]}</span></td>
                <td className="px-6 py-4"><span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium capitalize", r.template === "full" ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground")}>{t(r.template)}</span></td>
                <td className="px-6 py-4 text-sm text-muted-foreground font-mono">{r.model}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{r.date}</td>
                <td className="px-6 py-4"><span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", r.status === "final" ? "bg-success/10 text-success" : r.status === "draft" ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground")}>{t(r.status)}</span></td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleView(r)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title={t("view")}><Eye className="h-4 w-4" /></button>
                    <button onClick={() => handleDownload(r)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title={t("download")}><Download className="h-4 w-4" /></button>
                    <button onClick={() => handlePrint(r)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title={t("print")}><Printer className="h-4 w-4" /></button>
                    <button onClick={() => handleArchive(r)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title={r.status === "archived" ? t("restore") : t("archive")}><Archive className="h-4 w-4" /></button>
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
          { title: t("cephalometric_report"), items: [t("measurements_table"), t("skeletal_dental_analysis"), t("diagnosis_summary"), t("ai_model_version"), t("disclaimer")] },
          { title: t("case_presentation_report"), items: [t("patient_demographics"), t("clinical_photos"), t("radiographic_findings"), t("treatment_plan"), t("prognosis")] },
          { title: t("treatment_summary_report"), items: [t("problem_list"), t("treatment_objectives"), t("mechanics_plan"), t("expected_outcomes"), t("timeline")] },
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
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("patient")}</span><span className="text-sm font-medium text-foreground">{selectedReport.patient}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("type")}</span><span className="text-sm text-foreground">{reportTypeLabels[selectedReport.type]}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("template")}</span><span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary capitalize">{t(selectedReport.template)}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("model")}</span><span className="text-sm font-mono text-foreground">{selectedReport.model}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("date")}</span><span className="text-sm text-foreground">{selectedReport.date}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("status")}</span><span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", selectedReport.status === "final" ? "bg-success/10 text-success" : selectedReport.status === "draft" ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground")}>{t(selectedReport.status)}</span></div>
              <div className="border-t border-border pt-3 mt-3">
                <p className="text-xs text-muted-foreground mb-1">{t("report_summary")}</p>
                <p className="text-sm text-foreground leading-relaxed">{reportTypeLabels[selectedReport.type]} — {selectedReport.patient}</p>
              </div>
            </div>
            <div className="flex justify-between border-t border-border px-6 py-4">
              <button onClick={() => { setDeleteTarget(selectedReport); }} className="flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
                <Trash2 className="h-3.5 w-3.5" /> {t("delete")}
              </button>
              <div className="flex gap-2">
                <button onClick={() => { handleDownload(selectedReport); }} className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors flex items-center gap-1.5">
                  <Download className="h-3.5 w-3.5" /> {t("download")}
                </button>
                <button onClick={() => { handlePrint(selectedReport); }} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity flex items-center gap-1.5">
                  <Printer className="h-3.5 w-3.5" /> {t("print")}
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
              <h2 className="text-lg font-semibold text-foreground">{t("generate_report")}</h2>
              <button onClick={() => setModalMode(null)} className="rounded-full p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground">{t("patient_name")} *</label>
                <input value={genForm.patient} onChange={e => setGenForm(f => ({ ...f, patient: e.target.value }))} placeholder="e.g. Sarah Johnson"
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">{t("report_type")}</label>
                <select value={genForm.type} onChange={e => setGenForm(f => ({ ...f, type: e.target.value as ReportType }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  {Object.entries(reportTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">{t("template")}</label>
                <div className="flex gap-3 mt-1">
                  {(["simple", "full"] as const).map(tp => (
                    <button key={tp} onClick={() => setGenForm(f => ({ ...f, template: tp }))} className={cn("flex-1 rounded-lg border p-3 text-sm font-medium transition-colors capitalize", genForm.template === tp ? "border-primary bg-primary/5 text-primary" : "border-border text-foreground hover:bg-secondary")}>
                      {t(tp)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">{t("notes")}</label>
                <textarea value={genForm.notes} onChange={e => setGenForm(f => ({ ...f, notes: e.target.value }))} rows={3} placeholder="..."
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-border px-6 py-4">
              <button onClick={() => setModalMode(null)} className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">{t("cancel")}</button>
              <button onClick={handleGenerate} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">{t("generate_report")}</button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ DELETE CONFIRMATION ═══ */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setDeleteTarget(null)}>
          <div className="w-full max-w-sm rounded-xl border border-border bg-card shadow-xl animate-scale-in p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-foreground">{t("delete_patient")}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("delete_confirm")} <span className="font-medium text-foreground">{deleteTarget.id}</span>?
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setDeleteTarget(null)} className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">{t("cancel")}</button>
              <button onClick={handleDelete} className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground hover:opacity-90 transition-opacity">{t("delete")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}