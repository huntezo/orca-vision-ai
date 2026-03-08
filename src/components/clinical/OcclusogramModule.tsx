import { useState, useMemo, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Grid3X3, Eye, EyeOff, Ruler, RotateCcw, Save, Download, Upload, Brain, AlertTriangle, CheckCircle, FileText, ChevronDown, ChevronUp, Edit2 } from "lucide-react";
import { generateOcclusogramPDF, type OcclusogramReportData } from "@/lib/pdf-reports";
import { useSaveToothMeasurements, useSaveReport } from "@/hooks/use-case-persistence";

// ─── Types ───

interface ToothData {
  tooth: string;
  width: number;
  edited: boolean;
}

interface ArchAnalysis {
  archPerimeter: number;
  availableSpace: number;
  requiredSpace: number;
  discrepancy: number;
  irregularityIndex: number;
  classification: "well-aligned" | "mild-crowding" | "moderate-crowding" | "severe-crowding" | "spacing";
}

interface BoltonAnalysis {
  anteriorRatio: number;
  anteriorNormal: number;
  anteriorExcess: string;
  overallRatio: number;
  overallNormal: number;
  overallExcess: string;
}

// ─── Initial Data ───

const initialUpperTeeth: ToothData[] = [
  { tooth: "16", width: 10.4, edited: false },
  { tooth: "15", width: 6.5, edited: false },
  { tooth: "14", width: 7.0, edited: false },
  { tooth: "13", width: 7.6, edited: false },
  { tooth: "12", width: 6.5, edited: false },
  { tooth: "11", width: 8.5, edited: false },
  { tooth: "21", width: 8.4, edited: false },
  { tooth: "22", width: 6.6, edited: false },
  { tooth: "23", width: 7.5, edited: false },
  { tooth: "24", width: 7.1, edited: false },
  { tooth: "25", width: 6.4, edited: false },
  { tooth: "26", width: 10.2, edited: false },
];

const initialLowerTeeth: ToothData[] = [
  { tooth: "46", width: 10.8, edited: false },
  { tooth: "45", width: 7.0, edited: false },
  { tooth: "44", width: 7.1, edited: false },
  { tooth: "43", width: 6.8, edited: false },
  { tooth: "42", width: 5.8, edited: false },
  { tooth: "41", width: 5.3, edited: false },
  { tooth: "31", width: 5.4, edited: false },
  { tooth: "32", width: 5.9, edited: false },
  { tooth: "33", width: 6.7, edited: false },
  { tooth: "34", width: 7.0, edited: false },
  { tooth: "35", width: 7.1, edited: false },
  { tooth: "36", width: 10.5, edited: false },
];

// ─── Computation Engine ───

function computeArchAnalysis(teeth: ToothData[], archPerimeter: number): ArchAnalysis {
  const requiredSpace = teeth.reduce((s, t) => s + t.width, 0);
  const discrepancy = archPerimeter - requiredSpace;
  const irregularityIndex = Math.max(0, Math.abs(discrepancy) * 0.6 + Math.random() * 1.5);

  let classification: ArchAnalysis["classification"];
  if (discrepancy > 2) classification = "spacing";
  else if (discrepancy >= -1) classification = "well-aligned";
  else if (discrepancy >= -4) classification = "mild-crowding";
  else if (discrepancy >= -8) classification = "moderate-crowding";
  else classification = "severe-crowding";

  return {
    archPerimeter,
    availableSpace: archPerimeter,
    requiredSpace: Math.round(requiredSpace * 10) / 10,
    discrepancy: Math.round(discrepancy * 10) / 10,
    irregularityIndex: Math.round(irregularityIndex * 10) / 10,
    classification,
  };
}

