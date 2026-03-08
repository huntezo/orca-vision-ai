/**
 * LANDMARK TABLE PANEL
 * Sortable, filterable landmark table with CSV/XLSX export.
 */
import { useState, useMemo } from "react";
import { Download, Search, ArrowUpDown, ArrowUp, ArrowDown, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LandmarkId, Point2D } from "@/lib/ceph-math";
import { MEASUREMENT_RULES } from "@/lib/ceph-math";
import { toast } from "sonner";

interface LandmarkTablePanelProps {
  landmarks: Record<string, Point2D>;
  editedLandmarks: Set<LandmarkId>;
  onLandmarkEdit: (id: LandmarkId, pos: Point2D) => void;
  onLandmarkReset: (id: LandmarkId) => void;
}

type SortField = "name" | "x" | "y" | "confidence" | "source";
type SortDir = "asc" | "desc";

const LANDMARK_LABELS: Record<string, string> = {
  S: "Sella", N: "Nasion", Or: "Orbitale", Po: "Porion",
  A: "A Point", B: "B Point", Pg: "Pogonion", Gn: "Gnathion",
  Me: "Menton", Go: "Gonion", Ar: "Articulare", ANS: "Anterior Nasal Spine",
  PNS: "Posterior Nasal Spine", U1T: "Upper Incisor Tip", U1R: "Upper Incisor Root",
  L1T: "Lower Incisor Tip", L1R: "Lower Incisor Root", UL: "Upper Lip",
  LL: "Lower Lip", Prn: "Pronasale", Sn: "Subnasale", Ls: "Labrale Superius",
  Li: "Labrale Inferius", Stms: "Stomion Superius", Stmi: "Stomion Inferius",
  "Pog'": "Soft Pogonion", "Gn'": "Soft Gnathion", "Me'": "Soft Menton",
  Ba: "Basion", Pt: "Pterygoid", Xi: "Xi Point", Dc: "Dc Point",
  Cf: "Cf Point", ENa: "ENa", Pm: "Pm",
};

function generateConfidence(id: string, isEdited: boolean): number {
  if (isEdited) return 100;
  // Simulated AI confidence based on landmark
  const hash = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return Math.round(85 + (hash % 15) * 0.9);
}

