/**
 * MULTIPLE ANALYSIS COMPARISON
 * Compare cephalometric measurements across analyses with charts.
 */
import { useState, useMemo } from "react";
import { Plus, BarChart3, Table2, TrendingUp, TrendingDown, Minus, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from "recharts";
import { toast } from "sonner";

interface AnalysisSnapshot {
  id: string;
  name: string;
  date: string;
  measurements: Record<string, number>;
}

const SAMPLE_MEASUREMENTS = [
  "SNA", "SNB", "ANB", "FMA", "IMPA", "Overjet", "Overbite",
  "U1 to SN", "Interincisal", "Nasolabial", "Wits",
];

function generateSampleValues(seed: number): Record<string, number> {
  const values: Record<string, number> = {};
  const means: Record<string, number> = { SNA: 82, SNB: 80, ANB: 2, FMA: 25, IMPA: 90, Overjet: 2.5, Overbite: 2.5, "U1 to SN": 104, Interincisal: 130, Nasolabial: 102, Wits: -1 };
  SAMPLE_MEASUREMENTS.forEach(m => {
    const mean = means[m] || 0;
    values[m] = Math.round((mean + (Math.sin(seed * 0.7 + m.charCodeAt(0)) * mean * 0.08)) * 10) / 10;
  });
  return values;
}

const INITIAL_ANALYSES: AnalysisSnapshot[] = [
  { id: "a1", name: "Initial", date: "2024-01-15", measurements: generateSampleValues(1) },
  { id: "a2", name: "Mid-Treatment", date: "2024-07-20", measurements: generateSampleValues(2) },
  { id: "a3", name: "Final", date: "2025-01-10", measurements: generateSampleValues(3) },
];

const CHART_COLORS = ["hsl(210 100% 50%)", "hsl(0 80% 55%)", "hsl(142 71% 40%)", "hsl(38 92% 50%)", "hsl(280 65% 55%)"];

export function AnalysisComparisonModule() {
  const [analyses, setAnalyses] = useState<AnalysisSnapshot[]>(INITIAL_ANALYSES);
  const [selectedIds, setSelectedIds] = useState<string[]>(["a1", "a3"]);
  const [viewMode, setViewMode] = useState<"table" | "chart" | "progress">("table");
  const [highlightChanges, setHighlightChanges] = useState(true);

  const selected = useMemo(() => analyses.filter(a => selectedIds.includes(a.id)), [analyses, selectedIds]);

  const toggleAnalysis = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const chartData = useMemo(() => {
    return SAMPLE_MEASUREMENTS.map(m => {
      const entry: Record<string, any> = { measurement: m };
      selected.forEach(a => { entry[a.name] = a.measurements[m]; });
      return entry;
    });
  }, [selected]);

  const progressData = useMemo(() => {
    if (selected.length < 2) return [];
    return SAMPLE_MEASUREMENTS.map(m => {
      const entry: Record<string, any> = { measurement: m };
      selected.forEach(a => { entry[a.name] = a.measurements[m]; });
      const first = selected[0].measurements[m] || 0;
      const last = selected[selected.length - 1].measurements[m] || 0;
      entry.delta = Math.round((last - first) * 10) / 10;
      return entry;
    });
  }, [selected]);

  return (
    <div className="space-y-6">
      {/* Analysis Selector */}
      <div className="stat-card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-foreground">Select Analyses to Compare</h3>
          <span className="text-xs text-muted-foreground">{selectedIds.length} selected</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {analyses.map(a => (
            <button key={a.id} onClick={() => toggleAnalysis(a.id)}
              className={cn("rounded-lg border px-4 py-2 text-xs font-medium transition-colors",
                selectedIds.includes(a.id) ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary/30")}>
              <div>{a.name}</div>
              <div className="text-[10px] opacity-60">{a.date}</div>
            </button>
          ))}
        </div>
      </div>

      {/* View Mode */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1">
          {([
            { id: "table" as const, label: "Table", icon: Table2 },
            { id: "chart" as const, label: "Bar Chart", icon: BarChart3 },
            { id: "progress" as const, label: "Progress", icon: TrendingUp },
          ]).map(m => (
            <button key={m.id} onClick={() => setViewMode(m.id)}
              className={cn("flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                viewMode === m.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              <m.icon className="h-3.5 w-3.5" /> {m.label}
            </button>
          ))}
        </div>
        <button onClick={() => setHighlightChanges(!highlightChanges)}
          className={cn("rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
            highlightChanges ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground")}>
          Highlight Changes
        </button>
      </div>

      {/* Table View */}
      {viewMode === "table" && (
        <div className="stat-card p-0 overflow-hidden overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-secondary/20">
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase sticky left-0 bg-secondary/20">Measurement</th>
                {selected.map((a, i) => (
                  <th key={a.id} className="px-4 py-2.5 text-center text-[10px] font-semibold uppercase" style={{ color: CHART_COLORS[i % CHART_COLORS.length] }}>
                    {a.name}<br /><span className="font-normal opacity-60">{a.date}</span>
                  </th>
                ))}
                {selected.length >= 2 && <th className="px-4 py-2.5 text-center text-[10px] font-semibold text-muted-foreground uppercase">Δ Change</th>}
              </tr>
            </thead>
            <tbody>
              {SAMPLE_MEASUREMENTS.map(m => {
                const values = selected.map(a => a.measurements[m] || 0);
                const delta = selected.length >= 2 ? Math.round((values[values.length - 1] - values[0]) * 10) / 10 : null;
                const hasChange = delta !== null && Math.abs(delta) > 1;
                return (
                  <tr key={m} className={cn("border-b border-border last:border-0 transition-colors",
                    highlightChanges && hasChange ? "bg-warning/5" : "hover:bg-secondary/10")}>
                    <td className="px-4 py-2.5 text-sm font-medium text-foreground sticky left-0 bg-card">{m}</td>
                    {values.map((v, i) => (
                      <td key={i} className="px-4 py-2.5 text-center text-sm font-mono text-foreground">{v}</td>
                    ))}
                    {delta !== null && (
                      <td className="px-4 py-2.5 text-center">
                        <span className={cn("inline-flex items-center gap-1 text-xs font-medium",
                          delta > 0 ? "text-success" : delta < 0 ? "text-destructive" : "text-muted-foreground")}>
                          {delta > 0 ? <TrendingUp className="h-3 w-3" /> : delta < 0 ? <TrendingDown className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                          {delta > 0 ? "+" : ""}{delta}
                        </span>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Bar Chart */}
      {viewMode === "chart" && (
        <div className="stat-card">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData} margin={{ left: 10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="measurement" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} angle={-30} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {selected.map((a, i) => (
                <Bar key={a.id} dataKey={a.name} fill={CHART_COLORS[i % CHART_COLORS.length]} radius={[3, 3, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Progress Line Chart */}
      {viewMode === "progress" && selected.length >= 2 && (
        <div className="stat-card">
          <h4 className="text-sm font-semibold text-foreground mb-4">Measurement Progress Over Time</h4>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={selected.map(a => ({ name: a.name, date: a.date, ...a.measurements }))} margin={{ left: 10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              {SAMPLE_MEASUREMENTS.slice(0, 6).map((m, i) => (
                <Line key={m} type="monotone" dataKey={m} stroke={CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={2} dot={{ r: 4 }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
