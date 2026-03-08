/**
 * ═══════════════════════════════════════════════════════════════
 * DISPLACEMENT OVERLAY VIEWER
 * ═══════════════════════════════════════════════════════════════
 *
 * Superimposes pre-treatment and post-treatment landmark positions
 * on a single SVG viewer with color-coded displacement vectors.
 *
 * - Pre landmarks: muted/ghost dots
 * - Post landmarks: solid dots
 * - Vectors: arrows from pre → post, colored by displacement magnitude
 * - Legend with magnitude scale
 */

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { FacialLandmark } from "@/components/clinical/FacialLandmarkViewer";

interface Props {
  preLandmarks: FacialLandmark[];
  postLandmarks: FacialLandmark[];
  className?: string;
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

/** Map displacement magnitude to a HSL color: green (small) → yellow → red (large) */
function magnitudeColor(d: number, maxD: number): string {
  if (maxD === 0) return "hsl(var(--success))";
  const t = Math.min(d / Math.max(maxD, 1), 1); // 0..1
  // green 142° → yellow 48° → red 0°
  const hue = 142 - t * 142;
  return `hsl(${hue}, 80%, 50%)`;
}

export function DisplacementOverlay({ preLandmarks, postLandmarks, className }: Props) {
  const vectors = useMemo(() => {
    const postMap = new Map(postLandmarks.map(l => [l.id, l]));
    return preLandmarks
      .map(pre => {
        const post = postMap.get(pre.id);
        if (!post) return null;
        const d = dist(pre, post);
        return { id: pre.id, name: pre.name, pre, post, dist: d };
      })
      .filter(Boolean) as { id: string; name: string; pre: FacialLandmark; post: FacialLandmark; dist: number }[];
  }, [preLandmarks, postLandmarks]);

  const maxDisplacement = useMemo(() => Math.max(...vectors.map(v => v.dist), 0.01), [vectors]);

  // Arrowhead marker id
  const markerId = "disp-arrow";

  return (
    <div className={cn("relative rounded-lg bg-secondary/30 border border-border overflow-hidden", className)} style={{ height: 500 }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 10 6"
            refX="9"
            refY="3"
            markerWidth="4"
            markerHeight="3"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 3 L 0 6 Z" fill="currentColor" />
          </marker>
        </defs>

        {/* Profile silhouette background */}
        <g opacity="0.1">
          <ellipse cx="50" cy="24" rx="20" ry="15" fill="none" stroke="currentColor" strokeWidth="0.3" />
          <path d="M 53 38 Q 57 44 55 50 Q 52 54 50 56" fill="none" stroke="currentColor" strokeWidth="0.3" />
          <path d="M 37 20 Q 33 28 35 36 Q 38 40 40 42" fill="none" stroke="currentColor" strokeWidth="0.3" />
        </g>

        {/* Displacement vectors */}
        {vectors.map(v => {
          if (v.dist < 0.3) return null; // skip negligible movement
          const color = magnitudeColor(v.dist, maxDisplacement);
          return (
            <g key={`vec-${v.id}`}>
              <line
                x1={v.pre.x} y1={v.pre.y}
                x2={v.post.x} y2={v.post.y}
                stroke={color}
                strokeWidth="0.4"
                markerEnd={`url(#${markerId})`}
                style={{ color }}
              />
            </g>
          );
        })}

        {/* Pre-treatment landmarks (ghost) */}
        {preLandmarks.map(lm => (
          <g key={`pre-${lm.id}`}>
            <circle cx={lm.x} cy={lm.y} r="0.7" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="0.25" strokeDasharray="0.4 0.3" />
            <circle cx={lm.x} cy={lm.y} r="0.35" fill="hsl(var(--muted-foreground))" opacity="0.5" />
          </g>
        ))}

        {/* Post-treatment landmarks (solid) */}
        {postLandmarks.map(lm => (
          <g key={`post-${lm.id}`}>
            <circle cx={lm.x} cy={lm.y} r="0.8" fill="hsl(var(--primary))" />
          </g>
        ))}

        {/* Labels on post landmarks */}
        {vectors.map(v => {
          const label = `${v.name} (${(v.dist * 1.2).toFixed(1)}mm)`;
          const color = magnitudeColor(v.dist, maxDisplacement);
          return (
            <text
              key={`label-${v.id}`}
              x={v.post.x + 1.5}
              y={v.post.y + 0.5}
              fontSize="1.6"
              fill={v.dist < 0.3 ? "hsl(var(--muted-foreground))" : color}
              className="select-none pointer-events-none"
            >
              {label}
            </text>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 rounded-md bg-card/90 backdrop-blur-sm border border-border px-3 py-2 space-y-1.5">
        <p className="text-[9px] font-semibold text-foreground uppercase tracking-wider">Displacement</p>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-[9px] text-muted-foreground">
            <span className="h-2 w-2 rounded-full border border-dashed border-muted-foreground" /> Pre
          </span>
          <span className="flex items-center gap-1 text-[9px] text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-primary" /> Post
          </span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-1.5 w-16 rounded-full" style={{ background: "linear-gradient(90deg, hsl(142,80%,50%), hsl(48,80%,50%), hsl(0,80%,50%))" }} />
          <span className="text-[8px] text-muted-foreground ml-1">0 → {(maxDisplacement * 1.2).toFixed(1)}mm</span>
        </div>
      </div>

      {/* Max displacement badge */}
      <div className="absolute top-3 right-3 rounded-md bg-card/90 backdrop-blur-sm border border-border px-2.5 py-1.5">
        <p className="text-[9px] text-muted-foreground">Max displacement</p>
        <p className="text-sm font-bold text-foreground tabular-nums">{(maxDisplacement * 1.2).toFixed(1)}mm</p>
      </div>
    </div>
  );
}