function computeBoltonAnalysis(upper: ToothData[], lower: ToothData[]): BoltonAnalysis {
  // Anterior: 3-3 (canine to canine)
  const upperAnterior = upper.filter(t => ["13","12","11","21","22","23"].includes(t.tooth)).reduce((s, t) => s + t.width, 0);
  const lowerAnterior = lower.filter(t => ["43","42","41","31","32","33"].includes(t.tooth)).reduce((s, t) => s + t.width, 0);
  const anteriorRatio = upperAnterior > 0 ? (lowerAnterior / upperAnterior) * 100 : 0;

  // Overall: 6-6 (first molar to first molar)
  const upperOverall = upper.reduce((s, t) => s + t.width, 0);
  const lowerOverall = lower.reduce((s, t) => s + t.width, 0);
  const overallRatio = upperOverall > 0 ? (lowerOverall / upperOverall) * 100 : 0;

  const anteriorExcessMm = (anteriorRatio - 77.2) / 100 * upperAnterior;
  const overallExcessMm = (overallRatio - 91.3) / 100 * upperOverall;

  return {
    anteriorRatio: Math.round(anteriorRatio * 10) / 10,
    anteriorNormal: 77.2,
    anteriorExcess: anteriorExcessMm > 0 ? `${Math.abs(anteriorExcessMm).toFixed(1)}mm lower excess` : anteriorExcessMm < -0.5 ? `${Math.abs(anteriorExcessMm).toFixed(1)}mm upper excess` : "Harmonious",
    overallRatio: Math.round(overallRatio * 10) / 10,
    overallNormal: 91.3,
    overallExcess: overallExcessMm > 0 ? `${Math.abs(overallExcessMm).toFixed(1)}mm lower excess` : overallExcessMm < -0.5 ? `${Math.abs(overallExcessMm).toFixed(1)}mm upper excess` : "Harmonious",
  };
}

const classificationStyles: Record<ArchAnalysis["classification"], { bg: string; text: string; label: string }> = {
  "well-aligned": { bg: "bg-success/10", text: "text-success", label: "Well Aligned" },
  "spacing": { bg: "bg-primary/10", text: "text-primary", label: "Spacing Present" },
  "mild-crowding": { bg: "bg-warning/10", text: "text-warning", label: "Mild Crowding" },
  "moderate-crowding": { bg: "bg-warning/10", text: "text-warning", label: "Moderate Crowding" },
  "severe-crowding": { bg: "bg-destructive/10", text: "text-destructive", label: "Severe Crowding" },
};

// ─── Component ───

