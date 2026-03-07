import { useState } from "react";
import { Sun, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WindowLevelPreset {
  name: string;
  wc: number;
  ww: number;
}

const PRESETS: WindowLevelPreset[] = [
  { name: "Default", wc: 0, ww: 0 },
  { name: "Bone", wc: 300, ww: 1500 },
  { name: "Lung", wc: -600, ww: 1500 },
  { name: "Brain", wc: 40, ww: 80 },
  { name: "Abdomen", wc: 40, ww: 350 },
  { name: "Soft Tissue", wc: 50, ww: 400 },
  { name: "Liver", wc: 60, ww: 150 },
  { name: "Mediastinum", wc: 50, ww: 500 },
  { name: "Dental", wc: 500, ww: 2500 },
];

interface WindowLevelControlsProps {
  windowCenter: number;
  windowWidth: number;
  defaultWC: number;
  defaultWW: number;
  onWindowChange: (wc: number, ww: number) => void;
  isDicom: boolean;
}

export function WindowLevelControls({
  windowCenter,
  windowWidth,
  defaultWC,
  defaultWW,
  onWindowChange,
  isDicom,
}: WindowLevelControlsProps) {
  const [showPanel, setShowPanel] = useState(false);
  const [activePreset, setActivePreset] = useState<string>("Default");

  if (!isDicom) return null;

  const applyPreset = (preset: WindowLevelPreset) => {
    setActivePreset(preset.name);
    if (preset.name === "Default") {
      onWindowChange(defaultWC, defaultWW);
    } else {
      onWindowChange(preset.wc, preset.ww);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowPanel(!showPanel)}
        className={cn(
          "flex items-center gap-1 rounded px-1.5 py-1 text-[10px] font-medium transition-colors",
          showPanel
            ? "bg-[hsl(var(--viewer-accent))]/15 text-[hsl(var(--viewer-accent))]"
            : "text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30"
        )}
        title="Window/Level (DICOM)"
      >
        <Sun className="h-3.5 w-3.5" />
        <span className="hidden lg:inline">W/L</span>
        <ChevronDown className="h-3 w-3" />
      </button>

      {showPanel && (
        <div className="absolute top-full right-0 mt-1 z-50 w-64 rounded-lg border border-[hsl(var(--viewer-border))] bg-[hsl(var(--viewer-panel))] shadow-xl">
          <div className="p-3 space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">
                Window / Level
              </span>
              <span className="text-[9px] text-[hsl(var(--viewer-fg))]/40">{activePreset}</span>
            </div>

            {/* Manual inputs */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] text-[hsl(var(--viewer-fg))]/40 block mb-1">Window Center</label>
                <input
                  type="number"
                  value={Math.round(windowCenter)}
                  onChange={(e) => {
                    setActivePreset("Custom");
                    onWindowChange(Number(e.target.value), windowWidth);
                  }}
                  className="w-full rounded bg-[hsl(var(--viewer-bg))] border border-[hsl(var(--viewer-border))] px-2 py-1.5 text-[11px] font-mono text-[hsl(var(--viewer-fg))] focus:outline-none focus:ring-1 focus:ring-[hsl(var(--viewer-accent))]"
                />
              </div>
              <div>
                <label className="text-[9px] text-[hsl(var(--viewer-fg))]/40 block mb-1">Window Width</label>
                <input
                  type="number"
                  value={Math.round(windowWidth)}
                  onChange={(e) => {
                    setActivePreset("Custom");
                    onWindowChange(windowCenter, Number(e.target.value));
                  }}
                  className="w-full rounded bg-[hsl(var(--viewer-bg))] border border-[hsl(var(--viewer-border))] px-2 py-1.5 text-[11px] font-mono text-[hsl(var(--viewer-fg))] focus:outline-none focus:ring-1 focus:ring-[hsl(var(--viewer-accent))]"
                />
              </div>
            </div>

            {/* Presets */}
            <div>
              <span className="text-[9px] text-[hsl(var(--viewer-fg))]/40 block mb-1.5">Presets</span>
              <div className="grid grid-cols-3 gap-1">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => applyPreset(preset)}
                    className={cn(
                      "rounded px-2 py-1.5 text-[10px] font-medium transition-colors",
                      activePreset === preset.name
                        ? "bg-[hsl(var(--viewer-accent))]/15 text-[hsl(var(--viewer-accent))] border border-[hsl(var(--viewer-accent))]/30"
                        : "bg-[hsl(var(--viewer-border))]/20 text-[hsl(var(--viewer-fg))]/70 hover:bg-[hsl(var(--viewer-border))]/40 border border-transparent"
                    )}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Current values display */}
            <div className="rounded bg-[hsl(var(--viewer-bg))] p-2 text-[9px] font-mono text-[hsl(var(--viewer-fg))]/50 flex justify-between">
              <span>WC: {Math.round(windowCenter)}</span>
              <span>WW: {Math.round(windowWidth)}</span>
              <span>Range: [{Math.round(windowCenter - windowWidth / 2)}, {Math.round(windowCenter + windowWidth / 2)}]</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
