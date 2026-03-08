/**
 * ═══════════════════════════════════════════════════════════════
 * PRE / POST TREATMENT COMPARISON VIEW
 * ═══════════════════════════════════════════════════════════════
 *
 * Side-by-side landmark viewers with measurement delta table.
 * Each side has its own draggable landmarks; the delta panel
 * shows differences with colour-coded improvement/worsening.
 */

import { useState, useMemo, useCallback } from "react";
import { cn } from "@/lib/utils";
import { ArrowRight, ArrowDown, ArrowUp, Minus, Upload, Layers, GitCompareArrows, FileDown } from "lucide-react";
import { generatePrePostPDF } from "@/lib/pdf-reports";

// Re-use landmark types & initial data from the main viewer
import {
  FacialLandmark,
  INITIAL_LANDMARKS,
} from "@/components/clinical/FacialLandmarkViewer";
import { FacialLandmarkViewer } from "@/components/clinical/FacialLandmarkViewer";
import { DisplacementOverlay } from "@/components/clinical/DisplacementOverlay";

// ─── Measurement metadata (mirrors SoftTissueModule) ───

interface ComparisonMeasurement {
  id: string;
  name: string;
  unit: string;
  normalMin: number;
  normalMax: number;
  normalDisplay: string;
  category: string;
}

const MEASUREMENT_META: ComparisonMeasurement[] = [
  { id: "facial_convexity", name: "Facial Convexity", unit: "°", normalMin: 165, normalMax: 175, normalDisplay: "165-175°", category: "profile" },
  { id: "nasolabial", name: "Nasolabial Angle", unit: "°", normalMin: 94, normalMax: 110, normalDisplay: "94-110°", category: "nose" },
  { id: "ul_eplane", name: "UL to E-plane", unit: "mm", normalMin: -6, normalMax: -2, normalDisplay: "-6 to -2mm", category: "lip" },
  { id: "ll_eplane", name: "LL to E-plane", unit: "mm", normalMin: -4, normalMax: 0, normalDisplay: "-4 to 0mm", category: "lip" },
  { id: "nose_prominence", name: "Nose Prominence", unit: "mm", normalMin: 14, normalMax: 24, normalDisplay: "14-24mm", category: "nose" },
  { id: "chin_pos", name: "Chin Position", unit: "mm", normalMin: -6, normalMax: 0, normalDisplay: "-6 to 0mm", category: "profile" },
  { id: "upper_lip_length", name: "Upper Lip Length", unit: "mm", normalMin: 19, normalMax: 25, normalDisplay: "19-25mm", category: "lip" },
  { id: "lower_face_height", name: "Lower Face Height", unit: "mm", normalMin: 60, normalMax: 72, normalDisplay: "60-72mm", category: "proportions" },
  { id: "interlabial_gap", name: "Interlabial Gap", unit: "mm", normalMin: 0, normalMax: 4, normalDisplay: "0-4mm", category: "lip" },
  { id: "mentolabial_angle", name: "Mentolabial Angle", unit: "°", normalMin: 110, normalMax: 130, normalDisplay: "110-130°", category: "profile" },
];

function isWithinNormal(value: number, min: number, max: number) {
  return value >= min && value <= max;
}

// ─── Component ───

interface Props {
  className?: string;
  patientName?: string;
  patientId?: string;
  caseId?: string;
}

