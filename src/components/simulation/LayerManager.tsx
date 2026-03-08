import { cn } from "@/lib/utils";
import { Eye, EyeOff, Focus, Layers } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import type { StructureConfig } from "./SimulationViewer3D";

interface Props {
  structures: StructureConfig[];
  onToggle: (id: string) => void;
  onOpacityChange: (id: string, opacity: number) => void;
  onColorChange: (id: string, color: string) => void;
  onIsolate: (id: string) => void;
}

export function LayerManager({ structures, onToggle, onOpacityChange, onColorChange, onIsolate }: Props) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 mb-3">
        <Layers className="h-4 w-4 text-primary" />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Structures</h3>
      </div>
      {structures.map((s) => (
        <div
          key={s.id}
          className={cn(
            "rounded-lg border px-3 py-2 transition-colors",
            s.visible ? "border-border bg-card" : "border-transparent bg-muted/30"
          )}
        >
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggle(s.id)}
                className="p-0.5 rounded hover:bg-secondary transition-colors"
              >
                {s.visible ? (
                  <Eye className="h-3.5 w-3.5 text-foreground" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                )}
              </button>
              <input
                type="color"
                value={s.color}
                onChange={(e) => onColorChange(s.id, e.target.value)}
                className="h-4 w-4 rounded-sm border-0 cursor-pointer bg-transparent"
              />
              <span className={cn(
                "text-xs font-medium",
                s.visible ? "text-foreground" : "text-muted-foreground"
              )}>
                {s.label}
              </span>
            </div>
            <Button
              size="icon"
              variant="ghost"
              className="h-5 w-5"
              onClick={() => onIsolate(s.id)}
              title="Isolate"
            >
              <Focus className="h-3 w-3 text-muted-foreground" />
            </Button>
          </div>
          {s.visible && (
            <div className="pl-6">
              <Slider
                value={[s.opacity * 100]}
                onValueChange={([v]) => onOpacityChange(s.id, v / 100)}
                max={100}
                step={5}
                className="w-full"
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
