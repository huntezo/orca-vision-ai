/**
 * ═══════════════════════════════════════════════════════════════
 * INTERACTIVE FACIAL LANDMARK VIEWER
 * ═══════════════════════════════════════════════════════════════
 *
 * SVG-based viewer with draggable landmarks that recalculate
 * soft-tissue measurements in real-time when moved.
 */

import { useState, useCallback, useRef, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Move, RotateCcw, Undo2, Redo2 } from "lucide-react";
import { useLandmarkHistory } from "@/hooks/use-landmark-history";

// ─── Landmark definitions with initial positions (% of viewBox) ───

export interface FacialLandmark {
  id: string;
  name: string;
  x: number;  // 0-100
  y: number;  // 0-100
  color?: string;
}

const INITIAL_LANDMARKS: FacialLandmark[] = [
  { id: "trichion",       name: "Trichion",       x: 48, y: 8 },
  { id: "glabella",       name: "Glabella",       x: 50, y: 13 },
  { id: "soft_nasion",    name: "Soft Nasion",    x: 52, y: 19 },
  { id: "pronasale",      name: "Pronasale",      x: 58, y: 29 },
  { id: "subnasale",      name: "Subnasale",      x: 54, y: 32 },
  { id: "labrale_sup",    name: "Labrale Sup.",   x: 55, y: 35 },
  { id: "stomion",        name: "Stomion",        x: 53, y: 38 },
  { id: "labrale_inf",    name: "Labrale Inf.",   x: 53, y: 40 },
  { id: "mentolabial",    name: "Mentolabial",    x: 50, y: 43 },
  { id: "pogonion",       name: "Pogonion'",      x: 50, y: 47 },
  { id: "menton",         name: "Menton'",        x: 49, y: 51 },
];

// ─── Measurement derivation from landmark positions ───
// Pixel scale factor: 1% of viewBox ≈ 1.2mm at typical head size

interface MeasurementDerivation {
  measurementId: string;
  compute: (lm: Record<string, FacialLandmark>) => number;
}

function dist(a: FacialLandmark, b: FacialLandmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function angle3(a: FacialLandmark, vertex: FacialLandmark, b: FacialLandmark): number {
  const v1 = { x: a.x - vertex.x, y: a.y - vertex.y };
  const v2 = { x: b.x - vertex.x, y: b.y - vertex.y };
  const dot = v1.x * v2.x + v1.y * v2.y;
  const cross = v1.x * v2.y - v1.y * v2.x;
  return Math.abs(Math.atan2(cross, dot) * (180 / Math.PI));
}

// E-plane: line from pronasale to pogonion
// Distance of a point to this line (signed: positive = anterior)
function distToEPlane(pt: FacialLandmark, pronasale: FacialLandmark, pogonion: FacialLandmark): number {
  const dx = pogonion.x - pronasale.x;
  const dy = pogonion.y - pronasale.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len === 0) return 0;
  // Signed distance (positive = to the right/anterior of the line direction)
  return ((pt.x - pronasale.x) * dy - (pt.y - pronasale.y) * dx) / len;
}

