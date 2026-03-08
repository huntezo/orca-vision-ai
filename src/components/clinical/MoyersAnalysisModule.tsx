/**
 * ═══════════════════════════════════════════════════════════════
 * MOYERS MIXED DENTITION ANALYSIS MODULE
 * ═══════════════════════════════════════════════════════════════
 *
 * Predicts combined width of unerupted canines and premolars
 * using mandibular incisor sum and Moyers probability tables.
 *
 * References:
 *   Moyers RE. Handbook of Orthodontics, 4th ed. 1988.
 */

import { useState, useMemo, useCallback } from "react";
import { cn } from "@/lib/utils";
import {
  Calculator, BarChart3, Brain, FileText, Download, Save,
  ChevronDown, ChevronUp, AlertTriangle, CheckCircle, Info,
  RotateCcw, Ruler, Edit2,
} from "lucide-react";
import { generateMoyersPDF } from "@/lib/pdf-reports";
import { useSaveReport } from "@/hooks/use-case-persistence";

// ─── Moyers Probability Tables (mm) ───
// Rows keyed by mandibular incisor sum (mm), columns by percentile
// Values = predicted canine + premolar width for one quadrant

type Percentile = "95" | "85" | "75" | "65" | "50" | "35" | "25" | "15" | "5";
const PERCENTILES: Percentile[] = ["95", "85", "75", "65", "50", "35", "25", "15", "5"];

// Maxillary prediction table
const MOYERS_UPPER: Record<number, Record<Percentile, number>> = {
  19.5: { "95": 21.6, "85": 21.0, "75": 20.6, "65": 20.4, "50": 20.0, "35": 19.6, "25": 19.4, "15": 19.0, "5": 18.5 },
  20.0: { "95": 21.8, "85": 21.2, "75": 20.9, "65": 20.6, "50": 20.2, "35": 19.9, "25": 19.6, "15": 19.2, "5": 18.7 },
  20.5: { "95": 22.1, "85": 21.5, "75": 21.1, "65": 20.8, "50": 20.4, "35": 20.1, "25": 19.8, "15": 19.4, "5": 18.9 },
  21.0: { "95": 22.4, "85": 21.8, "75": 21.4, "65": 21.1, "50": 20.7, "35": 20.3, "25": 20.0, "15": 19.7, "5": 19.1 },
  21.5: { "95": 22.6, "85": 22.0, "75": 21.6, "65": 21.3, "50": 20.9, "35": 20.6, "25": 20.3, "15": 19.9, "5": 19.3 },
  22.0: { "95": 22.9, "85": 22.3, "75": 21.9, "65": 21.5, "50": 21.1, "35": 20.8, "25": 20.5, "15": 20.1, "5": 19.5 },
  22.5: { "95": 23.1, "85": 22.5, "75": 22.1, "65": 21.8, "50": 21.4, "35": 21.0, "25": 20.7, "15": 20.3, "5": 19.8 },
  23.0: { "95": 23.4, "85": 22.8, "75": 22.4, "65": 22.0, "50": 21.6, "35": 21.2, "25": 20.9, "15": 20.6, "5": 20.0 },
  23.5: { "95": 23.6, "85": 23.0, "75": 22.6, "65": 22.3, "50": 21.9, "35": 21.5, "25": 21.2, "15": 20.8, "5": 20.2 },
  24.0: { "95": 23.9, "85": 23.3, "75": 22.9, "65": 22.5, "50": 22.1, "35": 21.7, "25": 21.4, "15": 21.0, "5": 20.4 },
  24.5: { "95": 24.1, "85": 23.5, "75": 23.1, "65": 22.8, "50": 22.4, "35": 22.0, "25": 21.6, "15": 21.2, "5": 20.6 },
  25.0: { "95": 24.4, "85": 23.8, "75": 23.4, "65": 23.0, "50": 22.6, "35": 22.2, "25": 21.9, "15": 21.5, "5": 20.9 },
  25.5: { "95": 24.6, "85": 24.0, "75": 23.6, "65": 23.2, "50": 22.8, "35": 22.4, "25": 22.1, "15": 21.7, "5": 21.1 },
  26.0: { "95": 24.9, "85": 24.3, "75": 23.9, "65": 23.5, "50": 23.1, "35": 22.7, "25": 22.3, "15": 21.9, "5": 21.3 },
};

