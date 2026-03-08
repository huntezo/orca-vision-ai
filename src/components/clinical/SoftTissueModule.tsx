import { useState, useMemo, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Upload, Sun, Contrast, Save, RotateCcw, Download, Ruler, Crosshair, Brain, FileText, ChevronDown, ChevronUp, CheckCircle, AlertTriangle, XCircle, Edit2, Check, X } from "lucide-react";
import { generateFacialPDF, type FacialReportData } from "@/lib/pdf-reports";
import { useSaveFacialMeasurements, useSaveReport } from "@/hooks/use-case-persistence";
import { FacialLandmarkViewer } from "./FacialLandmarkViewer";

// ─── Types ───

interface FacialMeasurement {
  id: string;
  name: string;
  value: number;
  unit: string;
  normalMin: number;
  normalMax: number;
  normalDisplay: string;
  category: "proportions" | "profile" | "lip" | "nose";
  clinicalMeaning: string;
  edited: boolean;
}

interface FacialDiagnosis {
  id: string;
  finding: string;
  severity: "normal" | "mild" | "moderate" | "severe";
  details: string;
  category: string;
}

// ─── Engine ───

function getStatus(value: number, min: number, max: number): "normal" | "mild" | "moderate" | "severe" {
  if (value >= min && value <= max) return "normal";
  const range = max - min;
  const dev = value < min ? min - value : value - max;
  if (dev <= range * 0.5) return "mild";
  if (dev <= range) return "moderate";
  return "severe";
}

function generateFacialDiagnosis(measurements: FacialMeasurement[]): FacialDiagnosis[] {
  const findings: FacialDiagnosis[] = [];
  const getM = (id: string) => measurements.find(m => m.id === id);

  // Facial proportions
  const ulRatio = getM("ul_face_ratio");
  if (ulRatio && getStatus(ulRatio.value, ulRatio.normalMin, ulRatio.normalMax) !== "normal") {
    findings.push({ id: "face-ratio", finding: ulRatio.value > 1.05 ? "Lower face excess (long face)" : "Upper face excess (short face)", severity: getStatus(ulRatio.value, ulRatio.normalMin, ulRatio.normalMax), details: `Upper-lower face ratio = 1:${ulRatio.value.toFixed(2)} (normal: ${ulRatio.normalDisplay})`, category: "proportions" });
  }

  const convexity = getM("facial_convexity");
  if (convexity) {
    const st = getStatus(convexity.value, convexity.normalMin, convexity.normalMax);
    if (st !== "normal") {
      findings.push({ id: "convexity", finding: convexity.value > convexity.normalMax ? "Convex facial profile" : "Concave facial profile", severity: st, details: `Facial convexity = ${convexity.value}° (normal: ${convexity.normalDisplay}). ${convexity.value < 165 ? "Suggests skeletal Class II tendency" : "Suggests skeletal Class III tendency"}`, category: "profile" });
    }
  }

  const ulE = getM("ul_eplane");
  if (ulE && getStatus(ulE.value, ulE.normalMin, ulE.normalMax) !== "normal") {
    findings.push({ id: "ul-eplane", finding: ulE.value > ulE.normalMax ? "Upper lip protrusion" : "Upper lip retrusion", severity: getStatus(ulE.value, ulE.normalMin, ulE.normalMax), details: `Upper lip to E-plane = ${ulE.value}mm (normal: ${ulE.normalDisplay})`, category: "lip" });
  }

  const llE = getM("ll_eplane");
  if (llE && getStatus(llE.value, llE.normalMin, llE.normalMax) !== "normal") {
    findings.push({ id: "ll-eplane", finding: llE.value > llE.normalMax ? "Lower lip protrusion" : "Lower lip retrusion", severity: getStatus(llE.value, llE.normalMin, llE.normalMax), details: `Lower lip to E-plane = ${llE.value}mm (normal: ${llE.normalDisplay})`, category: "lip" });
  }

  const nla = getM("nasolabial");
  if (nla && getStatus(nla.value, nla.normalMin, nla.normalMax) !== "normal") {
    findings.push({ id: "nla", finding: nla.value > nla.normalMax ? "Obtuse nasolabial angle" : "Acute nasolabial angle", severity: getStatus(nla.value, nla.normalMin, nla.normalMax), details: `Nasolabial angle = ${nla.value}° (normal: ${nla.normalDisplay}). ${nla.value < 90 ? "May indicate upper incisor proclination or lip tension" : "May indicate retroclination or reduced lip support"}`, category: "nose" });
  }

  const chin = getM("chin_pos");
  if (chin && getStatus(chin.value, chin.normalMin, chin.normalMax) !== "normal") {
    findings.push({ id: "chin", finding: chin.value > chin.normalMax ? "Chin prominence" : "Chin deficiency", severity: getStatus(chin.value, chin.normalMin, chin.normalMax), details: `Chin position = ${chin.value}mm (normal: ${chin.normalDisplay})`, category: "profile" });
  }

  const nose = getM("nose_prominence");
  if (nose && getStatus(nose.value, nose.normalMin, nose.normalMax) !== "normal") {
    findings.push({ id: "nose", finding: nose.value > nose.normalMax ? "Prominent nasal projection" : "Reduced nasal projection", severity: getStatus(nose.value, nose.normalMin, nose.normalMax), details: `Nose prominence = ${nose.value}mm (normal: ${nose.normalDisplay})`, category: "nose" });
  }

  // Lip harmony
  if (ulE && llE) {
    const bothProtruded = ulE.value > -2 && llE.value > 0;
    const bothRetruded = ulE.value < -6 && llE.value < -4;
    if (bothProtruded) {
      findings.push({ id: "bimax-lip", finding: "Bimaxillary lip protrusion", severity: "moderate", details: "Both lips protrusive to E-plane. Consider extraction therapy to reduce lip prominence", category: "lip" });
    } else if (bothRetruded) {
      findings.push({ id: "flat-lip", finding: "Flat lip profile", severity: "mild", details: "Both lips retrusive to E-plane. Avoid extraction — lip support should be maintained", category: "lip" });
    }
  }

  if (findings.length === 0) {
    findings.push({ id: "normal", finding: "Balanced facial profile", severity: "normal", details: "All soft tissue measurements within normal limits. Facial esthetics appear harmonious", category: "profile" });
  }

  return findings;
}

