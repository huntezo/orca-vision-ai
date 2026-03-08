import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { SimulationParams } from "./SimulationViewer3D";

interface MeasurementRow {
  name: string;
  before: number;
  unit: string;
  normal?: string;
  category: string;
  paramKey?: keyof SimulationParams;
  factor?: number;
}

const MEASUREMENTS: MeasurementRow[] = [
  { name: "SNA", before: 82, unit: "°", normal: "82 ± 2", category: "Skeletal", paramKey: "maxAdvance", factor: 0.5 },
  { name: "SNB", before: 78, unit: "°", normal: "80 ± 2", category: "Skeletal", paramKey: "mandAdvance", factor: 0.5 },
  { name: "ANB", before: 4, unit: "°", normal: "2 ± 2", category: "Skeletal" },
  { name: "FMA", before: 25, unit: "°", normal: "25 ± 3", category: "Skeletal", paramKey: "mandRotation", factor: 0.3 },
  { name: "U1 to SN", before: 104, unit: "°", normal: "104 ± 6", category: "Dental", paramKey: "incisorInclination", factor: 1 },
  { name: "IMPA", before: 90, unit: "°", normal: "90 ± 5", category: "Dental", paramKey: "incisorInclination", factor: 0.5 },
  { name: "Overjet", before: 5, unit: "mm", normal: "2-3", category: "Dental" },
  { name: "Upper Lip to E-line", before: -2, unit: "mm", normal: "-4 ± 2", category: "Soft Tissue", paramKey: "lipProjection", factor: 0.3 },
  { name: "Lower Lip to E-line", before: -1, unit: "mm", normal: "-2 ± 2", category: "Soft Tissue", paramKey: "lipProjection", factor: 0.2 },
  { name: "Nasolabial Angle", before: 102, unit: "°", normal: "102 ± 8", category: "Soft Tissue" },
];

interface Props {
  params: SimulationParams;
}

export function MeasurementDeltaTable({ params }: Props) {
  const categories = [...new Set(MEASUREMENTS.map(m => m.category))];

  const getAfter = (m: MeasurementRow): number => {
    if (!m.paramKey || !m.factor) return m.before;
    return Math.round((m.before + (params[m.paramKey] as number) * m.factor) * 10) / 10;
  };

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Measurements
      </h3>
      {categories.map((cat) => {
        const rows = MEASUREMENTS.filter(m => m.category === cat);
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
                  </tr>
                </thead>
                <tbody>
                  {rows.map((m) => {
                    const after = getAfter(m);
                    const delta = Math.round((after - m.before) * 10) / 10;
                    return (
                      <tr key={m.name} className="border-t border-border/50 hover:bg-muted/30">
                        <td className="px-2 py-1 font-medium text-foreground">{m.name}</td>
                        <td className="px-2 py-1 text-right text-muted-foreground">{m.before}{m.unit}</td>
                        <td className="px-2 py-1 text-right font-medium text-foreground">{after}{m.unit}</td>
                        <td className={cn(
                          "px-2 py-1 text-right font-medium",
                          delta > 0 ? "text-primary" : delta < 0 ? "text-destructive" : "text-muted-foreground"
                        )}>
                          <span className="inline-flex items-center gap-0.5">
                            {delta > 0 ? <TrendingUp className="h-2.5 w-2.5" /> :
                              delta < 0 ? <TrendingDown className="h-2.5 w-2.5" /> :
                                <Minus className="h-2.5 w-2.5" />}
                            {delta > 0 ? "+" : ""}{delta}
                          </span>
                        </td>
                        <td className="px-2 py-1 text-right text-muted-foreground">{m.normal || "—"}</td>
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
