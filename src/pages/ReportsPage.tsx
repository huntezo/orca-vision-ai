import { FileText, Download, Eye, Search, Filter, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

const reports = [
  { id: "RPT-1042", patient: "Sarah Johnson", type: "Cephalometric Analysis", model: "ceph-net-v2", date: "2026-03-05", status: "final" },
  { id: "RPT-1041", patient: "James Chen", type: "Dental Panoramic", model: "dental-det-v1", date: "2026-03-04", status: "draft" },
  { id: "RPT-1040", patient: "Maria Garcia", type: "Cephalometric Analysis", model: "ceph-net-v2", date: "2026-03-03", status: "final" },
  { id: "RPT-1039", patient: "Ahmad Hassan", type: "CBCT Analysis", model: "cbct-seg-v1", date: "2026-03-01", status: "final" },
  { id: "RPT-1038", patient: "Fatima Al-Said", type: "Cephalometric Analysis", model: "ceph-net-v2", date: "2026-02-28", status: "draft" },
];

export default function ReportsPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("reports_title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("reports_subtitle")}</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> {t("generate_report")}
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder={t("search_reports")} className="w-full rounded-lg border border-input bg-background py-2.5 ps-10 pe-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <button className="flex items-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
          <Filter className="h-4 w-4" /> {t("filter")}
        </button>
      </div>

      <div className="stat-card p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("report_id")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("patient")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("type")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("model")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("date")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("status")}</th>
              <th className="px-6 py-3.5 text-start text-xs font-semibold text-muted-foreground">{t("actions")}</th>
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
                  )}>{t(r.status)}</span>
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
