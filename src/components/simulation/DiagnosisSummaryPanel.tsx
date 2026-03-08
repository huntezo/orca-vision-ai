import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  AlertTriangle, CheckCircle2, ArrowRight, Sparkles, Info,
  TrendingUp, TrendingDown
} from "lucide-react";
import {
  type CephDiagnosis,
  type TreatmentSuggestion,
  type CephBaseline,
  type SeverityLevel,
  diagnoseFromBaseline,
  deriveTreatmentSuggestions,
} from "@/lib/ceph-simulation-engine";
import type { SimulationParams } from "./SimulationViewer3D";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Props {
  baseline: CephBaseline;
  onApplySuggestions: (params: SimulationParams) => void;
}

const severityColor: Record<SeverityLevel, string> = {
  normal: "text-emerald-500",
  mild: "text-amber-500",
  moderate: "text-orange-500",
  severe: "text-destructive",
};

const severityBadge: Record<SeverityLevel, string> = {
  normal: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  mild: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  moderate: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  severe: "bg-destructive/10 text-destructive border-destructive/20",
};

const categoryIcons: Record<string, string> = {
  skeletal: "🦴",
  dental: "🦷",
  soft: "💋",
};

export function DiagnosisSummaryPanel({ baseline, onApplySuggestions }: Props) {
  const diagnosis = diagnoseFromBaseline(baseline);
  const suggestions = deriveTreatmentSuggestions(diagnosis, baseline);

  const handleApply = () => {
    const params: SimulationParams = {
      maxAdvance: 0, mandAdvance: 0, maxRotation: 0, mandRotation: 0,
      verticalChange: 0, incisorInclination: 0, archExpansion: 0,
      lipProjection: 0, chinProjection: 0,
    };
    for (const s of suggestions) {
      params[s.param] = Math.round(s.suggestedValue * 10) / 10;
    }
    onApplySuggestions(params);
  };

  const abnormalFindings = diagnosis.findings.filter(f => f.severity !== "normal");

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Cephalometric Diagnosis
        </h3>
      </div>

      {/* Classification Summary */}
      <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">
            Skeletal Class {diagnosis.skeletalClass}
          </span>
          <Badge variant="outline" className="text-[9px] h-4">
            {diagnosis.growthPattern}
          </Badge>
        </div>
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          {diagnosis.summary}
        </p>

        <div className="flex flex-wrap gap-1.5 mt-1">
          {diagnosis.maxillaPosition !== "normal" && (
            <Badge variant="outline" className="text-[9px] h-4">
              Mx: {diagnosis.maxillaPosition}
            </Badge>
          )}
          {diagnosis.mandiblePosition !== "normal" && (
            <Badge variant="outline" className="text-[9px] h-4">
              Md: {diagnosis.mandiblePosition}
            </Badge>
          )}
          {diagnosis.dentalCompensation && (
            <Badge variant="outline" className="text-[9px] h-4 bg-amber-500/10 text-amber-600 border-amber-500/20">
              Dental compensation
            </Badge>
          )}
        </div>
      </div>

      {/* Abnormal Findings */}
      {abnormalFindings.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
            Key Findings ({abnormalFindings.length})
          </p>
          <div className="space-y-1">
            {abnormalFindings.map((f, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-md border border-border/50 px-2 py-1.5 bg-card"
              >
                <span className={cn("mt-0.5", severityColor[f.severity])}>
                  {f.severity === "normal" ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertTriangle className="h-3 w-3" />
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-medium text-foreground">
                      {f.measurement}
                    </span>
                    <span className="text-[9px] text-muted-foreground">
                      {f.value}{f.norm.unit}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn("text-[8px] h-3.5 px-1", severityBadge[f.severity])}
                    >
                      {f.severity}
                    </Badge>
                  </div>
                  <p className="text-[9px] text-muted-foreground mt-0.5">
                    {f.interpretation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Separator />

      {/* Treatment Suggestions */}
      {suggestions.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
              Suggested Movements
            </p>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-3 w-3 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent side="left" className="max-w-[200px]">
                  <p className="text-[10px]">
                    Treatment suggestions derived from cephalometric diagnosis.
                    Apply to auto-fill simulation controls.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <div className="space-y-1">
            {suggestions.map((s, i) => (
              <div
                key={i}
                className="flex items-center gap-2 rounded-md border border-border/50 px-2 py-1.5 bg-card"
              >
                <span className="text-[10px]">{categoryIcons[s.category]}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-medium text-foreground truncate">
                    {s.rationale}
                  </p>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  {s.suggestedValue > 0 ? (
                    <TrendingUp className="h-2.5 w-2.5 text-primary" />
                  ) : (
                    <TrendingDown className="h-2.5 w-2.5 text-destructive" />
                  )}
                  <span className={cn(
                    "text-[10px] font-mono font-medium",
                    s.suggestedValue > 0 ? "text-primary" : "text-destructive"
                  )}>
                    {s.suggestedValue > 0 ? "+" : ""}{s.suggestedValue}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <Button
            size="sm"
            className="w-full h-7 text-[10px] gap-1.5"
            onClick={handleApply}
          >
            <Sparkles className="h-3 w-3" />
            Apply Suggested Treatment Plan
          </Button>
        </div>
      )}
    </div>
  );
}
