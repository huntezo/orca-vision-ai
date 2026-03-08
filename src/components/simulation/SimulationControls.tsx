import { useState } from "react";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  RotateCcw, Play, Undo2, Minus, Plus,
  Bone, Smile, Crown
} from "lucide-react";
import type { SimulationParams } from "./SimulationViewer3D";

interface Props {
  params: SimulationParams;
  onChange: (params: SimulationParams) => void;
  onReset: () => void;
  onApply: () => void;
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (v: number) => void;
}

function SliderRow({ label, value, min, max, step = 0.5, unit, onChange }: SliderRowProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-foreground">{label}</span>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" className="h-5 w-5" onClick={() => onChange(Math.max(min, value - step))}>
            <Minus className="h-3 w-3" />
          </Button>
          <Input
            type="number"
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-6 w-14 text-[10px] text-center px-1"
            step={step}
            min={min}
            max={max}
          />
          <span className="text-[9px] text-muted-foreground w-5">{unit}</span>
          <Button size="icon" variant="ghost" className="h-5 w-5" onClick={() => onChange(Math.min(max, value + step))}>
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </div>
      <Slider
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        min={min}
        max={max}
        step={step}
      />
    </div>
  );
}

export function SimulationControls({ params, onChange, onReset, onApply }: Props) {
  const update = (key: keyof SimulationParams, value: number) => {
    onChange({ ...params, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Treatment Simulation
        </h3>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" className="h-7 px-2 text-[10px]" onClick={onReset}>
            <RotateCcw className="h-3 w-3 mr-1" /> Reset
          </Button>
        </div>
      </div>

      <Tabs defaultValue="skeletal" className="w-full">
        <TabsList className="w-full h-8 grid grid-cols-3">
          <TabsTrigger value="skeletal" className="text-[10px] gap-1">
            <Bone className="h-3 w-3" /> Skeletal
          </TabsTrigger>
          <TabsTrigger value="dental" className="text-[10px] gap-1">
            <Crown className="h-3 w-3" /> Dental
          </TabsTrigger>
          <TabsTrigger value="soft" className="text-[10px] gap-1">
            <Smile className="h-3 w-3" /> Soft Tissue
          </TabsTrigger>
        </TabsList>

        <TabsContent value="skeletal" className="space-y-3 mt-3">
          <SliderRow label="Maxillary Advance" value={params.maxAdvance} min={-10} max={10} unit="mm" onChange={(v) => update("maxAdvance", v)} />
          <SliderRow label="Mandibular Advance" value={params.mandAdvance} min={-10} max={10} unit="mm" onChange={(v) => update("mandAdvance", v)} />
          <SliderRow label="Max. Rotation" value={params.maxRotation} min={-10} max={10} unit="°" onChange={(v) => update("maxRotation", v)} />
          <SliderRow label="Mand. Rotation" value={params.mandRotation} min={-10} max={10} unit="°" onChange={(v) => update("mandRotation", v)} />
          <SliderRow label="Vertical Change" value={params.verticalChange} min={-8} max={8} unit="mm" onChange={(v) => update("verticalChange", v)} />
        </TabsContent>

        <TabsContent value="dental" className="space-y-3 mt-3">
          <SliderRow label="Incisor Inclination" value={params.incisorInclination} min={-15} max={15} unit="°" onChange={(v) => update("incisorInclination", v)} />
          <SliderRow label="Arch Expansion" value={params.archExpansion} min={-5} max={10} unit="mm" onChange={(v) => update("archExpansion", v)} />
        </TabsContent>

        <TabsContent value="soft" className="space-y-3 mt-3">
          <SliderRow label="Lip Projection" value={params.lipProjection} min={-8} max={8} unit="mm" onChange={(v) => update("lipProjection", v)} />
          <SliderRow label="Chin Projection" value={params.chinProjection} min={-8} max={8} unit="mm" onChange={(v) => update("chinProjection", v)} />
        </TabsContent>
      </Tabs>

      <Button onClick={onApply} className="w-full h-8 text-xs">
        <Play className="h-3 w-3 mr-1.5" /> Apply Simulation
      </Button>
    </div>
  );
}
