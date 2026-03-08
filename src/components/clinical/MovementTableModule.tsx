/**
 * LANDMARK MOVEMENT TABLE (STO/VTO)
 * Treatment simulation: delta X, delta Y, distance for each landmark.
 */
import { useState, useMemo } from "react";
import { Download, ArrowUpDown, ArrowRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LandmarkId, Point2D } from "@/lib/ceph-math";
import { toast } from "sonner";

interface MovementTableModuleProps {
  landmarks: Record<string, Point2D>;
  editedLandmarks: Set<LandmarkId>;
}

const LANDMARK_LABELS: Record<string, string> = {
  S: "Sella", N: "Nasion", Or: "Orbitale", Po: "Porion",
  A: "A Point", B: "B Point", Pg: "Pogonion", Gn: "Gnathion",
  Me: "Menton", Go: "Gonion", Ar: "Articulare", ANS: "ANS",
  PNS: "PNS", U1T: "Upper Incisor Tip", U1R: "Upper Incisor Root",
  L1T: "Lower Incisor Tip", L1R: "Lower Incisor Root",
};

// Simulated pre-treatment positions (slightly offset from current)
function generatePreTreatmentPos(id: string, current: Point2D): Point2D {
  const hash = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const dx = ((hash % 7) - 3) * 0.8;
  const dy = ((hash % 5) - 2) * 0.6;
  return { x: Math.round((current.x - dx) * 10) / 10, y: Math.round((current.y - dy) * 10) / 10 };
}