const severityIcons = {
  normal: CheckCircle,
  mild: AlertTriangle,
  moderate: AlertTriangle,
  severe: XCircle,
};

const severityStyles = {
  normal: "text-success bg-success/10 border-success/20",
  mild: "text-warning bg-warning/10 border-warning/20",
  moderate: "text-warning bg-warning/10 border-warning/20",
  severe: "text-destructive bg-destructive/10 border-destructive/20",
};

// ─── Initial Data ───

const initialMeasurements: FacialMeasurement[] = [
  { id: "facial_convexity", name: "Facial Convexity", value: 168, unit: "°", normalMin: 165, normalMax: 175, normalDisplay: "165-175°", category: "profile", clinicalMeaning: "Angle between forehead, subnasale, and soft tissue pogonion", edited: false },
  { id: "nasolabial", name: "Nasolabial Angle", value: 98, unit: "°", normalMin: 94, normalMax: 110, normalDisplay: "94-110°", category: "nose", clinicalMeaning: "Angle at subnasale between columella and upper lip", edited: false },
  { id: "ul_eplane", name: "Upper Lip to E-plane", value: -3.5, unit: "mm", normalMin: -6, normalMax: -2, normalDisplay: "-6 to -2mm", category: "lip", clinicalMeaning: "Distance of upper lip vermilion to Ricketts' E-plane", edited: false },
  { id: "ll_eplane", name: "Lower Lip to E-plane", value: -1.2, unit: "mm", normalMin: -4, normalMax: 0, normalDisplay: "-4 to 0mm", category: "lip", clinicalMeaning: "Distance of lower lip vermilion to Ricketts' E-plane", edited: false },
  { id: "nose_prominence", name: "Nose Prominence", value: 18, unit: "mm", normalMin: 14, normalMax: 24, normalDisplay: "14-24mm", category: "nose", clinicalMeaning: "Nasal tip projection from subnasale perpendicular", edited: false },
  { id: "chin_pos", name: "Chin Position", value: -4, unit: "mm", normalMin: -6, normalMax: 0, normalDisplay: "-6 to 0mm", category: "profile", clinicalMeaning: "Soft tissue pogonion to S-line or vertical reference", edited: false },
  { id: "upper_lip_length", name: "Upper Lip Length", value: 22, unit: "mm", normalMin: 19, normalMax: 25, normalDisplay: "19-25mm", category: "lip", clinicalMeaning: "Subnasale to stomion superius distance", edited: false },
  { id: "lower_face_height", name: "Lower Face Height", value: 68, unit: "mm", normalMin: 60, normalMax: 72, normalDisplay: "60-72mm", category: "proportions", clinicalMeaning: "Subnasale to soft tissue menton distance", edited: false },
  { id: "ul_face_ratio", name: "Upper-Lower Face Ratio", value: 2.05, unit: "", normalMin: 1.9, normalMax: 2.1, normalDisplay: "1:1.9-2.1", category: "proportions", clinicalMeaning: "Ratio of lower to upper anterior face height", edited: false },
  { id: "interlabial_gap", name: "Interlabial Gap", value: 2, unit: "mm", normalMin: 0, normalMax: 4, normalDisplay: "0-4mm", category: "lip", clinicalMeaning: "Distance between relaxed upper and lower lips at rest", edited: false },
  { id: "mentolabial_angle", name: "Mentolabial Angle", value: 124, unit: "°", normalMin: 110, normalMax: 130, normalDisplay: "110-130°", category: "profile", clinicalMeaning: "Angle at labiomental sulcus between lower lip and chin", edited: false },
  { id: "throat_length", name: "Throat Length", value: 52, unit: "mm", normalMin: 40, normalMax: 60, normalDisplay: "40-60mm", category: "proportions", clinicalMeaning: "Menton to cervical point distance — relates to mandibular position", edited: false },
];