export function PrePostComparison({ className, patientName = "Patient", patientId = "—", caseId }: Props) {
  const [preMeasurements, setPreMeasurements] = useState<Record<string, number>>({});
  const [postMeasurements, setPostMeasurements] = useState<Record<string, number>>({});
  const [preImageLoaded, setPreImageLoaded] = useState(false);
  const [postImageLoaded, setPostImageLoaded] = useState(false);
  const [overlayMode, setOverlayMode] = useState(false);
  const [preLandmarks, setPreLandmarks] = useState<FacialLandmark[]>(INITIAL_LANDMARKS);
  const [postLandmarks, setPostLandmarks] = useState<FacialLandmark[]>(INITIAL_LANDMARKS);

  const handlePreUpdate = useCallback((updates: { id: string; value: number }[]) => {
    setPreMeasurements(prev => {
      const next = { ...prev };
      updates.forEach(u => { next[u.id] = u.value; });
      return next;
    });
  }, []);

  const handlePostUpdate = useCallback((updates: { id: string; value: number }[]) => {
    setPostMeasurements(prev => {
      const next = { ...prev };
      updates.forEach(u => { next[u.id] = u.value; });
      return next;
    });
  }, []);

  // Compute deltas
  const deltas = useMemo(() => {
    return MEASUREMENT_META.map(m => {
      const pre = preMeasurements[m.id];
      const post = postMeasurements[m.id];
      const hasBoth = pre !== undefined && post !== undefined;
      const delta = hasBoth ? +(post - pre).toFixed(1) : null;

      // Determine if change moved toward or away from normal
      let direction: "improved" | "worsened" | "unchanged" | "unknown" = "unknown";
      if (hasBoth && delta !== null) {
        if (Math.abs(delta) < 0.2) {
          direction = "unchanged";
        } else {
          const preInNormal = isWithinNormal(pre, m.normalMin, m.normalMax);
          const postInNormal = isWithinNormal(post, m.normalMin, m.normalMax);
          if (postInNormal && !preInNormal) direction = "improved";
          else if (!postInNormal && preInNormal) direction = "worsened";
          else {
            // Both outside or both inside — compare distance from midpoint of normal
            const mid = (m.normalMin + m.normalMax) / 2;
            direction = Math.abs(post - mid) < Math.abs(pre - mid) ? "improved" : "worsened";
          }
        }
      }

      return { ...m, pre, post, delta, direction };
    });
  }, [preMeasurements, postMeasurements]);

  const improvedCount = deltas.filter(d => d.direction === "improved").length;
  const worsenedCount = deltas.filter(d => d.direction === "worsened").length;
  const unchangedCount = deltas.filter(d => d.direction === "unchanged").length;
  const hasData = deltas.some(d => d.delta !== null);

  const handleExportPDF = useCallback(() => {
    generatePrePostPDF({
      patient: { name: patientName, id: patientId, caseId },
      deltas: deltas.map(d => ({
        name: d.name,
        unit: d.unit,
        pre: d.pre,
        post: d.post,
        delta: d.delta,
        normalDisplay: d.normalDisplay,
        direction: d.direction,
      })),
      improvedCount,
      worsenedCount,
      unchangedCount,
    });
  }, [deltas, patientName, patientId, caseId, improvedCount, worsenedCount, unchangedCount]);

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Pre / Post Treatment Comparison</h3>
        </div>
        <div className="flex items-center gap-3">
          {/* PDF Export */}
          <button
            onClick={handleExportPDF}
            disabled={!hasData}
            className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-medium border bg-muted border-border text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <FileDown className="h-3 w-3" />
            Export PDF
          </button>
          <button
            onClick={() => setOverlayMode(!overlayMode)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-medium border transition-colors",
              overlayMode
                ? "bg-primary/10 border-primary/30 text-primary"
                : "bg-muted border-border text-muted-foreground hover:text-foreground"
            )}
          >
            <GitCompareArrows className="h-3 w-3" />
            {overlayMode ? "Overlay On" : "Overlay"}
          </button>
          {improvedCount > 0 && (
            <span className="flex items-center gap-1 text-[10px] font-medium text-success">
              <ArrowUp className="h-3 w-3" /> {improvedCount} improved
            </span>
          )}
          {worsenedCount > 0 && (
            <span className="flex items-center gap-1 text-[10px] font-medium text-destructive">
              <ArrowDown className="h-3 w-3" /> {worsenedCount} worsened
            </span>
          )}
        </div>
      </div>

      {/* Overlay mode */}
      {overlayMode ? (
        <DisplacementOverlay preLandmarks={preLandmarks} postLandmarks={postLandmarks} />
      ) : (
        /* Side-by-side viewers */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* PRE */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold text-foreground">PRE-TREATMENT</span>
            </div>
            <div className="relative">
              <FacialLandmarkViewer
                showLandmarks={true}
                showMeasurementLines={true}
                brightness={100}
                contrast={100}
                imageLoaded={preImageLoaded}
                onMeasurementsUpdate={handlePreUpdate}
                onLandmarksChange={setPreLandmarks}
              />
              {!preImageLoaded && (
                <div className="flex justify-center mt-2">
                  <label className="cursor-pointer rounded-lg border border-dashed border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary/50 transition-colors flex items-center gap-1.5">
                    <Upload className="h-3.5 w-3.5" /> Upload Pre-Treatment Photo
                    <input type="file" className="hidden" accept="image/*" onChange={() => setPreImageLoaded(true)} />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* POST */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary">POST-TREATMENT</span>
            </div>
            <div className="relative">
              <FacialLandmarkViewer
                showLandmarks={true}
                showMeasurementLines={true}
                brightness={100}
                contrast={100}
                imageLoaded={postImageLoaded}
                onMeasurementsUpdate={handlePostUpdate}
                onLandmarksChange={setPostLandmarks}
              />
              {!postImageLoaded && (
                <div className="flex justify-center mt-2">
                  <label className="cursor-pointer rounded-lg border border-dashed border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary/50 transition-colors flex items-center gap-1.5">
                    <Upload className="h-3.5 w-3.5" /> Upload Post-Treatment Photo
                    <input type="file" className="hidden" accept="image/*" onChange={() => setPostImageLoaded(true)} />
                  </label>
                </div>
              )}
            </div>
          </div>
      </div>
      )}

      {/* Delta Table */}
      <div className="stat-card p-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <h4 className="text-xs font-semibold text-foreground">Measurement Deltas</h4>
          <span className="text-[10px] text-muted-foreground">Drag landmarks on either side to see changes</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left font-medium text-muted-foreground px-4 py-2">Measurement</th>
                <th className="text-right font-medium text-muted-foreground px-3 py-2">Pre</th>
                <th className="text-center font-medium text-muted-foreground px-2 py-2 w-8"></th>
                <th className="text-right font-medium text-muted-foreground px-3 py-2">Post</th>
                <th className="text-right font-medium text-muted-foreground px-3 py-2">Δ</th>
                <th className="text-right font-medium text-muted-foreground px-4 py-2">Normal</th>
                <th className="text-center font-medium text-muted-foreground px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {deltas.map(d => {
                const dirColor = d.direction === "improved"
                  ? "text-success"
                  : d.direction === "worsened"
                    ? "text-destructive"
                    : "text-muted-foreground";

                const DirIcon = d.direction === "improved"
                  ? ArrowUp
                  : d.direction === "worsened"
                    ? ArrowDown
                    : Minus;

                return (
                  <tr key={d.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-2.5 font-medium text-foreground">{d.name}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-muted-foreground">
                      {d.pre !== undefined ? `${d.pre}${d.unit}` : "—"}
                    </td>
                    <td className="px-2 py-2.5 text-center">
                      <ArrowRight className="h-3 w-3 text-muted-foreground/40 mx-auto" />
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-foreground">
                      {d.post !== undefined ? `${d.post}${d.unit}` : "—"}
                    </td>
                    <td className={cn("px-3 py-2.5 text-right font-mono font-semibold", dirColor)}>
                      {d.delta !== null ? (
                        <>
                          {d.delta > 0 ? "+" : ""}{d.delta}{d.unit}
                        </>
                      ) : "—"}
                    </td>
                    <td className="px-4 py-2.5 text-right text-muted-foreground">{d.normalDisplay}</td>
                    <td className="px-3 py-2.5 text-center">
                      {d.delta !== null ? (
                        <span className={cn("inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-medium",
                          d.direction === "improved" ? "bg-success/10 text-success" :
                          d.direction === "worsened" ? "bg-destructive/10 text-destructive" :
                          "bg-muted text-muted-foreground"
                        )}>
                          <DirIcon className="h-2.5 w-2.5" />
                          {d.direction === "improved" ? "Better" : d.direction === "worsened" ? "Worse" : "Same"}
                        </span>
                      ) : (
                        <span className="text-[9px] text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