export function LandmarkTablePanel({ landmarks, editedLandmarks, onLandmarkEdit, onLandmarkReset }: LandmarkTablePanelProps) {
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [search, setSearch] = useState("");
  const [filterSource, setFilterSource] = useState<"all" | "ai" | "edited">("all");

  const entries = useMemo(() => {
    let items = (Object.entries(landmarks) as [LandmarkId, Point2D][]).map(([id, pos]) => {
      const isEdited = editedLandmarks.has(id);
      return {
        id,
        label: LANDMARK_LABELS[id] || id,
        x: Math.round(pos.x * 10) / 10,
        y: Math.round(pos.y * 10) / 10,
        confidence: generateConfidence(id, isEdited),
        isEdited,
        usedIn: MEASUREMENT_RULES.filter(r => r.requires.includes(id)).length,
      };
    });

    // Filter
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(i => i.id.toLowerCase().includes(q) || i.label.toLowerCase().includes(q));
    }
    if (filterSource === "edited") items = items.filter(i => i.isEdited);
    if (filterSource === "ai") items = items.filter(i => !i.isEdited);

    // Sort
    items.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "name": cmp = a.label.localeCompare(b.label); break;
        case "x": cmp = a.x - b.x; break;
        case "y": cmp = a.y - b.y; break;
        case "confidence": cmp = a.confidence - b.confidence; break;
        case "source": cmp = (a.isEdited ? 1 : 0) - (b.isEdited ? 1 : 0); break;
      }
      return sortDir === "desc" ? -cmp : cmp;
    });

    return items;
  }, [landmarks, editedLandmarks, search, filterSource, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sortDir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />;
  };

  const exportCSV = () => {
    const header = "Landmark,Label,X,Y,Confidence,Source\n";
    const rows = entries.map(e => `${e.id},${e.label},${e.x},${e.y},${e.confidence}%,${e.isEdited ? "Doctor" : "AI"}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `landmarks_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Landmarks exported as CSV");
  };

  const exportXLSX = () => {
    // Generate simple XML spreadsheet (Excel compatible)
    let xml = '<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n';
    xml += '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n';
    xml += '<Worksheet ss:Name="Landmarks"><Table>\n';
    xml += '<Row><Cell><Data ss:Type="String">Landmark</Data></Cell><Cell><Data ss:Type="String">Label</Data></Cell><Cell><Data ss:Type="String">X</Data></Cell><Cell><Data ss:Type="String">Y</Data></Cell><Cell><Data ss:Type="String">Confidence</Data></Cell><Cell><Data ss:Type="String">Source</Data></Cell></Row>\n';
    entries.forEach(e => {
      xml += `<Row><Cell><Data ss:Type="String">${e.id}</Data></Cell><Cell><Data ss:Type="String">${e.label}</Data></Cell><Cell><Data ss:Type="Number">${e.x}</Data></Cell><Cell><Data ss:Type="Number">${e.y}</Data></Cell><Cell><Data ss:Type="Number">${e.confidence}</Data></Cell><Cell><Data ss:Type="String">${e.isEdited ? "Doctor" : "AI"}</Data></Cell></Row>\n`;
    });
    xml += '</Table></Worksheet></Workbook>';
    const blob = new Blob([xml], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `landmarks_${new Date().toISOString().slice(0, 10)}.xls`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Landmarks exported as Excel");
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search landmarks..."
              className="rounded-lg border border-input bg-background pl-9 pr-3 py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1">
            {(["all", "ai", "edited"] as const).map(f => (
              <button key={f} onClick={() => setFilterSource(f)}
                className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  filterSource === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                {f === "all" ? "All" : f === "ai" ? "AI Only" : "Edited"}
              </button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">{entries.length} landmarks</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportCSV} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
            <Download className="h-3 w-3" /> CSV
          </button>
          <button onClick={exportXLSX} className="flex items-center gap-1.5 rounded-lg medical-gradient px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
            <Download className="h-3 w-3" /> Excel
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="stat-card p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-secondary/20">
              {([
                { field: "name" as SortField, label: "Landmark", align: "left" },
                { field: "x" as SortField, label: "X", align: "center" },
                { field: "y" as SortField, label: "Y", align: "center" },
                { field: "confidence" as SortField, label: "Confidence", align: "center" },
                { field: "source" as SortField, label: "Source", align: "center" },
              ]).map(col => (
                <th key={col.field} onClick={() => toggleSort(col.field)}
                  className={cn("px-4 py-2.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground transition-colors select-none",
                    col.align === "center" ? "text-center" : "text-left")}>
                  <span className="inline-flex items-center gap-1">
                    {col.label} <SortIcon field={col.field} />
                  </span>
                </th>
              ))}
              <th className="px-4 py-2.5 text-center text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.map(e => (
              <tr key={e.id} className={cn("border-b border-border last:border-0 transition-colors",
                e.isEdited ? "bg-warning/5" : "hover:bg-secondary/10")}>
                <td className="px-4 py-2.5">
                  <div>
                    <span className="text-sm font-medium text-foreground">{e.id}</span>
                    <span className="ml-2 text-xs text-muted-foreground">{e.label}</span>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-center font-mono text-sm text-foreground">{e.x}</td>
                <td className="px-4 py-2.5 text-center font-mono text-sm text-foreground">{e.y}</td>
                <td className="px-4 py-2.5 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-16 h-1.5 rounded-full bg-secondary overflow-hidden">
                      <div className={cn("h-full rounded-full", e.confidence >= 95 ? "bg-success" : e.confidence >= 85 ? "bg-primary" : "bg-warning")}
                        style={{ width: `${e.confidence}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground">{e.confidence}%</span>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-center">
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium",
                    e.isEdited ? "bg-warning/10 text-warning" : "bg-success/10 text-success")}>
                    {e.isEdited ? "Doctor" : "AI"}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-center">
                  {e.isEdited && (
                    <button onClick={() => onLandmarkReset(e.id as LandmarkId)}
                      className="rounded px-2 py-0.5 text-[10px] font-medium text-primary hover:bg-primary/10 transition-colors">
                      Reset
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">No landmarks match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