// ─── Component ───

export function SoftTissueModule() {
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [showMeasurementLines, setShowMeasurementLines] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [measurements, setMeasurements] = useState(initialMeasurements);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState(0);
  const [showReport, setShowReport] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [saved, setSaved] = useState(false);

  const diagnosis = useMemo(() => generateFacialDiagnosis(measurements), [measurements]);
  const problemCount = diagnosis.filter(d => d.severity !== "normal").length;

  const saveFacialMeasurements = useSaveFacialMeasurements();
  const saveReport = useSaveReport();

  const handleExportPDF = useCallback(() => {
    const reportData: FacialReportData = {
      patient: { name: "Sarah Johnson", id: "P-1001", age: "28y", gender: "Female", doctor: "Dr. Ahmad Hassan", caseId: "CASE-1001" },
      measurements: measurements.map(m => ({
        name: m.name, value: m.value, unit: m.unit, normalDisplay: m.normalDisplay,
        category: m.category, status: getStatus(m.value, m.normalMin, m.normalMax), edited: m.edited,
      })),
      diagnosis: diagnosis.map(d => ({ finding: d.finding, severity: d.severity, details: d.details })),
    };
    generateFacialPDF(reportData);
    saveReport("CASE-1001", "facial", "Facial Analysis Report", { measurementCount: measurements.length, diagnosisCount: diagnosis.length });
  }, [measurements, diagnosis, saveReport]);

  const filteredMeasurements = useMemo(() => {
    if (filterCategory === "all") return measurements;
    return measurements.filter(m => m.category === filterCategory);
  }, [measurements, filterCategory]);

  const updateMeasurement = useCallback((id: string, value: number) => {
    setMeasurements(prev => prev.map(m => m.id === id ? { ...m, value, edited: true } : m));
  }, []);

  const startEdit = (m: FacialMeasurement) => { setEditingId(m.id); setEditValue(m.value); };
  const saveEdit = (id: string) => { updateMeasurement(id, editValue); setEditingId(null); };

  const resetAll = () => { setMeasurements(initialMeasurements); };

  const handleLandmarkMeasurementsUpdate = useCallback((updates: { id: string; value: number }[]) => {
    setMeasurements(prev => prev.map(m => {
      const upd = updates.find(u => u.id === m.id);
      return upd ? { ...m, value: upd.value, edited: true } : m;
    }));
  }, []);

  const handleSave = async () => {
    await saveFacialMeasurements("CASE-1001", measurements.map(m => ({
      name: m.name, value: m.value, unit: m.unit, category: m.category, edited: m.edited,
    })));
    setSaved(true); setTimeout(() => setSaved(false), 2000);
  };

  const editedCount = measurements.filter(m => m.edited).length;

  const categoryLabels: Record<string, string> = {
    proportions: "Facial Proportions",
    profile: "Profile Analysis",
    lip: "Lip Analysis",
    nose: "Nasal Analysis",
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Photo Viewer */}
        <div className="lg:col-span-2 space-y-4">
          <div className="stat-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground">Facial Analysis</h3>
                {editedCount > 0 && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">{editedCount} edited</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Sun className="h-3 w-3 text-muted-foreground" />
                <input type="range" min={0} max={200} value={brightness} onChange={e => setBrightness(Number(e.target.value))} className="w-16 h-0.5 accent-primary" />
                <Contrast className="h-3 w-3 text-muted-foreground ml-2" />
                <input type="range" min={0} max={200} value={contrast} onChange={e => setContrast(Number(e.target.value))} className="w-16 h-0.5 accent-primary" />
                <span className="mx-1 h-4 w-px bg-border" />
                <button onClick={() => setShowLandmarks(!showLandmarks)} className={cn("rounded p-1.5 transition-colors", showLandmarks ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary")} title="Landmarks">
                  <Crosshair className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => setShowMeasurementLines(!showMeasurementLines)} className={cn("rounded p-1.5 transition-colors", showMeasurementLines ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary")} title="Measurement lines">
                  <Ruler className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden" style={{ height: 500 }}>
              {!imageLoaded ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <label className="cursor-pointer flex flex-col items-center gap-3">
                    <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-border flex items-center justify-center hover:border-primary transition-colors">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">Upload lateral facial photo</p>
                    <p className="text-xs text-muted-foreground">JPG, PNG • Max 20MB</p>
                    <input type="file" className="hidden" accept="image/*" onChange={() => setImageLoaded(true)} />
                  </label>
                </div>
              ) : (
                <div className="absolute inset-0" style={{ filter: `brightness(${brightness}%) contrast(${contrast}%)` }}>
                  {/* Profile silhouette */}
                  <svg viewBox="0 0 300 500" className="h-full mx-auto opacity-20">
                    <ellipse cx="150" cy="120" rx="60" ry="75" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" />
                    <path d="M 160 190 Q 170 220 165 250 Q 155 270 150 280" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" />
                    <path d="M 110 100 Q 100 140 105 180 Q 115 200 120 210" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" />
                  </svg>

                  {showLandmarks && (
                    <div className="absolute inset-0">
                      {[
                        { name: "Trichion", x: 48, y: 8 },
                        { name: "Glabella", x: 50, y: 13 },
                        { name: "Soft Nasion", x: 52, y: 19 },
                        { name: "Pronasale", x: 58, y: 29 },
                        { name: "Subnasale", x: 54, y: 32 },
                        { name: "Labrale Sup.", x: 55, y: 35 },
                        { name: "Stomion", x: 53, y: 38 },
                        { name: "Labrale Inf.", x: 53, y: 40 },
                        { name: "Mentolabial", x: 50, y: 43 },
                        { name: "Pogonion'", x: 50, y: 47 },
                        { name: "Menton'", x: 49, y: 51 },
                      ].map(lm => (
                        <div key={lm.name} className="absolute" style={{ left: `${lm.x}%`, top: `${lm.y}%` }}>
                          <div className="h-2 w-2 rounded-full bg-primary ring-2 ring-primary/30" />
                          <span className="absolute left-3 -top-0.5 text-[8px] font-medium text-primary whitespace-nowrap">{lm.name}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {showMeasurementLines && (
                    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                      {/* E-plane */}
                      <line x1="58" y1="29" x2="50" y2="47" stroke="hsl(var(--warning))" strokeWidth="0.3" strokeDasharray="1 0.5" opacity="0.5" />
                      {/* Facial height thirds */}
                      <line x1="35" y1="8" x2="42" y2="8" stroke="hsl(var(--muted-foreground))" strokeWidth="0.2" strokeDasharray="0.5 0.5" opacity="0.4" />
                      <line x1="35" y1="19" x2="42" y2="19" stroke="hsl(var(--muted-foreground))" strokeWidth="0.2" strokeDasharray="0.5 0.5" opacity="0.4" />
                      <line x1="35" y1="32" x2="42" y2="32" stroke="hsl(var(--muted-foreground))" strokeWidth="0.2" strokeDasharray="0.5 0.5" opacity="0.4" />
                      <line x1="35" y1="51" x2="42" y2="51" stroke="hsl(var(--muted-foreground))" strokeWidth="0.2" strokeDasharray="0.5 0.5" opacity="0.4" />
                    </svg>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 mt-3">
              <button onClick={handleSave} className={cn("flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all", saved ? "bg-success text-success-foreground" : "medical-gradient text-primary-foreground hover:opacity-90")}>
                <Save className="h-3 w-3" /> {saved ? "Saved!" : "Save"}
              </button>
              <button onClick={resetAll} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
              <button onClick={() => setShowReport(!showReport)} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
                <FileText className="h-3 w-3" /> {showReport ? "Hide" : "Show"} Report
              </button>
              <button onClick={handleExportPDF} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors ml-auto">
                <Download className="h-3 w-3" /> Export Report
              </button>
            </div>
          </div>

          {/* AI Integration */}
          <div className="stat-card border-dashed">
            <div className="flex items-center gap-2 mb-1">
              <Brain className="h-4 w-4 text-primary/50" />
              <h4 className="text-xs font-semibold text-muted-foreground">AI Facial Landmark Detection</h4>
            </div>
            <p className="text-xs text-muted-foreground">Connect an AI provider to auto-detect facial landmarks and compute soft tissue measurements from photos. Configure via <span className="text-primary">Admin → AI Providers</span>.</p>
          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          {/* Diagnosis Summary */}
          <div className="stat-card">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-semibold text-foreground">Facial Diagnosis</h3>
              {problemCount > 0 && (
                <span className="rounded-full bg-warning/10 px-2 py-0.5 text-[10px] font-medium text-warning">{problemCount} findings</span>
              )}
            </div>
            <div className="space-y-2">
              {diagnosis.map(d => {
                const Icon = severityIcons[d.severity];
                const style = severityStyles[d.severity];
                return (
                  <div key={d.id} className={cn("rounded-lg border px-3 py-2", style)}>
                    <div className="flex items-start gap-2">
                      <Icon className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium">{d.finding}</p>
                        <p className="text-[10px] opacity-70 mt-0.5">{d.details}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-0.5">
            {["all", "proportions", "profile", "lip", "nose"].map(cat => (
              <button key={cat} onClick={() => setFilterCategory(cat)} className={cn("flex-1 rounded-md px-2 py-1 text-[10px] font-medium transition-colors capitalize", filterCategory === cat ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                {cat === "all" ? "All" : cat}
              </button>
            ))}
          </div>

          {/* Measurements */}
          <div className="stat-card p-0 overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <h4 className="text-xs font-semibold text-foreground">Soft Tissue Measurements</h4>
            </div>
            <div className="max-h-[420px] overflow-y-auto divide-y divide-border">
              {filteredMeasurements.map(m => {
                const status = getStatus(m.value, m.normalMin, m.normalMax);
                const isEditing = editingId === m.id;

                return (
                  <div key={m.id} className={cn("px-4 py-3 transition-colors", m.edited && "bg-primary/5")}>
                    {isEditing ? (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-foreground">{m.name}</p>
                        <div className="flex items-center gap-2">
                          <input type="number" step={0.1} value={editValue} onChange={e => setEditValue(Number(e.target.value))}
                            className="w-20 text-sm font-mono bg-transparent border border-input rounded px-2 py-1 focus:ring-1 focus:ring-ring focus:outline-none" autoFocus />
                          <span className="text-xs text-muted-foreground">{m.unit}</span>
                          <button onClick={() => saveEdit(m.id)} className="rounded bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground"><Check className="h-3 w-3" /></button>
                          <button onClick={() => setEditingId(null)} className="rounded border border-border px-2 py-0.5 text-[10px] font-medium text-foreground"><X className="h-3 w-3" /></button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-medium text-foreground">{m.name}</p>
                            {m.edited && <span className="rounded-full bg-primary/10 px-1 py-0 text-[8px] font-medium text-primary">edited</span>}
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-0.5">Normal: {m.normalDisplay}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <p className="text-sm font-bold text-foreground">{m.value}{m.unit}</p>
                            <span className={cn("text-[10px] font-medium capitalize", status === "normal" ? "text-success" : status === "severe" ? "text-destructive" : "text-warning")}>{status}</span>
                          </div>
                          <button onClick={() => startEdit(m)} className="rounded p-1 text-muted-foreground hover:bg-secondary transition-colors">
                            <Edit2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Placeholders */}
          <div className="stat-card border-dashed">
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Treatment Simulation</h3>
            <p className="text-xs text-muted-foreground">Coming soon — AI-powered soft tissue prediction and VTO (Visual Treatment Objective) rendering.</p>
          </div>

          <div className="stat-card border-dashed">
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Before / After Compare</h3>
            <p className="text-xs text-muted-foreground">Upload pre and post-treatment facial photos to compare soft tissue changes over time.</p>
          </div>
        </div>
      </div>

      {/* Report Panel */}
      {showReport && (
        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Facial Analysis Report</h3>
            </div>
            <button onClick={handleExportPDF} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
              <Download className="h-3 w-3" /> Export PDF
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Measurements by Category */}
            {(["proportions", "profile", "lip", "nose"] as const).map(cat => {
              const catMeasurements = measurements.filter(m => m.category === cat);
              return (
                <div key={cat} className="rounded-lg border border-border p-4">
                  <h4 className="text-xs font-semibold text-foreground mb-2">{categoryLabels[cat]}</h4>
                  <div className="space-y-1.5">
                    {catMeasurements.map(m => {
                      const status = getStatus(m.value, m.normalMin, m.normalMax);
                      return (
                        <div key={m.id} className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">{m.name}</span>
                          <span className={cn("font-medium", status !== "normal" ? "text-warning" : "text-foreground")}>{m.value}{m.unit}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Diagnosis Summary */}
            <div className="rounded-lg border border-border p-4 md:col-span-2">
              <h4 className="text-xs font-semibold text-foreground mb-2">Diagnostic Findings</h4>
              <div className="space-y-1.5">
                {diagnosis.map(d => (
                  <div key={d.id} className="flex items-start gap-2 text-xs">
                    <span className={cn("shrink-0 mt-0.5 h-1.5 w-1.5 rounded-full", d.severity === "normal" ? "bg-success" : d.severity === "severe" ? "bg-destructive" : "bg-warning")} />
                    <div>
                      <span className="font-medium text-foreground">{d.finding}</span>
                      <span className="text-muted-foreground"> — {d.details}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Clinical Notes */}
            <div className="rounded-lg border border-border p-4 md:col-span-2">
              <h4 className="text-xs font-semibold text-foreground mb-2">Clinical Interpretation</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                {diagnosis.filter(d => d.severity !== "normal").length === 0 ? (
                  <p>• All soft tissue parameters within normal limits. Facial profile appears balanced and harmonious. No soft tissue contraindications for treatment.</p>
                ) : (
                  <>
                    {diagnosis.filter(d => d.severity !== "normal").map(d => (
                      <p key={d.id}>• {d.finding}: {d.details}</p>
                    ))}
                    <p className="mt-2 font-medium text-foreground">Soft tissue findings should be correlated with cephalometric skeletal and dental analysis for comprehensive treatment planning.</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
