/**
 * ═══════════════════════════════════════════════════════════════
 * DISPLACEMENT OVERLAY VIEWER
 * ═══════════════════════════════════════════════════════════════
 *
 * Superimposes pre-treatment and post-treatment landmark positions
 * on a single SVG viewer with color-coded displacement vectors.
 *
 * Features an animated morph mode that interpolates landmarks
 * from pre → post positions over a looping timeline.
 */

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { cn } from "@/lib/utils";
import { Play, Pause, RotateCcw } from "lucide-react";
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
  const t = Math.min(d / Math.max(maxD, 1), 1);
  const hue = 142 - t * 142;
  return `hsl(${hue}, 80%, 50%)`;
}

/** Smooth ease-in-out */
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

/** Lerp between two values */
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

const CYCLE_DURATION = 2500; // ms for one pre→post morph
const PAUSE_AT_ENDS = 600;  // ms pause at pre/post positions

export function DisplacementOverlay({ preLandmarks, postLandmarks, className }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0 = pre, 1 = post
  const rafRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const directionRef = useRef<1 | -1>(1); // 1 = forward, -1 = backward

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

  // Animation loop: pre → post → pre (ping-pong)
  const animate = useCallback((timestamp: number) => {
    if (!startTimeRef.current) startTimeRef.current = timestamp;
    const elapsed = timestamp - startTimeRef.current;
    const totalCycle = CYCLE_DURATION + PAUSE_AT_ENDS;

    if (elapsed < PAUSE_AT_ENDS) {
      // Pause at current end
    } else {
      const morphElapsed = elapsed - PAUSE_AT_ENDS;
      const rawT = Math.min(morphElapsed / CYCLE_DURATION, 1);
      const easedT = easeInOut(rawT);

      if (directionRef.current === 1) {
        setProgress(easedT);
      } else {
        setProgress(1 - easedT);
      }

      if (rawT >= 1) {
        // Flip direction and restart
        directionRef.current = directionRef.current === 1 ? -1 : 1;
        startTimeRef.current = timestamp;
      }
    }

    rafRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    if (isPlaying) {
      startTimeRef.current = 0;
      rafRef.current = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(rafRef.current);
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, animate]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setProgress(0);
    directionRef.current = 1;
  }, []);

  // Interpolated landmark positions
  const interpolatedLandmarks = useMemo(() => {
    return vectors.map(v => ({
      ...v,
      cx: lerp(v.pre.x, v.post.x, progress),
      cy: lerp(v.pre.y, v.post.y, progress),
    }));
  }, [vectors, progress]);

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

        {/* Displacement vector trails (always visible, faded) */}
        {vectors.map(v => {
          if (v.dist < 0.3) return null;
          const color = magnitudeColor(v.dist, maxDisplacement);
          return (
            <line
              key={`trail-${v.id}`}
              x1={v.pre.x} y1={v.pre.y}
              x2={v.post.x} y2={v.post.y}
              stroke={color}
              strokeWidth="0.2"
              opacity="0.25"
              strokeDasharray="0.5 0.3"
            />
          );
        })}

        {/* Displacement vectors (partial, up to current progress) */}
        {vectors.map(v => {
          if (v.dist < 0.3) return null;
          const color = magnitudeColor(v.dist, maxDisplacement);
          const ix = lerp(v.pre.x, v.post.x, progress);
          const iy = lerp(v.pre.y, v.post.y, progress);
          return (
            <line
              key={`vec-${v.id}`}
              x1={v.pre.x} y1={v.pre.y}
              x2={ix} y2={iy}
              stroke={color}
              strokeWidth="0.4"
              markerEnd={progress > 0.05 ? `url(#${markerId})` : undefined}
              style={{ color }}
            />
          );
        })}

        {/* Pre-treatment landmarks (ghost, always visible) */}
        {preLandmarks.map(lm => (
          <g key={`pre-${lm.id}`}>
            <circle cx={lm.x} cy={lm.y} r="0.7" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="0.25" strokeDasharray="0.4 0.3" />
            <circle cx={lm.x} cy={lm.y} r="0.35" fill="hsl(var(--muted-foreground))" opacity="0.4" />
          </g>
        ))}

        {/* Post-treatment target landmarks (ghost, always visible) */}
        {postLandmarks.map(lm => (
          <g key={`post-target-${lm.id}`} opacity="0.25">
            <circle cx={lm.x} cy={lm.y} r="0.6" fill="none" stroke="hsl(var(--primary))" strokeWidth="0.2" strokeDasharray="0.3 0.3" />
          </g>
        ))}

        {/* Animated interpolated landmarks */}
        {interpolatedLandmarks.map(v => {
          const color = magnitudeColor(v.dist, maxDisplacement);
          return (
            <g key={`interp-${v.id}`}>
              {/* Glow ring */}
              <circle
                cx={v.cx} cy={v.cy} r="1.4"
                fill="none"
                stroke={v.dist < 0.3 ? "hsl(var(--primary))" : color}
                strokeWidth="0.15"
                opacity={0.3 + progress * 0.3}
              />
              {/* Main dot */}
              <circle
                cx={v.cx} cy={v.cy}
                r="0.8"
                fill={v.dist < 0.3 ? "hsl(var(--primary))" : color}
              />
              {/* Label */}
              <text
                x={v.cx + 1.5}
                y={v.cy + 0.5}
                fontSize="1.6"
                fill={v.dist < 0.3 ? "hsl(var(--muted-foreground))" : color}
                className="select-none pointer-events-none"
              >
                {v.name} ({(v.dist * 1.2).toFixed(1)}mm)
              </text>
            </g>
          );
        })}
      </svg>

      {/* Playback controls */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5 animate-fade-in">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="rounded-full bg-card/90 backdrop-blur-sm border border-border p-2 text-foreground hover:bg-secondary transition-colors"
          title={isPlaying ? "Pause" : "Play morph animation"}
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
        <button
          onClick={handleReset}
          className="rounded-full bg-card/90 backdrop-blur-sm border border-border p-2 text-foreground hover:bg-secondary transition-colors"
          title="Reset to pre-treatment"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        {/* Progress bar */}
        <div className="rounded-full bg-card/90 backdrop-blur-sm border border-border px-3 py-1.5 flex items-center gap-2 min-w-[120px]">
          <span className="text-[9px] font-medium text-muted-foreground w-6">Pre</span>
          <div className="flex-1 h-1 rounded-full bg-muted relative overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-primary transition-[width] duration-75"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <span className="text-[9px] font-medium text-primary w-7">Post</span>
        </div>
      </div>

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
          <span className="flex items-center gap-1 text-[9px] text-muted-foreground">
            <span className="h-2 w-2 rounded-full" style={{ background: "linear-gradient(135deg, hsl(var(--muted-foreground)), hsl(var(--primary)))" }} /> Morphing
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