const DERIVATIONS: MeasurementDerivation[] = [
  {
    measurementId: "facial_convexity",
    compute: (lm) => {
      const g = lm.glabella, sn = lm.subnasale, pg = lm.pogonion;
      if (!g || !sn || !pg) return 168;
      return +angle3(g, sn, pg).toFixed(1);
    },
  },
  {
    measurementId: "nasolabial",
    compute: (lm) => {
      const pr = lm.pronasale, sn = lm.subnasale, ls = lm.labrale_sup;
      if (!pr || !sn || !ls) return 98;
      return +angle3(pr, sn, ls).toFixed(1);
    },
  },
  {
    measurementId: "ul_eplane",
    compute: (lm) => {
      const ls = lm.labrale_sup, pr = lm.pronasale, pg = lm.pogonion;
      if (!ls || !pr || !pg) return -3.5;
      return +(distToEPlane(ls, pr, pg) * 1.2).toFixed(1); // scale to mm
    },
  },
  {
    measurementId: "ll_eplane",
    compute: (lm) => {
      const li = lm.labrale_inf, pr = lm.pronasale, pg = lm.pogonion;
      if (!li || !pr || !pg) return -1.2;
      return +(distToEPlane(li, pr, pg) * 1.2).toFixed(1);
    },
  },
  {
    measurementId: "nose_prominence",
    compute: (lm) => {
      const pr = lm.pronasale, sn = lm.subnasale;
      if (!pr || !sn) return 18;
      return +(dist(pr, sn) * 1.2).toFixed(1);
    },
  },
  {
    measurementId: "chin_pos",
    compute: (lm) => {
      const pg = lm.pogonion, sn = lm.subnasale;
      if (!pg || !sn) return -4;
      // Simplified: horizontal offset from subnasale vertical
      return +((pg.x - sn.x) * 1.2).toFixed(1);
    },
  },
  {
    measurementId: "upper_lip_length",
    compute: (lm) => {
      const sn = lm.subnasale, st = lm.stomion;
      if (!sn || !st) return 22;
      return +(dist(sn, st) * 1.2).toFixed(1);
    },
  },
  {
    measurementId: "lower_face_height",
    compute: (lm) => {
      const sn = lm.subnasale, me = lm.menton;
      if (!sn || !me) return 68;
      return +(dist(sn, me) * 3.6).toFixed(1); // larger scale
    },
  },
  {
    measurementId: "interlabial_gap",
    compute: (lm) => {
      const ls = lm.labrale_sup, li = lm.labrale_inf;
      if (!ls || !li) return 2;
      return +(dist(ls, li) * 1.2).toFixed(1);
    },
  },
  {
    measurementId: "mentolabial_angle",
    compute: (lm) => {
      const li = lm.labrale_inf, ml = lm.mentolabial, pg = lm.pogonion;
      if (!li || !ml || !pg) return 124;
      return +angle3(li, ml, pg).toFixed(1);
    },
  },
];

// ─── Measurement line definitions ───

interface MeasurementLine {
  from: string;
  to: string;
  color: string;
  dashed?: boolean;
  label?: string;
}

const MEASUREMENT_LINES: MeasurementLine[] = [
  { from: "pronasale", to: "pogonion", color: "hsl(var(--warning))", dashed: true, label: "E-plane" },
  { from: "glabella", to: "subnasale", color: "hsl(var(--primary))", dashed: true },
  { from: "subnasale", to: "pogonion", color: "hsl(var(--primary))", dashed: true },
  { from: "subnasale", to: "stomion", color: "hsl(var(--success))", dashed: true },
  { from: "subnasale", to: "menton", color: "hsl(var(--muted-foreground))", dashed: true },
  { from: "pronasale", to: "subnasale", color: "hsl(var(--accent-foreground))", dashed: true },
];

// ═══════════════════════════════════════════════════════════════

interface Props {
  showLandmarks: boolean;
  showMeasurementLines: boolean;
  brightness: number;
  contrast: number;
  imageLoaded: boolean;
  onMeasurementsUpdate: (updates: { id: string; value: number }[]) => void;
  onLandmarksChange?: (landmarks: FacialLandmark[]) => void;
}

