import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, SkipBack, SkipForward, Camera } from "lucide-react";

interface Stage {
  index: number;
  label: string;
  description?: string;
}

const DEFAULT_STAGES: Stage[] = [
  { index: 0, label: "Current", description: "Initial presentation" },
  { index: 1, label: "Phase 1", description: "Alignment & leveling" },
  { index: 2, label: "Intermediate", description: "Space closure" },
  { index: 3, label: "Final", description: "Predicted outcome" },
];

interface Props {
  currentStage: number;
  onStageChange: (stage: number) => void;
  onSnapshot: () => void;
  stages?: Stage[];
}

export function TimelineSlider({ currentStage, onStageChange, onSnapshot, stages = DEFAULT_STAGES }: Props) {
  const [playing, setPlaying] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        onStageChange(currentStage >= stages.length - 1 ? 0 : currentStage + 1);
      }, 1500);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playing, currentStage, stages.length, onStageChange]);

  // Stop playing when reaching end
  useEffect(() => {
    if (playing && currentStage >= stages.length - 1) {
      setPlaying(false);
    }
  }, [currentStage, playing, stages.length]);

  return (
    <div className="bg-card rounded-xl border border-border p-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Treatment Timeline
        </h4>
        <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" onClick={onSnapshot}>
          <Camera className="h-3 w-3 mr-1" /> Snapshot
        </Button>
      </div>

      {/* Stage markers */}
      <div className="flex items-center justify-between mb-1 px-1">
        {stages.map((s) => (
          <button
            key={s.index}
            onClick={() => onStageChange(s.index)}
            className={cn(
              "flex flex-col items-center gap-0.5 transition-all",
              currentStage === s.index ? "scale-110" : "opacity-60 hover:opacity-100"
            )}
          >
            <div className={cn(
              "h-2.5 w-2.5 rounded-full border-2 transition-colors",
              currentStage >= s.index
                ? "bg-primary border-primary"
                : "bg-muted border-border"
            )} />
            <span className={cn(
              "text-[8px] font-medium",
              currentStage === s.index ? "text-primary" : "text-muted-foreground"
            )}>
              {s.label}
            </span>
          </button>
        ))}
      </div>

      {/* Progress line */}
      <div className="px-1 mb-2">
        <Slider
          value={[currentStage]}
          onValueChange={([v]) => onStageChange(v)}
          min={0}
          max={stages.length - 1}
          step={1}
        />
      </div>

      {/* Playback controls */}
      <div className="flex items-center justify-center gap-2">
        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => onStageChange(0)}>
          <SkipBack className="h-3.5 w-3.5" />
        </Button>
        <Button
          size="icon"
          variant={playing ? "default" : "outline"}
          className="h-8 w-8"
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => onStageChange(Math.min(stages.length - 1, currentStage + 1))}>
          <SkipForward className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Stage description */}
      {stages[currentStage]?.description && (
        <p className="text-center text-[9px] text-muted-foreground mt-1.5">
          {stages[currentStage].description}
        </p>
      )}
    </div>
  );
}