// Mandibular prediction table
const MOYERS_LOWER: Record<number, Record<Percentile, number>> = {
  19.5: { "95": 21.1, "85": 20.5, "75": 20.1, "65": 19.8, "50": 19.4, "35": 19.0, "25": 18.7, "15": 18.4, "5": 17.7 },
  20.0: { "95": 21.4, "85": 20.8, "75": 20.4, "65": 20.0, "50": 19.6, "35": 19.3, "25": 19.0, "15": 18.6, "5": 17.9 },
  20.5: { "95": 21.6, "85": 21.0, "75": 20.6, "65": 20.3, "50": 19.9, "35": 19.5, "25": 19.2, "15": 18.8, "5": 18.2 },
  21.0: { "95": 21.9, "85": 21.3, "75": 20.9, "65": 20.5, "50": 20.1, "35": 19.8, "25": 19.4, "15": 19.1, "5": 18.4 },
  21.5: { "95": 22.1, "85": 21.5, "75": 21.1, "65": 20.8, "50": 20.4, "35": 20.0, "25": 19.7, "15": 19.3, "5": 18.6 },
  22.0: { "95": 22.4, "85": 21.8, "75": 21.4, "65": 21.0, "50": 20.6, "35": 20.2, "25": 19.9, "15": 19.5, "5": 18.9 },
  22.5: { "95": 22.6, "85": 22.0, "75": 21.6, "65": 21.3, "50": 20.9, "35": 20.5, "25": 20.1, "15": 19.8, "5": 19.1 },
  23.0: { "95": 22.9, "85": 22.3, "75": 21.9, "65": 21.5, "50": 21.1, "35": 20.7, "25": 20.4, "15": 20.0, "5": 19.3 },
  23.5: { "95": 23.1, "85": 22.5, "75": 22.1, "65": 21.8, "50": 21.4, "35": 21.0, "25": 20.6, "15": 20.2, "5": 19.6 },
  24.0: { "95": 23.4, "85": 22.8, "75": 22.4, "65": 22.0, "50": 21.6, "35": 21.2, "25": 20.9, "15": 20.5, "5": 19.8 },
  24.5: { "95": 23.6, "85": 23.0, "75": 22.6, "65": 22.2, "50": 21.8, "35": 21.5, "25": 21.1, "15": 20.7, "5": 20.0 },
  25.0: { "95": 23.9, "85": 23.3, "75": 22.9, "65": 22.5, "50": 22.1, "35": 21.7, "25": 21.3, "15": 20.9, "5": 20.3 },
  25.5: { "95": 24.1, "85": 23.5, "75": 23.1, "65": 22.7, "50": 22.3, "35": 21.9, "25": 21.6, "15": 21.2, "5": 20.5 },
  26.0: { "95": 24.4, "85": 23.8, "75": 23.3, "65": 23.0, "50": 22.6, "35": 22.2, "25": 21.8, "15": 21.4, "5": 20.7 },
};

const VALID_SUMS = Object.keys(MOYERS_UPPER).map(Number);

function nearestSum(val: number): number {
  const rounded = Math.round(val * 2) / 2; // round to nearest 0.5
  return Math.max(VALID_SUMS[0], Math.min(VALID_SUMS[VALID_SUMS.length - 1], rounded));
}

function interpolate(table: Record<number, Record<Percentile, number>>, sum: number, pct: Percentile): number {
  const ns = nearestSum(sum);
  const row = table[ns];
  if (row) return row[pct];
  // Linear interpolation between nearest rows
  const lower = VALID_SUMS.filter(s => s <= sum).pop() ?? VALID_SUMS[0];
  const upper = VALID_SUMS.filter(s => s >= sum).shift() ?? VALID_SUMS[VALID_SUMS.length - 1];
  if (lower === upper) return table[lower][pct];
  const t = (sum - lower) / (upper - lower);
  return +(table[lower][pct] + t * (table[upper][pct] - table[lower][pct])).toFixed(1);
}

interface MoyersResult {
  arch: "upper" | "lower";
  percentile: Percentile;
  predictedWidth: number; // one quadrant
  predictedBilateral: number; // both quadrants
  availableSpace: number;
  requiredSpace: number;
  discrepancy: number;
  classification: string;
}

