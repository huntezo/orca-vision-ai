import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, RotateCcw, User } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  type CephBaseline,
  CEPH_NORMS,
  DEFAULT_BASELINE,
  type CephNorm,
} from "@/lib/ceph-simulation-engine";

interface Props {
  baseline: CephBaseline;
  onChange: (baseline: CephBaseline) => void;
}

interface FieldGroup {
  label: string;
  emoji: string;
  keys: (keyof CephBaseline)[];
}

const GROUPS: FieldGroup[] = [
  {
    label: "Skeletal AP",
    emoji: "🦴",
    keys: ["SNA", "SNB", "ANB", "wittsAppraisal"],
  },
  {
    label: "Vertical",
    emoji: "📐",
    keys: ["FMA", "SN_GoGn", "facialAxis", "lowerFaceHeight"],
  },
  {
    label: "Dental",
    emoji: "🦷",
    keys: ["U1_SN", "IMPA", "interincisalAngle", "overjet", "overbite"],
  },
  {
    label: "Soft Tissue",
    emoji: "💋",
    keys: ["upperLipELine", "lowerLipELine", "nasolabialAngle"],
  },
];

const PRESETS: { label: string; baseline: CephBaseline }[] = [
  {
    label: "Class II Div 1",
    baseline: {
      ...DEFAULT_BASELINE,
      SNB: 76, ANB: 6, wittsAppraisal: 5, overjet: 7, overbite: 5,
      IMPA: 95, U1_SN: 108, nasolabialAngle: 95,
    },
  },
  {
    label: "Class III",
    baseline: {
      ...DEFAULT_BASELINE,
      SNA: 79, SNB: 82, ANB: -3, wittsAppraisal: -4,
      overjet: -1, overbite: 1, U1_SN: 112, IMPA: 82,
      upperLipELine: -5, nasolabialAngle: 110,
    },
  },
  {
    label: "High Angle",
    baseline: {
      ...DEFAULT_BASELINE,
      FMA: 33, SN_GoGn: 40, lowerFaceHeight: 62,
      overbite: 0, facialAxis: 85, ANB: 5, SNB: 77,
    },
  },
  {
    label: "Normal",
    baseline: DEFAULT_BASELINE,
  },
];

function deviationColor(value: number, norm: CephNorm): string {
  const sd = Math.abs((value - norm.mean) / norm.sd);
  if (sd <= 1) return "text-emerald-500";
  if (sd <= 2) return "text-amber-500";
  if (sd <= 3) return "text-orange-500";
  return "text-destructive";
}

export function BaselineEditor({ baseline, onChange }: Props) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "Skeletal AP": true,
  });

  const handleFieldChange = (key: keyof CephBaseline, raw: string) => {
    const val = parseFloat(raw);
    if (isNaN(val)) return;
    onChange({ ...baseline, [key]: val });
  };

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Patient Baseline
        </h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 text-[10px] gap-1 px-2"
          onClick={() => onChange(DEFAULT_BASELINE)}
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </Button>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <Badge
            key={p.label}
            variant="outline"
            className="text-[9px] cursor-pointer hover:bg-accent transition-colors"
            onClick={() => onChange(p.baseline)}
          >
            <User className="h-2.5 w-2.5 mr-0.5" />
            {p.label}
          </Badge>
        ))}
      </div>

      <Separator />

      {/* Grouped Fields */}
      {GROUPS.map((group) => (
        <Collapsible
          key={group.label}
          open={openGroups[group.label] ?? false}
          onOpenChange={() => toggleGroup(group.label)}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full px-2 py-1.5 rounded-md hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-1.5">
              <span className="text-xs">{group.emoji}</span>
              <span className="text-[10px] font-semibold text-foreground">
                {group.label}
              </span>
            </div>
            <ChevronDown
              className={cn(
                "h-3 w-3 text-muted-foreground transition-transform",
                openGroups[group.label] && "rotate-180"
              )}
            />
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-1 pt-1 px-1">
            {group.keys.map((key) => {
              const norm = CEPH_NORMS[key];
              const value = baseline[key];
              return (
                <div key={key} className="flex items-center gap-2">
                  <Label className="text-[9px] text-muted-foreground w-[100px] truncate">
                    {norm.label}
                  </Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={value}
                    onChange={(e) => handleFieldChange(key, e.target.value)}
                    className="h-6 w-16 text-[10px] text-center px-1 font-mono"
                  />
                  <span className="text-[8px] text-muted-foreground w-4">
                    {norm.unit}
                  </span>
                  <span
                    className={cn(
                      "text-[8px] font-medium w-10 text-right",
                      deviationColor(value, norm)
                    )}
                  >
                    {norm.mean}{norm.unit}
                  </span>
                </div>
              );
            })}
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  );
}