export function FacialLandmarkViewer({
  showLandmarks, showMeasurementLines, brightness, contrast, imageLoaded, onMeasurementsUpdate, onLandmarksChange,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const { current: landmarks, pushState, undo, redo, reset: resetHistory, canUndo, canRedo, editedIds, stepLabel } = useLandmarkHistory(INITIAL_LANDMARKS);
  const [dragging, setDragging] = useState<string | null>(null);
  const [hoveredLm, setHoveredLm] = useState<string | null>(null);
  const [dragPos, setDragPos] = useState<{ id: string; x: number; y: number } | null>(null);
  // Snap guides: lines to render when aligned
  const [snapGuides, setSnapGuides] = useState<{ axis: "x" | "y"; value: number; from: number; to: number; targetId: string }[]>([]);

  const SNAP_THRESHOLD = 1.2; // % of viewBox — how close to snap

  // Merge drag position into landmarks for rendering
  const displayLandmarks = useMemo(() => {
    if (!dragPos) return landmarks;
    return landmarks.map(lm => lm.id === dragPos.id ? { ...lm, x: dragPos.x, y: dragPos.y } : lm);
  }, [landmarks, dragPos]);

  const lmMap = useMemo(() => {
    const m: Record<string, FacialLandmark> = {};
    displayLandmarks.forEach(lm => { m[lm.id] = lm; });
    return m;
  }, [displayLandmarks]);

  // Recalculate measurements when landmarks change
  useEffect(() => {
    if (editedIds.size === 0 && !dragPos) return;
    const updates = DERIVATIONS.map(d => ({
      id: d.measurementId,
      value: d.compute(lmMap),
    }));
    onMeasurementsUpdate(updates);
    onLandmarksChange?.(displayLandmarks);
  }, [lmMap, editedIds, dragPos, onMeasurementsUpdate, onLandmarksChange, displayLandmarks]);

  const getSVGPoint = useCallback((e: React.MouseEvent | MouseEvent): { x: number; y: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    return { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent, lmId: string) => {
    e.preventDefault();
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    setDragging(lmId);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging) return;
    const pt = getSVGPoint(e);
    if (!pt) return;

    // Compute snapping against other landmarks
    const others = landmarks.filter(lm => lm.id !== dragging);
    let snappedX = pt.x;
    let snappedY = pt.y;
    const guides: { axis: "x" | "y"; value: number; from: number; to: number; targetId: string }[] = [];

    for (const other of others) {
      // Horizontal alignment (same Y)
      if (Math.abs(pt.y - other.y) < SNAP_THRESHOLD) {
        snappedY = other.y;
        guides.push({
          axis: "y",
          value: other.y,
          from: Math.min(pt.x, other.x) - 2,
          to: Math.max(pt.x, other.x) + 2,
          targetId: other.id,
        });
      }
      // Vertical alignment (same X)
      if (Math.abs(pt.x - other.x) < SNAP_THRESHOLD) {
        snappedX = other.x;
        guides.push({
          axis: "x",
          value: other.x,
          from: Math.min(pt.y, other.y) - 2,
          to: Math.max(pt.y, other.y) + 2,
          targetId: other.id,
        });
      }
    }

    setDragPos({ id: dragging, x: snappedX, y: snappedY });
    setSnapGuides(guides);
  }, [dragging, getSVGPoint, landmarks, SNAP_THRESHOLD]);

  const handlePointerUp = useCallback(() => {
    if (dragging && dragPos) {
      const newLandmarks = landmarks.map(lm => lm.id === dragPos.id ? { ...lm, x: dragPos.x, y: dragPos.y } : lm);
      pushState(newLandmarks, dragging);
    }
    setDragging(null);
    setDragPos(null);
    setSnapGuides([]);
  }, [dragging, dragPos, landmarks, pushState]);

  const resetLandmarks = useCallback(() => {
    resetHistory(INITIAL_LANDMARKS);
    setDragPos(null);
    // Reset measurements to initial
    const updates = DERIVATIONS.map(d => {
      const initMap: Record<string, FacialLandmark> = {};
      INITIAL_LANDMARKS.forEach(lm => { initMap[lm.id] = lm; });
      return { id: d.measurementId, value: d.compute(initMap) };
    });
    onMeasurementsUpdate(updates);
  }, [onMeasurementsUpdate, resetHistory]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) { redo(); } else { undo(); }
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  return (
    <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden" style={{ height: 500 }}>
      {!imageLoaded ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center p-8 text-muted-foreground">
            <p className="text-sm font-medium mb-1">Upload a facial photo to begin</p>
            <p className="text-xs">Landmarks will appear after upload</p>
          </div>
        </div>
      ) : (
        <svg
          ref={svgRef}
          viewBox="0 0 100 100"
          className={cn("absolute inset-0 w-full h-full", dragging ? "cursor-grabbing" : "")}
          style={{ filter: `brightness(${brightness}%) contrast(${contrast}%)` }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {/* Profile silhouette background */}
          <g opacity="0.15">
            <ellipse cx="50" cy="24" rx="20" ry="15" fill="none" stroke="currentColor" strokeWidth="0.3" />
            <path d="M 53 38 Q 57 44 55 50 Q 52 54 50 56" fill="none" stroke="currentColor" strokeWidth="0.3" />
            <path d="M 37 20 Q 33 28 35 36 Q 38 40 40 42" fill="none" stroke="currentColor" strokeWidth="0.3" />
          </g>

          {/* Measurement lines */}
          {showMeasurementLines && MEASUREMENT_LINES.map((line, i) => {
            const from = lmMap[line.from];
            const to = lmMap[line.to];
            if (!from || !to) return null;
            return (
              <line
                key={i}
                x1={from.x} y1={from.y}
                x2={to.x} y2={to.y}
                stroke={line.color}
                strokeWidth="0.25"
                strokeDasharray={line.dashed ? "0.8 0.4" : undefined}
                opacity="0.5"
              />
            );
          })}

          {/* E-plane label */}
          {showMeasurementLines && lmMap.pronasale && lmMap.pogonion && (
            <text
              x={(lmMap.pronasale.x + lmMap.pogonion.x) / 2 + 3}
              y={(lmMap.pronasale.y + lmMap.pogonion.y) / 2}
              fontSize="2"
              fill="hsl(var(--warning))"
              opacity="0.7"
            >E-plane</text>
          )}

          {/* Facial height reference lines */}
          {showMeasurementLines && (
            <g opacity="0.3">
              {["trichion", "soft_nasion", "subnasale", "menton"].map(id => {
                const lm = lmMap[id];
                if (!lm) return null;
                return (
                  <line key={id} x1={lm.x - 12} y1={lm.y} x2={lm.x - 5} y2={lm.y}
                    stroke="hsl(var(--muted-foreground))" strokeWidth="0.15" strokeDasharray="0.4 0.4" />
                );
              })}
            </g>
          )}

          {/* Angle arcs for key measurements */}
          {showMeasurementLines && showLandmarks && (() => {
            const arcs: React.ReactNode[] = [];
            // Facial convexity angle arc
            const g = lmMap.glabella, sn = lmMap.subnasale, pg = lmMap.pogonion;
            if (g && sn && pg) {
              const r = 4;
              const a1 = Math.atan2(g.y - sn.y, g.x - sn.x);
              const a2 = Math.atan2(pg.y - sn.y, pg.x - sn.x);
              arcs.push(
                <path key="conv-arc"
                  d={`M ${sn.x + r * Math.cos(a1)} ${sn.y + r * Math.sin(a1)} A ${r} ${r} 0 0 1 ${sn.x + r * Math.cos(a2)} ${sn.y + r * Math.sin(a2)}`}
                  fill="none" stroke="hsl(var(--primary))" strokeWidth="0.2" opacity="0.4" />
              );
            }
            // Nasolabial angle arc
            const pr = lmMap.pronasale, sn2 = lmMap.subnasale, ls = lmMap.labrale_sup;
            if (pr && sn2 && ls) {
              const r = 3;
              const a1 = Math.atan2(pr.y - sn2.y, pr.x - sn2.x);
              const a2 = Math.atan2(ls.y - sn2.y, ls.x - sn2.x);
              arcs.push(
                <path key="nla-arc"
                  d={`M ${sn2.x + r * Math.cos(a1)} ${sn2.y + r * Math.sin(a1)} A ${r} ${r} 0 0 0 ${sn2.x + r * Math.cos(a2)} ${sn2.y + r * Math.sin(a2)}`}
                  fill="none" stroke="hsl(var(--success))" strokeWidth="0.2" opacity="0.4" />
              );
            }
            return arcs;
          })()}

          {/* Snap alignment guides */}
          {dragging && snapGuides.map((guide, i) => (
            <line
              key={`snap-${i}`}
              x1={guide.axis === "y" ? guide.from : guide.value}
              y1={guide.axis === "x" ? guide.from : guide.value}
              x2={guide.axis === "y" ? guide.to : guide.value}
              y2={guide.axis === "x" ? guide.to : guide.value}
              stroke="hsl(var(--destructive))"
              strokeWidth="0.15"
              strokeDasharray="0.5 0.3"
              opacity="0.8"
            />
          ))}

          {/* Draggable landmarks */}
          {showLandmarks && displayLandmarks.map(lm => {
            const isEdited = editedIds.has(lm.id);
            const isActive = dragging === lm.id;
            const isHovered = hoveredLm === lm.id;
            return (
              <g key={lm.id}
                onPointerDown={e => handlePointerDown(e, lm.id)}
                onPointerEnter={() => setHoveredLm(lm.id)}
                onPointerLeave={() => setHoveredLm(null)}
                style={{ cursor: isActive ? "grabbing" : "grab" }}
              >
                {/* Larger invisible hit area */}
                <circle cx={lm.x} cy={lm.y} r="2.5" fill="transparent" />
                
                {/* Outer ring on hover/active */}
                {(isHovered || isActive) && (
                  <circle cx={lm.x} cy={lm.y} r="1.8"
                    fill="none"
                    stroke={isEdited ? "hsl(var(--warning))" : "hsl(var(--primary))"}
                    strokeWidth="0.2"
                    opacity="0.5"
                  />
                )}
                
                {/* Landmark dot */}
                <circle
                  cx={lm.x} cy={lm.y}
                  r={isActive ? "1.2" : "0.8"}
                  fill={isEdited ? "hsl(var(--warning))" : "hsl(var(--primary))"}
                  stroke={isActive ? "white" : "none"}
                  strokeWidth="0.3"
                />
                
                {/* Label */}
                <text
                  x={lm.x + 1.5} y={lm.y + 0.5}
                  fontSize="1.8"
                  fill={isEdited ? "hsl(var(--warning))" : "hsl(var(--primary))"}
                  fontWeight={isHovered || isActive ? "bold" : "normal"}
                  className="select-none pointer-events-none"
                >
                  {lm.name}
                  {isEdited && " •"}
                </text>
              </g>
            );
          })}
        </svg>
      )}

      {/* Editing indicator + Undo/Redo controls */}
      {editedIds.size > 0 && (
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="rounded-full bg-warning/10 border border-warning/20 px-2.5 py-1 text-[10px] font-medium text-warning flex items-center gap-1.5">
            <Move className="h-3 w-3" /> {editedIds.size} landmark{editedIds.size > 1 ? "s" : ""} moved
          </span>
          <button onClick={undo} disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            className="rounded-full bg-card/80 backdrop-blur-sm border border-border p-1.5 text-foreground hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            <Undo2 className="h-3 w-3" />
          </button>
          <button onClick={redo} disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
            className="rounded-full bg-card/80 backdrop-blur-sm border border-border p-1.5 text-foreground hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            <Redo2 className="h-3 w-3" />
          </button>
          <span className="text-[9px] text-muted-foreground tabular-nums">{stepLabel}</span>
          <button onClick={resetLandmarks}
            className="rounded-full bg-card/80 backdrop-blur-sm border border-border px-2 py-1 text-[10px] font-medium text-foreground hover:bg-secondary transition-colors flex items-center gap-1">
            <RotateCcw className="h-2.5 w-2.5" /> Reset
          </button>
        </div>
      )}

      {/* Instructions */}
      {imageLoaded && showLandmarks && editedIds.size === 0 && (
        <div className="absolute bottom-3 left-3 rounded-md bg-card/80 backdrop-blur-sm border border-border px-2.5 py-1.5">
          <p className="text-[9px] text-muted-foreground flex items-center gap-1.5">
            <Move className="h-3 w-3 text-primary" /> Drag landmarks to adjust • Measurements update in real-time
          </p>
        </div>
      )}

      {/* Legend */}
      {imageLoaded && showLandmarks && (
        <div className="absolute bottom-3 right-3 flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-primary" /> AI
          </span>
          <span className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-warning" /> Edited
          </span>
        </div>
      )}
    </div>
  );
}

export { INITIAL_LANDMARKS };
