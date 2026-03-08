import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus, CheckCircle2, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SimulationParams } from "./SimulationViewer3D";
import {
  type CephBaseline,
  type ComputedMeasurement,
  computeSimulatedMeasurements,
  DEFAULT_BASELINE,
} from "@/lib/ceph-simulation-engine";

interface Props {
  params: SimulationParams;
  baseline?: CephBaseline;
}

export function MeasurementDeltaTable({ params, baseline = DEFAULT_BASELINE }: Props) {
  const measurements = computeSimulatedMeasurements(baseline, params);
  const categories = [...new Set(measurements.map(m => m.category))];

  const improved = measurements.filter(m => {
    const beforeDev = Math.abs(m.before - m.norm.mean);
    const afterDev = Math.abs(m.after - m.norm.mean);
    return afterDev < beforeDev && m.delta !== 0;
  }).length;
  const total = measurements.filter(m => m.delta !== 0).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Measurements
        </h3>
        {total > 0 && (
          <Badge variant="outline" className="text-[9px] h-4">
            {improved}/{total} toward norm
          </Badge>
        )}
      </div>

      {categories.map((cat) => {
        const rows = measurements.filter(m => m.category === cat);
        return (
          <div key={cat}>
            <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">{cat}</p>
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-[10px]">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="text-left font-medium px-2 py-1 text-muted-foreground">Measure</th>
                    <th className="text-right font-medium px-2 py-1 text-muted-foreground">Before</th>
                    <th className="text-right font-medium px-2 py-1 text-muted-foreground">After</th>
                    <th className="text-right font-medium px-2 py-1 text-muted-foreground">Δ</th>
                    <th className="text-right font-medium px-2 py-1 text-muted-foreground">Norm</th>
                    <th className="text-center font-medium px-1 py-1 text-muted-foreground w-6"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((m) => {
                    const beforeInRange = Math.abs(m.before - m.norm.mean) <= m.norm.sd;
                    const afterInRange = m.inNormalRange;
                    const improving = !beforeInRange && afterInRange;
                    const worsening = beforeInRange && !afterInRange && m.delta !== 0;

                    return (
                      <tr key={m.key} className={cn(
                        "border-t border-border/50 hover:bg-muted/30",
                        improving && "bg-emerald-500/5",
                        worsening && "bg-destructive/5"
                      )}>
                        <td className="px-2 py-1 font-medium text-foreground">{m.label}</td>
                        <td className={cn(
                          "px-2 py-1 text-right",
                          !beforeInRange ? "text-amber-500" : "text-muted-foreground"
                        )}>
                          {m.before}{m.unit}
                        </td>
                        <td className={cn(
                          "px-2 py-1 text-right font-medium",
                          afterInRange ? "text-foreground" : "text-amber-500"
                        )}>
                          {m.after}{m.unit}
                        </td>
                        <td className={cn(
                          "px-2 py-1 text-right font-medium",
                          m.delta > 0 ? "text-primary" : m.delta < 0 ? "text-destructive" : "text-muted-foreground"
                        )}>
                          <span className="inline-flex items-center gap-0.5">
                            {m.delta > 0 ? <TrendingUp className="h-2.5 w-2.5" /> :
                              m.delta < 0 ? <TrendingDown className="h-2.5 w-2.5" /> :
                                <Minus className="h-2.5 w-2.5" />}
                            {m.delta > 0 ? "+" : ""}{m.delta}
                          </span>
                        </td>
                        <td className="px-2 py-1 text-right text-muted-foreground">
                          {m.norm.mean}±{m.norm.sd}
                        </td>
                        <td className="px-1 py-1 text-center">
                          {improving ? (
                            <CheckCircle2 className="h-3 w-3 text-emerald-500 inline" />
                          ) : worsening ? (
                            <AlertCircle className="h-3 w-3 text-destructive inline" />
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