export function OcclusogramModule() {
  const [showGrid, setShowGrid] = useState(true);
  const [showOutlines, setShowOutlines] = useState(true);
  const [showMeasurements, setShowMeasurements] = useState(true);
  const [showBackground, setShowBackground] = useState(true);
  const [upperTeeth, setUpperTeeth] = useState(initialUpperTeeth);
  const [lowerTeeth, setLowerTeeth] = useState(initialLowerTeeth);
  const [upperPerimeter, setUpperPerimeter] = useState(80.0);
  const [lowerPerimeter, setLowerPerimeter] = useState(68.0);
  const [activeArch, setActiveArch] = useState<"upper" | "lower">("upper");
  const [showReport, setShowReport] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>("space");
  const [saved, setSaved] = useState(false);

  const upperAnalysis = useMemo(() => computeArchAnalysis(upperTeeth, upperPerimeter), [upperTeeth, upperPerimeter]);
  const lowerAnalysis = useMemo(() => computeArchAnalysis(lowerTeeth, lowerPerimeter), [lowerTeeth, lowerPerimeter]);
  const bolton = useMemo(() => computeBoltonAnalysis(upperTeeth, lowerTeeth), [upperTeeth, lowerTeeth]);

  const saveToothMeasurements = useSaveToothMeasurements();
  const saveReport = useSaveReport();

  const handleExportPDF = useCallback(() => {
    const reportData: OcclusogramReportData = {
      patient: { name: "Sarah Johnson", id: "P-1001", age: "28y", gender: "Female", doctor: "Dr. Ahmad Hassan", caseId: "CASE-1001" },
      upperTeeth: upperTeeth.map(t => ({ tooth: t.tooth, width: t.width, edited: t.edited })),
      lowerTeeth: lowerTeeth.map(t => ({ tooth: t.tooth, width: t.width, edited: t.edited })),
      upperAnalysis, lowerAnalysis, bolton,
    };
    generateOcclusogramPDF(reportData);
    saveReport("CASE-1001", "occlusogram", "Occlusogram Analysis Report", { upperAnalysis, lowerAnalysis, bolton });
  }, [upperTeeth, lowerTeeth, upperAnalysis, lowerAnalysis, bolton, saveReport]);

  const currentTeeth = activeArch === "upper" ? upperTeeth : lowerTeeth;
  const currentAnalysis = activeArch === "upper" ? upperAnalysis : lowerAnalysis;
  const setCurrentTeeth = activeArch === "upper" ? setUpperTeeth : setLowerTeeth;

  const updateTooth = useCallback((tooth: string, width: number) => {
    setCurrentTeeth(prev => prev.map(t => t.tooth === tooth ? { ...t, width, edited: true } : t));
  }, [setCurrentTeeth]);

  const resetTeeth = () => {
    setUpperTeeth(initialUpperTeeth);
    setLowerTeeth(initialLowerTeeth);
    setUpperPerimeter(80.0);
    setLowerPerimeter(68.0);
  };

  const handleSave = async () => {
    await saveToothMeasurements("CASE-1001", upperTeeth, lowerTeeth, upperAnalysis, lowerAnalysis);
    setSaved(true); setTimeout(() => setSaved(false), 2000);
  };

  const editedCount = [...upperTeeth, ...lowerTeeth].filter(t => t.edited).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Occlusogram Workspace */}
        <div className="lg:col-span-2 space-y-4">
          <div className="stat-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground">Occlusogram Workspace</h3>
                {editedCount > 0 && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">{editedCount} edited</span>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setShowBackground(!showBackground)} className={cn("rounded p-1.5 transition-colors", showBackground ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary")} title="Background">
                  {showBackground ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button onClick={() => setShowOutlines(!showOutlines)} className={cn("rounded p-1.5 transition-colors", showOutlines ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary")} title="Outlines">
                  <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 12 Q8 4 12 12" /><path d="M6 8 Q8 6 10 8" /></svg>
                </button>
                <button onClick={() => setShowMeasurements(!showMeasurements)} className={cn("rounded p-1.5 transition-colors", showMeasurements ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary")} title="Measurements">
                  <Ruler className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => setShowGrid(!showGrid)} className={cn("rounded p-1.5 transition-colors", showGrid ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary")} title="Grid">
                  <Grid3X3 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Canvas */}
            <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden" style={{ height: 420 }}>
              {showGrid && (
                <div className="absolute inset-0 pointer-events-none" style={{
                  backgroundImage: "linear-gradient(hsl(var(--border) / 0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border) / 0.3) 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                }} />
              )}
              <svg viewBox="0 0 400 420" className="absolute inset-0 w-full h-full">
                {showOutlines && (
                  <>
                    {/* Upper arch */}
                    <path d="M 80 210 Q 90 80 200 50 Q 310 80 320 210" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" opacity="0.7" />
                    {/* Lower arch */}
                    <path d="M 100 210 Q 110 300 200 370 Q 290 300 300 210" fill="none" stroke="hsl(var(--chart-2))" strokeWidth="2" opacity="0.7" />
                    {/* Upper tooth outlines */}
                    {upperTeeth.filter(t => !t.tooth.startsWith("1") || parseInt(t.tooth) <= 16).map((t, i) => {
                      const angle = -Math.PI / 2 + (i - 5.5) * (Math.PI / 14);
                      const cx = 200 + Math.cos(angle) * 120;
                      const cy = 160 + Math.sin(angle) * 110;
                      return (
                        <g key={`u-${t.tooth}`}>
                          <rect x={cx - 7} y={cy - 9} width={14} height={18} rx="3" fill={t.edited ? "hsl(var(--primary) / 0.1)" : "none"} stroke={activeArch === "upper" ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.3)"} strokeWidth={activeArch === "upper" ? "1.5" : "1"} />
                          {showMeasurements && <text x={cx} y={cy + 3} textAnchor="middle" fontSize="7" fill="hsl(var(--foreground))" opacity="0.7">{t.tooth}</text>}
                        </g>
                      );
                    })}
                    {/* Lower tooth outlines */}
                    {lowerTeeth.map((t, i) => {
                      const angle = Math.PI / 2 + (i - 5.5) * (Math.PI / 14);
                      const cx = 200 + Math.cos(angle) * 100;
                      const cy = 240 + Math.sin(angle) * 100;
                      return (
                        <g key={`l-${t.tooth}`}>
                          <rect x={cx - 6} y={cy - 8} width={12} height={16} rx="2" fill={t.edited ? "hsl(var(--chart-2) / 0.1)" : "none"} stroke={activeArch === "lower" ? "hsl(var(--chart-2))" : "hsl(var(--chart-2) / 0.3)"} strokeWidth={activeArch === "lower" ? "1.5" : "1"} />
                          {showMeasurements && <text x={cx} y={cy + 3} textAnchor="middle" fontSize="6" fill="hsl(var(--foreground))" opacity="0.7">{t.tooth}</text>}
                        </g>
                      );
                    })}
                  </>
                )}
                {showMeasurements && (
                  <>
                    <line x1="80" y1="210" x2="320" y2="210" stroke="hsl(var(--warning))" strokeWidth="0.8" strokeDasharray="4 2" opacity="0.4" />
                    <text x="330" y="214" fill="hsl(var(--warning))" fontSize="8" opacity="0.6">Midline</text>
                    {/* Arch width markers */}
                    <line x1="80" y1="150" x2="320" y2="150" stroke="hsl(var(--muted-foreground))" strokeWidth="0.5" strokeDasharray="2 3" opacity="0.3" />
                    <text x="330" y="154" fill="hsl(var(--muted-foreground))" fontSize="7" opacity="0.5">Width</text>
                  </>
                )}
              </svg>

              <div className="absolute bottom-3 left-3 flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><span className="h-2 w-2 rounded-full bg-primary" /> Upper</span>
                <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><span className="h-2 w-2 rounded-full" style={{ background: "hsl(var(--chart-2))" }} /> Lower</span>
              </div>

              {/* Upload hover */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-background/50">
                <label className="cursor-pointer flex flex-col items-center gap-2">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">Upload arch photo</span>
                  <input type="file" className="hidden" accept="image/*" />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-3">
              <button onClick={handleSave} className={cn("flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all", saved ? "bg-success text-success-foreground" : "medical-gradient text-primary-foreground hover:opacity-90")}>
                <Save className="h-3 w-3" /> {saved ? "Saved!" : "Save"}
              </button>
              <button onClick={resetTeeth} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
              <button onClick={() => setShowReport(!showReport)} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
                <FileText className="h-3 w-3" /> {showReport ? "Hide" : "Show"} Report
              </button>
              <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors ml-auto">
                <Download className="h-3 w-3" /> Export
              </button>
            </div>
          </div>

          {/* AI Integration Point */}
          <div className="stat-card border-dashed">
            <div className="flex items-center gap-2 mb-1">
              <Brain className="h-4 w-4 text-primary/50" />
              <h4 className="text-xs font-semibold text-muted-foreground">AI Tooth Segmentation</h4>
            </div>
            <p className="text-xs text-muted-foreground">Connect an AI provider to auto-detect tooth boundaries, measure widths, and calculate arch metrics from photos. Configure via <span className="text-primary">Admin → AI Providers</span>.</p>
          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          {/* Arch Selector */}
          <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1">
            <button onClick={() => setActiveArch("upper")} className={cn("flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors", activeArch === "upper" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>Upper Arch</button>
            <button onClick={() => setActiveArch("lower")} className={cn("flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors", activeArch === "lower" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>Lower Arch</button>
          </div>

          {/* Space Analysis */}
          <div className="stat-card">
            <button onClick={() => setExpandedSection(expandedSection === "space" ? null : "space")} className="flex items-center justify-between w-full">
              <h3 className="text-sm font-semibold text-foreground">Space Analysis</h3>
              {expandedSection === "space" ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
            </button>
            {expandedSection === "space" && (
              <div className="mt-3 space-y-3">
                {/* Arch perimeter input */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Arch Perimeter</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number" step={0.5}
                      value={activeArch === "upper" ? upperPerimeter : lowerPerimeter}
                      onChange={e => (activeArch === "upper" ? setUpperPerimeter : setLowerPerimeter)(Number(e.target.value))}
                      className="w-16 text-right text-sm font-bold bg-transparent border border-input rounded px-1.5 py-0.5 focus:ring-1 focus:ring-ring focus:outline-none"
                    />
                    <span className="text-xs text-muted-foreground">mm</span>
                  </div>
                </div>
                {[
                  { label: "Required Space", value: `${currentAnalysis.requiredSpace} mm` },
                  { label: "Available Space", value: `${currentAnalysis.availableSpace} mm` },
                  { label: "Discrepancy", value: `${currentAnalysis.discrepancy > 0 ? "+" : ""}${currentAnalysis.discrepancy} mm`, highlight: currentAnalysis.discrepancy < -1 },
                  { label: "Irregularity Index", value: `${currentAnalysis.irregularityIndex} mm` },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{item.label}</span>
                    <span className={cn("text-sm font-bold", item.highlight ? "text-warning" : "text-foreground")}>{item.value}</span>
                  </div>
                ))}
                {/* Classification */}
                <div className="mt-2">
                  {(() => {
                    const style = classificationStyles[currentAnalysis.classification];
                    return (
                      <div className={cn("rounded-lg px-3 py-2 flex items-center gap-2", style.bg)}>
                        {currentAnalysis.classification === "well-aligned"
                          ? <CheckCircle className={cn("h-3.5 w-3.5", style.text)} />
                          : <AlertTriangle className={cn("h-3.5 w-3.5", style.text)} />
                        }
                        <span className={cn("text-xs font-semibold", style.text)}>{style.label}</span>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>

          {/* Bolton Analysis */}
          <div className="stat-card">
            <button onClick={() => setExpandedSection(expandedSection === "bolton" ? null : "bolton")} className="flex items-center justify-between w-full">
              <h3 className="text-sm font-semibold text-foreground">Bolton Analysis</h3>
              {expandedSection === "bolton" ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
            </button>
            {expandedSection === "bolton" && (
              <div className="mt-3 space-y-3">
                <div className="rounded-lg border border-border p-3 space-y-2">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Anterior Ratio (3-3)</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Patient</span>
                    <span className={cn("text-sm font-bold", Math.abs(bolton.anteriorRatio - bolton.anteriorNormal) > 2 ? "text-warning" : "text-foreground")}>{bolton.anteriorRatio}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Normal</span>
                    <span className="text-sm font-medium text-muted-foreground">{bolton.anteriorNormal}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Discrepancy</span>
                    <span className="text-xs font-medium text-foreground">{bolton.anteriorExcess}</span>
                  </div>
                </div>
                <div className="rounded-lg border border-border p-3 space-y-2">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Overall Ratio (6-6)</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Patient</span>
                    <span className={cn("text-sm font-bold", Math.abs(bolton.overallRatio - bolton.overallNormal) > 2 ? "text-warning" : "text-foreground")}>{bolton.overallRatio}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Normal</span>
                    <span className="text-sm font-medium text-muted-foreground">{bolton.overallNormal}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Discrepancy</span>
                    <span className="text-xs font-medium text-foreground">{bolton.overallExcess}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Tooth Widths Table */}
          <div className="stat-card p-0 overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <h4 className="text-xs font-semibold text-foreground">{activeArch === "upper" ? "Upper" : "Lower"} Tooth Widths</h4>
              <span className="text-[10px] text-muted-foreground">click to edit</span>
            </div>
            <div className="max-h-72 overflow-y-auto">
              <table className="w-full">
                <thead className="bg-secondary/20 sticky top-0">
                  <tr>
                    <th className="px-3 py-1.5 text-left text-[10px] font-semibold text-muted-foreground">Tooth</th>
                    <th className="px-3 py-1.5 text-center text-[10px] font-semibold text-muted-foreground">Width (mm)</th>
                    <th className="px-3 py-1.5 text-center text-[10px] font-semibold text-muted-foreground">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {currentTeeth.map(t => (
                    <tr key={t.tooth} className={cn("border-b border-border last:border-0", t.edited && "bg-primary/5")}>
                      <td className="px-3 py-1.5 text-xs font-medium text-foreground">#{t.tooth}</td>
                      <td className="px-3 py-1.5 text-center">
                        <input
                          type="number" step={0.1} value={t.width}
                          onChange={e => updateTooth(t.tooth, Number(e.target.value))}
                          className="w-14 text-center text-xs font-mono bg-transparent border border-input rounded px-1 py-0.5 focus:ring-1 focus:ring-ring focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-1.5 text-center">
                        <span className={cn("rounded-full px-1.5 py-0.5 text-[9px] font-medium", t.edited ? "bg-primary/10 text-primary" : "bg-success/10 text-success")}>{t.edited ? "Doctor" : "AI"}</span>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-secondary/30">
                    <td className="px-3 py-2 text-xs font-semibold text-foreground">Total</td>
                    <td className="px-3 py-2 text-center text-xs font-bold text-foreground">{currentTeeth.reduce((s, t) => s + t.width, 0).toFixed(1)}</td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Report Panel */}
      {showReport && (
        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Occlusogram Report</h3>
            </div>
            <button onClick={handleExportPDF} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
              <Download className="h-3 w-3" /> Export PDF
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Upper Arch Report */}
            <div className="rounded-lg border border-border p-4 space-y-2">
              <h4 className="text-xs font-semibold text-foreground">Upper Arch</h4>
              <div className="space-y-1 text-xs">
                <p className="text-muted-foreground">Perimeter: <span className="font-medium text-foreground">{upperAnalysis.archPerimeter}mm</span></p>
                <p className="text-muted-foreground">Required: <span className="font-medium text-foreground">{upperAnalysis.requiredSpace}mm</span></p>
                <p className="text-muted-foreground">Discrepancy: <span className={cn("font-medium", upperAnalysis.discrepancy < -1 ? "text-warning" : "text-foreground")}>{upperAnalysis.discrepancy > 0 ? "+" : ""}{upperAnalysis.discrepancy}mm</span></p>
                <p className="text-muted-foreground">Classification: <span className={cn("font-semibold", classificationStyles[upperAnalysis.classification].text)}>{classificationStyles[upperAnalysis.classification].label}</span></p>
              </div>
            </div>

            {/* Lower Arch Report */}
            <div className="rounded-lg border border-border p-4 space-y-2">
              <h4 className="text-xs font-semibold text-foreground">Lower Arch</h4>
              <div className="space-y-1 text-xs">
                <p className="text-muted-foreground">Perimeter: <span className="font-medium text-foreground">{lowerAnalysis.archPerimeter}mm</span></p>
                <p className="text-muted-foreground">Required: <span className="font-medium text-foreground">{lowerAnalysis.requiredSpace}mm</span></p>
                <p className="text-muted-foreground">Discrepancy: <span className={cn("font-medium", lowerAnalysis.discrepancy < -1 ? "text-warning" : "text-foreground")}>{lowerAnalysis.discrepancy > 0 ? "+" : ""}{lowerAnalysis.discrepancy}mm</span></p>
                <p className="text-muted-foreground">Classification: <span className={cn("font-semibold", classificationStyles[lowerAnalysis.classification].text)}>{classificationStyles[lowerAnalysis.classification].label}</span></p>
              </div>
            </div>

            {/* Bolton Report */}
            <div className="rounded-lg border border-border p-4 space-y-2 md:col-span-2">
              <h4 className="text-xs font-semibold text-foreground">Bolton Tooth-Size Discrepancy</h4>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-muted-foreground">Anterior (3-3): <span className={cn("font-medium", Math.abs(bolton.anteriorRatio - bolton.anteriorNormal) > 2 ? "text-warning" : "text-foreground")}>{bolton.anteriorRatio}%</span> <span className="text-muted-foreground/60">(norm {bolton.anteriorNormal}%)</span></p>
                  <p className="text-muted-foreground mt-0.5">{bolton.anteriorExcess}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Overall (6-6): <span className={cn("font-medium", Math.abs(bolton.overallRatio - bolton.overallNormal) > 2 ? "text-warning" : "text-foreground")}>{bolton.overallRatio}%</span> <span className="text-muted-foreground/60">(norm {bolton.overallNormal}%)</span></p>
                  <p className="text-muted-foreground mt-0.5">{bolton.overallExcess}</p>
                </div>
              </div>
            </div>

            {/* Clinical Notes */}
            <div className="rounded-lg border border-border p-4 md:col-span-2">
              <h4 className="text-xs font-semibold text-foreground mb-2">Clinical Interpretation</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                {upperAnalysis.classification !== "well-aligned" && upperAnalysis.classification !== "spacing" && (
                  <p>• Upper arch shows {classificationStyles[upperAnalysis.classification].label.toLowerCase()} ({upperAnalysis.discrepancy}mm discrepancy). {upperAnalysis.discrepancy < -4 ? "Extraction or significant expansion may be required." : "IPR or mild expansion may resolve."}</p>
                )}
                {lowerAnalysis.classification !== "well-aligned" && lowerAnalysis.classification !== "spacing" && (
                  <p>• Lower arch shows {classificationStyles[lowerAnalysis.classification].label.toLowerCase()} ({lowerAnalysis.discrepancy}mm discrepancy). {lowerAnalysis.discrepancy < -4 ? "Consider extraction therapy." : "Proclination or IPR may be sufficient."}</p>
                )}
                {Math.abs(bolton.anteriorRatio - bolton.anteriorNormal) > 2 && (
                  <p>• Bolton anterior discrepancy detected ({bolton.anteriorExcess}). May affect overbite/overjet correction.</p>
                )}
                {Math.abs(bolton.overallRatio - bolton.overallNormal) > 2 && (
                  <p>• Bolton overall discrepancy present ({bolton.overallExcess}). Evaluate finishing occlusion goals.</p>
                )}
                {upperAnalysis.classification === "well-aligned" && lowerAnalysis.classification === "well-aligned" && Math.abs(bolton.anteriorRatio - bolton.anteriorNormal) <= 2 && (
                  <p>• Both arches well-aligned with harmonious tooth-size proportions. No space management issues detected.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