function classifyDiscrepancy(d: number): string {
  if (d > 1) return "spacing";
  if (d >= -1) return "well-aligned";
  if (d >= -4) return "mild-crowding";
  if (d >= -8) return "moderate-crowding";
  return "severe-crowding";
}

// ═══════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════

export function MoyersAnalysisModule() {
  // ─── Mandibular incisor widths (31-42) ───
  const [incisors, setIncisors] = useState({
    "31": 5.4, "32": 5.9, "41": 5.4, "42": 5.9,
  });
  const [selectedPercentile, setSelectedPercentile] = useState<Percentile>("75");
  const [upperAvailable, setUpperAvailable] = useState(22.0);
  const [lowerAvailable, setLowerAvailable] = useState(21.0);
  const [showReport, setShowReport] = useState(false);
  const [showFullTable, setShowFullTable] = useState(false);

  const saveReport = useSaveReport();

  const incisorSum = useMemo(() =>
    +(incisors["31"] + incisors["32"] + incisors["41"] + incisors["42"]).toFixed(1),
    [incisors]
  );

  const results = useMemo((): { upper: MoyersResult; lower: MoyersResult } => {
    const upperPredicted = interpolate(MOYERS_UPPER, incisorSum, selectedPercentile);
    const lowerPredicted = interpolate(MOYERS_LOWER, incisorSum, selectedPercentile);
    const upperDisc = +(upperAvailable - upperPredicted).toFixed(1);
    const lowerDisc = +(lowerAvailable - lowerPredicted).toFixed(1);
    return {
      upper: {
        arch: "upper", percentile: selectedPercentile,
        predictedWidth: upperPredicted, predictedBilateral: +(upperPredicted * 2).toFixed(1),
        availableSpace: upperAvailable, requiredSpace: upperPredicted,
        discrepancy: upperDisc, classification: classifyDiscrepancy(upperDisc),
      },
      lower: {
        arch: "lower", percentile: selectedPercentile,
        predictedWidth: lowerPredicted, predictedBilateral: +(lowerPredicted * 2).toFixed(1),
        availableSpace: lowerAvailable, requiredSpace: lowerPredicted,
        discrepancy: lowerDisc, classification: classifyDiscrepancy(lowerDisc),
      },
    };
  }, [incisorSum, selectedPercentile, upperAvailable, lowerAvailable]);

  // Full probability row for current incisor sum
  const upperRow = useMemo(() =>
    PERCENTILES.map(p => ({ percentile: p, value: interpolate(MOYERS_UPPER, incisorSum, p) })),
    [incisorSum]
  );
  const lowerRow = useMemo(() =>
    PERCENTILES.map(p => ({ percentile: p, value: interpolate(MOYERS_LOWER, incisorSum, p) })),
    [incisorSum]
  );

  const updateIncisor = useCallback((tooth: keyof typeof incisors, val: number) => {
    setIncisors(prev => ({ ...prev, [tooth]: val }));
  }, []);

  const handleExportPDF = useCallback(() => {
    generateMoyersPDF({
      patient: { name: "Sarah Johnson", id: "P-1001", age: "8y", gender: "Female", doctor: "Dr. Ahmad Hassan", caseId: "CASE-1001" },
      incisorWidths: incisors,
      incisorSum,
      selectedPercentile,
      upperResult: results.upper,
      lowerResult: results.lower,
      upperRow,
      lowerRow,
    });
    saveReport("CASE-1001", "cephalometric", "Moyers Mixed Dentition Analysis", { incisorSum, selectedPercentile });
  }, [incisors, incisorSum, selectedPercentile, results, upperRow, lowerRow, saveReport]);

  const formatClass = (c: string) => c.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  const discColor = (d: number) => {
    if (d > 1) return "text-primary";
    if (d >= -1) return "text-success";
    if (d >= -4) return "text-warning";
    return "text-destructive";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Calculator className="h-4.5 w-4.5 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">Moyers Mixed Dentition Analysis</h2>
            <p className="text-xs text-muted-foreground">Predict unerupted canine &amp; premolar widths from mandibular incisors</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowReport(!showReport)} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
            <FileText className="h-3 w-3" /> {showReport ? "Hide" : "Show"} Report
          </button>
          <button onClick={handleExportPDF} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
            <Download className="h-3 w-3" /> Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left: Incisor Input ── */}
        <div className="space-y-4">
          {/* Incisor widths */}
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Ruler className="h-3.5 w-3.5 text-primary" /> Mandibular Incisor Widths
            </h3>
            <p className="text-xs text-muted-foreground mb-4">Measure mesiodistal widths of the four mandibular incisors.</p>
            <div className="grid grid-cols-2 gap-3">
              {(Object.entries(incisors) as [keyof typeof incisors, number][]).map(([tooth, width]) => (
                <div key={tooth} className="flex flex-col">
                  <label className="text-[10px] font-semibold text-muted-foreground uppercase mb-1">Tooth #{tooth}</label>
                  <div className="flex items-center gap-1">
                    <input type="number" value={width} step={0.1} min={3} max={9}
                      onChange={e => updateIncisor(tooth, Number(e.target.value))}
                      className="w-full text-sm font-mono bg-transparent border border-input rounded-md px-2.5 py-1.5 focus:ring-2 focus:ring-ring focus:outline-none text-center" />
                    <span className="text-xs text-muted-foreground">mm</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-lg bg-primary/5 border border-primary/20 p-3 text-center">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase">Sum of Incisors</span>
              <p className="text-2xl font-bold text-primary">{incisorSum} <span className="text-sm font-normal text-muted-foreground">mm</span></p>
            </div>
          </div>

          {/* Percentile Selection */}
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <BarChart3 className="h-3.5 w-3.5 text-primary" /> Probability Level
            </h3>
            <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1 flex-wrap">
              {PERCENTILES.map(p => (
                <button key={p} onClick={() => setSelectedPercentile(p)}
                  className={cn("rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                    selectedPercentile === p ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  {p}%
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-md bg-accent/50 p-2.5">
              <Info className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                The <strong>75th percentile</strong> is most commonly used clinically. Higher percentiles are more conservative (predict larger teeth).
              </p>
            </div>
          </div>

          {/* Available Space */}
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3">Available Space (per quadrant)</h3>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase mb-1 block">Upper Arch</label>
                <div className="flex items-center gap-1">
                  <input type="number" value={upperAvailable} step={0.5} min={10} max={35}
                    onChange={e => setUpperAvailable(Number(e.target.value))}
                    className="w-full text-sm font-mono bg-transparent border border-input rounded-md px-2.5 py-1.5 focus:ring-2 focus:ring-ring focus:outline-none text-center" />
                  <span className="text-xs text-muted-foreground">mm</span>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase mb-1 block">Lower Arch</label>
                <div className="flex items-center gap-1">
                  <input type="number" value={lowerAvailable} step={0.5} min={10} max={35}
                    onChange={e => setLowerAvailable(Number(e.target.value))}
                    className="w-full text-sm font-mono bg-transparent border border-input rounded-md px-2.5 py-1.5 focus:ring-2 focus:ring-ring focus:outline-none text-center" />
                  <span className="text-xs text-muted-foreground">mm</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Center: Results ── */}
        <div className="lg:col-span-2 space-y-4">
          {/* Prediction Results Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[results.upper, results.lower].map(r => (
              <div key={r.arch} className="stat-card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-foreground capitalize">{r.arch} Arch Prediction</h3>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">{r.percentile}th %ile</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Predicted C+PM width (1 quad)</span>
                    <span className="text-sm font-bold text-foreground">{r.predictedWidth} mm</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Bilateral prediction</span>
                    <span className="text-sm font-medium text-foreground">{r.predictedBilateral} mm</span>
                  </div>
                  <div className="border-t border-border my-2" />
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Available space</span>
                    <span className="text-sm font-medium text-foreground">{r.availableSpace} mm</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Required space</span>
                    <span className="text-sm font-medium text-foreground">{r.requiredSpace} mm</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Discrepancy</span>
                    <span className={cn("text-sm font-bold", discColor(r.discrepancy))}>
                      {r.discrepancy > 0 ? "+" : ""}{r.discrepancy} mm
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Classification</span>
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      r.classification === "well-aligned" ? "bg-success/10 text-success"
                      : r.classification === "spacing" ? "bg-primary/10 text-primary"
                      : r.classification.includes("severe") ? "bg-destructive/10 text-destructive"
                      : "bg-warning/10 text-warning"
                    )}>
                      {formatClass(r.classification)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Full Probability Table */}
          <div className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <BarChart3 className="h-3.5 w-3.5 text-primary" /> Probability Table for Σ = {incisorSum} mm
              </h3>
              <button onClick={() => setShowFullTable(!showFullTable)} className="flex items-center gap-1 text-xs text-primary font-medium hover:underline">
                {showFullTable ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                {showFullTable ? "Collapse" : "Show all rows"}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/20">
                    <th className="px-3 py-2 text-left text-[10px] font-semibold text-muted-foreground uppercase">Arch</th>
                    {PERCENTILES.map(p => (
                      <th key={p} className={cn("px-3 py-2 text-center text-[10px] font-semibold uppercase",
                        p === selectedPercentile ? "text-primary bg-primary/5" : "text-muted-foreground")}>
                        {p}%
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="px-3 py-2 text-xs font-medium text-foreground">Maxillary</td>
                    {upperRow.map(({ percentile, value }) => (
                      <td key={percentile} className={cn("px-3 py-2 text-center text-xs font-mono",
                        percentile === selectedPercentile ? "font-bold text-primary bg-primary/5" : "text-foreground")}>
                        {value}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-border">
                    <td className="px-3 py-2 text-xs font-medium text-foreground">Mandibular</td>
                    {lowerRow.map(({ percentile, value }) => (
                      <td key={percentile} className={cn("px-3 py-2 text-center text-xs font-mono",
                        percentile === selectedPercentile ? "font-bold text-primary bg-primary/5" : "text-foreground")}>
                        {value}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {showFullTable && (
              <div className="mt-4 overflow-x-auto">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-2">Maxillary — All Incisor Sums</p>
                <table className="w-full mb-4">
                  <thead>
                    <tr className="border-b border-border bg-secondary/20">
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-muted-foreground">Σ (mm)</th>
                      {PERCENTILES.map(p => (
                        <th key={p} className={cn("px-2 py-1.5 text-center text-[10px] font-semibold",
                          p === selectedPercentile ? "text-primary" : "text-muted-foreground")}>{p}%</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {VALID_SUMS.map(sum => (
                      <tr key={sum} className={cn("border-b border-border last:border-0",
                        nearestSum(incisorSum) === sum ? "bg-primary/5" : "hover:bg-secondary/10")}>
                        <td className="px-2 py-1 text-xs font-medium text-foreground">{sum}</td>
                        {PERCENTILES.map(p => (
                          <td key={p} className={cn("px-2 py-1 text-center text-[10px] font-mono",
                            p === selectedPercentile && nearestSum(incisorSum) === sum ? "font-bold text-primary" : "text-foreground/80")}>
                            {MOYERS_UPPER[sum][p]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>

                <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-2">Mandibular — All Incisor Sums</p>
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-secondary/20">
                      <th className="px-2 py-1.5 text-left text-[10px] font-semibold text-muted-foreground">Σ (mm)</th>
                      {PERCENTILES.map(p => (
                        <th key={p} className={cn("px-2 py-1.5 text-center text-[10px] font-semibold",
                          p === selectedPercentile ? "text-primary" : "text-muted-foreground")}>{p}%</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {VALID_SUMS.map(sum => (
                      <tr key={sum} className={cn("border-b border-border last:border-0",
                        nearestSum(incisorSum) === sum ? "bg-primary/5" : "hover:bg-secondary/10")}>
                        <td className="px-2 py-1 text-xs font-medium text-foreground">{sum}</td>
                        {PERCENTILES.map(p => (
                          <td key={p} className={cn("px-2 py-1 text-center text-[10px] font-mono",
                            p === selectedPercentile && nearestSum(incisorSum) === sum ? "font-bold text-primary" : "text-foreground/80")}>
                            {MOYERS_LOWER[sum][p]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Visual: Bar chart comparison */}
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-4">Space Analysis Visualization</h3>
            <div className="space-y-4">
              {[results.upper, results.lower].map(r => {
                const maxVal = Math.max(r.availableSpace, r.requiredSpace) * 1.15;
                return (
                  <div key={r.arch}>
                    <span className="text-xs font-semibold text-foreground capitalize mb-1.5 block">{r.arch} Arch</span>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground w-16">Available</span>
                        <div className="flex-1 bg-secondary/30 rounded-full h-5 overflow-hidden">
                          <div className="h-full rounded-full bg-primary/70 flex items-center justify-end pr-2 transition-all"
                            style={{ width: `${(r.availableSpace / maxVal) * 100}%` }}>
                            <span className="text-[9px] font-bold text-primary-foreground">{r.availableSpace}mm</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground w-16">Required</span>
                        <div className="flex-1 bg-secondary/30 rounded-full h-5 overflow-hidden">
                          <div className={cn("h-full rounded-full flex items-center justify-end pr-2 transition-all",
                            r.discrepancy >= -1 ? "bg-success/70" : r.discrepancy >= -4 ? "bg-warning/70" : "bg-destructive/70")}
                            style={{ width: `${(r.requiredSpace / maxVal) * 100}%` }}>
                            <span className="text-[9px] font-bold text-white">{r.requiredSpace}mm</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Report Panel ── */}
      {showReport && (
        <div className="stat-card border-primary/20 bg-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Moyers Analysis Report</h3>
            </div>
            <button onClick={handleExportPDF} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
              <Download className="h-3 w-3" /> Export PDF
            </button>
          </div>

          <div className="space-y-4 text-xs text-foreground/90 leading-relaxed">
            <div>
              <h4 className="font-semibold text-foreground mb-1">Methodology</h4>
              <p>Moyers mixed dentition analysis uses the sum of mandibular incisor widths ({incisorSum} mm) to predict
                the combined mesiodistal width of unerupted canines and premolars at the {selectedPercentile}th percentile probability level.</p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-1">Findings</h4>
              <ul className="space-y-1">
                <li className="flex items-start gap-2">
                  {results.upper.discrepancy >= -1
                    ? <CheckCircle className="h-3.5 w-3.5 text-success mt-0.5 shrink-0" />
                    : <AlertTriangle className="h-3.5 w-3.5 text-warning mt-0.5 shrink-0" />}
                  <span><strong>Upper arch:</strong> Predicted canine+premolar width = {results.upper.predictedWidth} mm/quadrant.
                    Available space = {results.upper.availableSpace} mm. Discrepancy = <strong className={discColor(results.upper.discrepancy)}>
                    {results.upper.discrepancy > 0 ? "+" : ""}{results.upper.discrepancy} mm</strong> ({formatClass(results.upper.classification)}).</span>
                </li>
                <li className="flex items-start gap-2">
                  {results.lower.discrepancy >= -1
                    ? <CheckCircle className="h-3.5 w-3.5 text-success mt-0.5 shrink-0" />
                    : <AlertTriangle className="h-3.5 w-3.5 text-warning mt-0.5 shrink-0" />}
                  <span><strong>Lower arch:</strong> Predicted canine+premolar width = {results.lower.predictedWidth} mm/quadrant.
                    Available space = {results.lower.availableSpace} mm. Discrepancy = <strong className={discColor(results.lower.discrepancy)}>
                    {results.lower.discrepancy > 0 ? "+" : ""}{results.lower.discrepancy} mm</strong> ({formatClass(results.lower.classification)}).</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-1">Clinical Interpretation</h4>
              <p>
                {results.upper.discrepancy >= -1 && results.lower.discrepancy >= -1
                  ? "Both arches show adequate space for eruption of permanent canines and premolars. No interceptive treatment indicated at this time. Continue monitoring eruption sequence."
                  : results.upper.discrepancy < -4 || results.lower.discrepancy < -4
                  ? "Significant space deficiency detected. Consider serial extraction, space management with lingual arch, or early orthodontic intervention. Re-evaluate with Tanaka-Johnston analysis for comparison."
                  : "Mild to moderate space deficiency noted. Consider space maintenance, arch expansion, or interproximal reduction at the appropriate developmental stage. Monitor eruption pattern closely."}
              </p>
            </div>

            <div className="rounded-md bg-accent/50 p-2.5 flex items-start gap-2">
              <Brain className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
              <p className="text-[10px] text-muted-foreground">
                <strong>AI Integration Point:</strong> Future versions will use AI-segmented panoramic radiographs to automatically measure
                incisor widths and developing tooth bud dimensions for real-time prediction refinement.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
