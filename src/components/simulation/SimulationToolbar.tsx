import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Eye, EyeOff, Landmark, Ruler, Grid3x3,
  Camera, Download, FileText, Sun, Moon,
  SplitSquareHorizontal
} from "lucide-react";

interface Props {
  showLandmarks: boolean;
  onToggleLandmarks: () => void;
  showPlanes: boolean;
  onTogglePlanes: () => void;
  darkEnv: boolean;
  onToggleDarkEnv: () => void;
  onExportPDF: () => void;
  onSnapshot: () => void;
}

export function SimulationToolbar({
  showLandmarks, onToggleLandmarks,
  showPlanes, onTogglePlanes,
  darkEnv, onToggleDarkEnv,
  onExportPDF, onSnapshot,
}: Props) {
  const tools = [
    { icon: showLandmarks ? Landmark : EyeOff, label: "Landmarks", onClick: onToggleLandmarks, active: showLandmarks },
    { icon: showPlanes ? Grid3x3 : EyeOff, label: "Ref. Planes", onClick: onTogglePlanes, active: showPlanes },
    { icon: darkEnv ? Moon : Sun, label: "Environment", onClick: onToggleDarkEnv, active: darkEnv },
    { icon: Camera, label: "Snapshot", onClick: onSnapshot, active: false },
    { icon: FileText, label: "Export PDF", onClick: onExportPDF, active: false },
  ];

  return (
    <div className="flex items-center gap-1 bg-card rounded-lg border border-border px-2 py-1.5">
      {tools.map((tool) => (
        <Tooltip key={tool.label}>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              variant={tool.active ? "default" : "ghost"}
              className={cn("h-7 w-7", tool.active && "bg-primary/10 text-primary hover:bg-primary/20")}
              onClick={tool.onClick}
            >
              <tool.icon className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">{tool.label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
