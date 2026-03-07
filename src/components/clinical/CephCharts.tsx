import { useState } from "react";
import { cn } from "@/lib/utils";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, Cell } from "recharts";
import type { CephMeasurement } from "@/lib/ceph-engine";

interface CephChartsProps {
  measurements: CephMeasurement[];
}

type ChartMode = "radar" | "skeletal" | "dental" | "soft_tissue" | "deviation";

export function CephCharts({ measurements }: CephChartsProps) {
  const [mode, setMode] = useState<ChartMode>("radar");

  const modes: { id: ChartMode; label: string }[] = [
    { id: "radar", label: "Radar" },
    { id: "skeletal", label: "Skeletal" },
    { id: "dental", label: "Dental" },
    { id: "soft_tissue", label: "Soft Tissue" },
    { id: "deviation", label: "Deviation" },
  ];

  // Radar chart data — normalize values to percentage of normal
  const radarData = measurements.slice(0, 12).map(m => ({
    name: m.name,
    value: Math.round((m.value / m.normalMean) * 100),
    normal: 100,
  }));

  // Bar chart for specific category
  const getCategoryData = (cat: string) =>
    measurements.filter(m => m.category === cat).map(m => ({
      name: m.name,
      value: m.value,
      normal: m.normalMean,
      deviation: m.deviation,
      status: m.status,
    }));

  // Deviation chart
  const deviationData = measurements.map(m => ({
    name: m.name,
    deviation: m.deviation,
    status: m.status,
  }));

  const deviationColors: Record<string, string> = {
    normal: "hsl(var(--success))",
    mild: "hsl(var(--warning))",
    moderate: "hsl(var(--warning))",
    severe: "hsl(var(--destructive))",
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1 w-fit">
        {modes.map(m => (
          <button key={m.id} onClick={() => setMode(m.id)} className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors", mode === m.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            {m.label}
          </button>
        ))}
      </div>

      <div className="stat-card">
        {mode === "radar" && (
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">Cephalometric Radar Chart</h3>
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="name" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} />
                <PolarRadiusAxis domain={[60, 140]} tick={{ fontSize: 8, fill: "hsl(var(--muted-foreground))" }} />
                <Radar name="Patient" dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} strokeWidth={2} />
                <Radar name="Normal" dataKey="normal" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.05} strokeWidth={1} strokeDasharray="4 4" />
              </RadarChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-6 justify-center mt-2">
              <span className="flex items-center gap-1.5 text-xs"><span className="h-2 w-2 rounded-full bg-primary" /> Patient</span>
              <span className="flex items-center gap-1.5 text-xs"><span className="h-2 w-2 rounded-full bg-success" /> Normal</span>
            </div>
          </div>
        )}

        {(mode === "skeletal" || mode === "dental" || mode === "soft_tissue") && (
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">{mode === "skeletal" ? "Skeletal" : mode === "dental" ? "Dental" : "Soft Tissue"} Chart</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={getCategoryData(mode)} layout="vertical" margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} width={75} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="normal" fill="hsl(var(--success))" fillOpacity={0.2} radius={[0, 4, 4, 0]} name="Normal" />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} name="Patient">
                  {getCategoryData(mode).map((entry, i) => (
                    <Cell key={i} fill={deviationColors[entry.status]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {mode === "deviation" && (
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">Deviation from Normal</h3>
            <ResponsiveContainer width="100%" height={Math.max(400, deviationData.length * 24)}>
              <BarChart data={deviationData} layout="vertical" margin={{ left: 100 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} width={95} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <ReferenceLine x={0} stroke="hsl(var(--foreground))" strokeWidth={1} />
                <Bar dataKey="deviation" radius={[0, 4, 4, 0]} name="Deviation">
                  {deviationData.map((entry, i) => (
                    <Cell key={i} fill={deviationColors[entry.status]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