export function MovementTableModule({ landmarks, editedLandmarks }: MovementTableModuleProps) {
  const [showOnlyMoved, setShowOnlyMoved] = useState(false);

  const movements = useMemo(() => {
    return (Object.entries(landmarks) as [LandmarkId, Point2D][]).map(([id, post]) => {
      const pre = generatePreTreatmentPos(id, post);
      const dx = Math.round((post.x - pre.x) * 10) / 10;
      const dy = Math.round((post.y - pre.y) * 10) / 10;
      const dist = Math.round(Math.sqrt(dx * dx + dy * dy) * 10) / 10;
      return {
        id,
        label: LANDMARK_LABELS[id] || id,
        preX: pre.x, preY: pre.y,
        postX: Math.round(post.x * 10) / 10, postY: Math.round(post.y * 10) / 10,
        dx, dy, distance: dist,
        isEdited: editedLandmarks.has(id),
        direction: dx > 0 ? (dy > 0 ? "↘" : "↗") : (dy > 0 ? "↙" : "↖"),
      };
    }).filter(m => !showOnlyMoved || m.distance > 0.5);
  }, [landmarks, editedLandmarks, showOnlyMoved]);

  const totalMovement = useMemo(() => {
    const total = movements.reduce((s, m) => s + m.distance, 0);
    const avg = movements.length > 0 ? total / movements.length : 0;
    const max = Math.max(...movements.map(m => m.distance), 0);
    return { total: Math.round(total * 10) / 10, avg: Math.round(avg * 10) / 10, max: Math.round(max * 10) / 10 };
  }, [movements]);

  const exportExcel = () => {
    let xml = '<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n';
    xml += '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n';
    xml += '<Worksheet ss:Name="Movement"><Table>\n';
    xml += '<Row><Cell><Data ss:Type="String">Landmark</Data></Cell><Cell><Data ss:Type="String">Pre X</Data></Cell><Cell><Data ss:Type="String">Pre Y</Data></Cell><Cell><Data ss:Type="String">Post X</Data></Cell><Cell><Data ss:Type="String">Post Y</Data></Cell><Cell><Data ss:Type="String">ΔX</Data></Cell><Cell><Data ss:Type="String">ΔY</Data></Cell><Cell><Data ss:Type="String">Distance</Data></Cell></Row>\n';
    movements.forEach(m => {
      xml += `<Row><Cell><Data ss:Type="String">${m.label}</Data></Cell><Cell><Data ss:Type="Number">${m.preX}</Data></Cell><Cell><Data ss:Type="Number">${m.preY}</Data></Cell><Cell><Data ss:Type="Number">${m.postX}</Data></Cell><Cell><Data ss:Type="Number">${m.postY}</Data></Cell><Cell><Data ss:Type="Number">${m.dx}</Data></Cell><Cell><Data ss:Type="Number">${m.dy}</Data></Cell><Cell><Data ss:Type="Number">${m.distance}</Data></Cell></Row>\n`;
    });
    xml += '</Table></Worksheet></Workbook>';
    const blob = new Blob([xml], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `movement_table_${new Date().toISOString().slice(0, 10)}.xls`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Movement table exported");
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Movement", value: `${totalMovement.total} mm`, color: "text-primary" },
          { label: "Average", value: `${totalMovement.avg} mm`, color: "text-foreground" },
          { label: "Max Single", value: `${totalMovement.max} mm`, color: "text-warning" },
        ].map(s => (
          <div key={s.label} className="stat-card text-center">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-xl font-bold", s.color)}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-foreground">Treatment Movement Summary</h3>
          <button onClick={() => setShowOnlyMoved(!showOnlyMoved)}
            className={cn("rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              showOnlyMoved ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground hover:text-foreground")}>
            {showOnlyMoved ? "Moved Only" : "Show All"}
          </button>
        </div>
        <button onClick={exportExcel}
          className="flex items-center gap-1.5 rounded-lg medical-gradient px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Download className="h-3 w-3" /> Export Excel
        </button>
      </div>

      {/* Movement Table */}
      <div className="stat-card p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-secondary/20">
              <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase">Landmark</th>
              <th className="px-3 py-2.5 text-center text-[10px] font-semibold text-muted-foreground uppercase">Pre (X,Y)</th>
              <th className="px-3 py-2.5 text-center text-[10px] font-semibold text-muted-foreground uppercase">Post (X,Y)</th>
              <th className="px-3 py-2.5 text-center text-[10px] font-semibold text-muted-foreground uppercase">ΔX</th>
              <th className="px-3 py-2.5 text-center text-[10px] font-semibold text-muted-foreground uppercase">ΔY</th>
              <th className="px-3 py-2.5 text-center text-[10px] font-semibold text-muted-foreground uppercase">Distance</th>
              <th className="px-3 py-2.5 text-center text-[10px] font-semibold text-muted-foreground uppercase">Dir</th>
            </tr>
          </thead>
          <tbody>
            {movements.map(m => (
              <tr key={m.id} className={cn("border-b border-border last:border-0 transition-colors",
                m.distance > 2 ? "bg-warning/5" : "hover:bg-secondary/10")}>
                <td className="px-4 py-2">
                  <span className="text-sm font-medium text-foreground">{m.id}</span>
                  <span className="ml-2 text-xs text-muted-foreground">{m.label}</span>
                </td>
                <td className="px-3 py-2 text-center font-mono text-xs text-muted-foreground">({m.preX}, {m.preY})</td>
                <td className="px-3 py-2 text-center font-mono text-xs text-foreground">({m.postX}, {m.postY})</td>
                <td className="px-3 py-2 text-center">
                  <span className={cn("text-xs font-medium", m.dx > 0 ? "text-success" : m.dx < 0 ? "text-destructive" : "text-muted-foreground")}>
                    {m.dx > 0 ? "+" : ""}{m.dx}
                  </span>
                </td>
                <td className="px-3 py-2 text-center">
                  <span className={cn("text-xs font-medium", m.dy > 0 ? "text-success" : m.dy < 0 ? "text-destructive" : "text-muted-foreground")}>
                    {m.dy > 0 ? "+" : ""}{m.dy}
                  </span>
                </td>
                <td className="px-3 py-2 text-center">
                  <span className={cn("text-sm font-bold", m.distance > 2 ? "text-warning" : "text-foreground")}>{m.distance}</span>
                </td>
                <td className="px-3 py-2 text-center text-sm">{m.direction}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
