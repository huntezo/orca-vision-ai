import { useState, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CaseWorkspaceTabs, type ClinicalTab } from "@/components/clinical/CaseWorkspaceTabs";
import { PatientSummaryCard } from "@/components/clinical/PatientSummaryCard";
import { CaseTimeline } from "@/components/clinical/CaseTimeline";
import { CephResultsTable } from "@/components/clinical/CephResultsTable";
import { CephCharts } from "@/components/clinical/CephCharts";
import { DiagnosisPanel } from "@/components/clinical/DiagnosisPanel";
import { TreatmentPlanEditor } from "@/components/clinical/TreatmentPlanEditor";
import { OcclusogramModule } from "@/components/clinical/OcclusogramModule";
import { MoyersAnalysisModule } from "@/components/clinical/MoyersAnalysisModule";
import { SoftTissueModule } from "@/components/clinical/SoftTissueModule";
import { SuperimpositionModule } from "@/components/clinical/SuperimpositionModule";
import { TimelapseModule } from "@/components/clinical/TimelapseModule";
import { TracingOverlayControls } from "@/components/clinical/TracingOverlayControls";
import { LandmarkTablePanel } from "@/components/clinical/LandmarkTablePanel";
import { AdvancedSuperimpositionModule } from "@/components/clinical/AdvancedSuperimpositionModule";
import { MovementTableModule } from "@/components/clinical/MovementTableModule";
import { ProfileComparisonModule } from "@/components/clinical/ProfileComparisonModule";
import { CaseGalleryModule } from "@/components/clinical/CaseGalleryModule";
import { AnalysisComparisonModule } from "@/components/clinical/AnalysisComparisonModule";
import { ImageCropTool } from "@/components/clinical/ImageCropTool";
import { getCaseById, SAMPLE_CASES } from "@/lib/case-data";
import { generateDiagnosis, generateTreatmentSuggestions } from "@/lib/ceph-engine";
import { computeAllMeasurements, generateSampleLandmarks, type LandmarkSet, type LandmarkId, type Point2D, MEASUREMENT_RULES } from "@/lib/ceph-math";
import { ArrowLeft, Crosshair, Upload, Brain, Eye, EyeOff, Ruler, RefreshCw, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
import { toast } from "sonner";

export default function CaseWorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ClinicalTab>("case");

  const caseData = getCaseById(id || "");

  // ─── Landmark-driven computation with recalculation ───
  const [landmarks, setLandmarks] = useState<LandmarkSet>(() => generateSampleLandmarks());
  const [editedLandmarks, setEditedLandmarks] = useState<Set<LandmarkId>>(new Set());

  const computationResult = useMemo(() => computeAllMeasurements(landmarks), [landmarks]);
  const measurements = computationResult.measurements;
  const findings = useMemo(() => generateDiagnosis(measurements), [measurements]);
  const suggestions = useMemo(() => generateTreatmentSuggestions(findings), [findings]);

  /** Called when doctor moves a landmark — triggers full recalculation */
  const handleLandmarkEdit = useCallback((landmarkId: LandmarkId, newPos: Point2D) => {
    setLandmarks(prev => ({ ...prev, [landmarkId]: newPos }));
    setEditedLandmarks(prev => new Set(prev).add(landmarkId));
  }, []);

  /** Reset a landmark to its AI-original position */
  const handleLandmarkReset = useCallback((landmarkId: LandmarkId) => {
    const original = generateSampleLandmarks();
    if (original[landmarkId]) {
      setLandmarks(prev => ({ ...prev, [landmarkId]: original[landmarkId]! }));
      setEditedLandmarks(prev => { const s = new Set(prev); s.delete(landmarkId); return s; });
    }
  }, []);

  /** Reset all landmarks to AI originals */
  const handleResetAll = useCallback(() => {
    setLandmarks(generateSampleLandmarks());
    setEditedLandmarks(new Set());
  }, []);

  // Analysis mode switching
  const [analysisMode, setAnalysisMode] = useState<"table" | "chart" | "profilogram" | "landmarks">("table");

  // Digitization & PA image state
  const [digitizationImg, setDigitizationImg] = useState<string | null>(null);
  const [paImg, setPaImg] = useState<string | null>(null);
  const [showLandmarksOverlay, setShowLandmarksOverlay] = useState(true);
  const [showRulerOverlay, setShowRulerOverlay] = useState(false);

  const handleImageUpload = useCallback((setter: (v: string | null) => void, label: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") && !file.name.toLowerCase().endsWith(".dcm")) {
      toast.error("Unsupported file type"); return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => { setter(ev.target?.result as string); toast.success(`${label} loaded`, { description: file.name }); };
    reader.readAsDataURL(file);
  }, []);

  if (!caseData) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <AlertTriangle className="h-12 w-12 text-warning mb-4" />
        <h2 className="text-xl font-semibold text-foreground mb-2">Case Not Found</h2>
        <p className="text-sm text-muted-foreground mb-4">The case "{id}" could not be found.</p>
        <button onClick={() => navigate("/app/patients")} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Patients
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full -m-6">
      {/* Top Bar */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-border bg-card shrink-0">
        <Link to="/app/patients" className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Patients
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium text-foreground">{caseData.patientName}</span>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm text-muted-foreground">{caseData.id}</span>
      </div>

      {/* Patient Summary */}
      <div className="px-6 pt-4 pb-2 shrink-0">
        <PatientSummaryCard
          patientName={caseData.patientName}
          patientId={caseData.patientId}
          age={caseData.age}
          gender={caseData.gender}
          doctor={caseData.doctor}
          status={caseData.status}
          chiefComplaint={caseData.chiefComplaint}
          lastUpdated={caseData.lastUpdated}
        />
      </div>

      {/* Clinical Tabs */}
      <div className="shrink-0">
        <CaseWorkspaceTabs activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* CASE / TIMELINE */}
        {activeTab === "case" && (
          <CaseTimeline records={caseData.records} />
        )}

        {/* DIGITIZATION */}
        {activeTab === "digitization" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="stat-card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-foreground">Landmark Digitization</h3>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setShowLandmarksOverlay(!showLandmarksOverlay)} className={cn("rounded p-1.5 transition-colors", showLandmarksOverlay ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary")}><Crosshair className="h-3.5 w-3.5" /></button>
                    <button onClick={() => setShowRulerOverlay(!showRulerOverlay)} className={cn("rounded p-1.5 transition-colors", showRulerOverlay ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary")}><Ruler className="h-3.5 w-3.5" /></button>
                    <button onClick={() => { if (digitizationImg) toast.info("Landmark preview mode"); }} className="rounded p-1.5 text-muted-foreground hover:bg-secondary"><Eye className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden flex items-center justify-center" style={{ height: 500 }}>
                  {digitizationImg ? (
                    <div className="relative w-full h-full">
                      <img src={digitizationImg} alt="Cephalometric" className="w-full h-full object-contain" />
                      <button onClick={() => setDigitizationImg(null)} className="absolute top-2 right-2 rounded-full bg-card/80 backdrop-blur p-1.5 text-muted-foreground hover:text-destructive transition-colors">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="text-center p-8">
                      <Upload className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                      <p className="text-sm font-medium text-muted-foreground mb-1">Load cephalometric image</p>
                      <p className="text-xs text-muted-foreground mb-4">Upload a lateral cephalogram to begin landmark digitization</p>
                      <label className="cursor-pointer rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">
                        Upload Image
                        <input type="file" className="hidden" accept="image/*,.dcm" onChange={handleImageUpload(setDigitizationImg, "Cephalometric image")} />
                      </label>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <TracingOverlayControls />
          </div>
        )}

        {/* ANALYSIS */}
        {activeTab === "analysis" && (
          <div className="space-y-6">
            {/* Computation Status Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1">
                  {[
                    { id: "table" as const, label: "Table" },
                    { id: "chart" as const, label: "Charts" },
                    { id: "profilogram" as const, label: "Profilogram" },
                    { id: "landmarks" as const, label: "Landmarks" },
                  ].map(m => (
                    <button key={m.id} onClick={() => setAnalysisMode(m.id)} className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors", analysisMode === m.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                      {m.label}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">
                  {measurements.length} computed from {computationResult.usedLandmarks.size} landmarks
                </span>
                {editedLandmarks.size > 0 && (
                  <span className="rounded-full bg-warning/10 px-2.5 py-0.5 text-xs font-medium text-warning flex items-center gap-1">
                    <Crosshair className="h-3 w-3" /> {editedLandmarks.size} edited
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {editedLandmarks.size > 0 && (
                  <button onClick={handleResetAll} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
                    <RefreshCw className="h-3 w-3" /> Reset All
                  </button>
                )}
                {computationResult.skippedRules.length > 0 && (
                  <span className="flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[10px] text-muted-foreground">
                    <AlertTriangle className="h-3 w-3" /> {computationResult.skippedRules.length} skipped (missing landmarks)
                  </span>
                )}
              </div>
            </div>

            {analysisMode === "table" && <CephResultsTable measurements={measurements} />}
            {analysisMode === "chart" && <CephCharts measurements={measurements} />}
            {analysisMode === "profilogram" && (
              <div className="stat-card">
                <h3 className="text-sm font-semibold text-foreground mb-4">Profilogram</h3>
                <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden flex items-center justify-center" style={{ height: 500 }}>
                  <svg viewBox="0 0 400 500" className="h-full">
                    <path d="M 200 40 Q 220 60 225 80 Q 230 100 228 120 Q 240 130 250 150 Q 255 160 252 175 Q 248 185 245 190 Q 250 200 248 215 Q 245 225 240 230 Q 238 240 235 250 Q 232 260 228 270 Q 225 280 220 290 Q 215 310 210 330 Q 205 350 200 370" 
                      fill="none" stroke="hsl(var(--primary))" strokeWidth="2" />
                    <path d="M 200 40 Q 218 60 222 80 Q 225 100 223 120 Q 235 130 242 150 Q 245 160 242 175 Q 238 185 235 190 Q 240 200 238 215 Q 235 225 230 230 Q 228 240 225 250 Q 222 260 218 270 Q 215 280 210 290 Q 208 310 205 330 Q 202 350 200 370" 
                      fill="none" stroke="hsl(var(--success))" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.5" />
                    {[
                      { x: 200, y: 40, label: "Soft Glabella" },
                      { x: 225, y: 80, label: "Soft Nasion" },
                      { x: 252, y: 175, label: "Nasal Tip" },
                      { x: 245, y: 190, label: "Subnasale" },
                      { x: 248, y: 215, label: "Labrale Sup." },
                      { x: 240, y: 230, label: "Stomion" },
                      { x: 235, y: 250, label: "Labrale Inf." },
                      { x: 220, y: 290, label: "Soft Pogonion" },
                      { x: 200, y: 370, label: "Soft Menton" },
                    ].map(lm => (
                      <g key={lm.label}>
                        <circle cx={lm.x} cy={lm.y} r="3" fill="hsl(var(--primary))" />
                        <text x={lm.x + 8} y={lm.y + 4} fontSize="8" fill="hsl(var(--muted-foreground))">{lm.label}</text>
                      </g>
                    ))}
                    <line x1="252" y1="175" x2="220" y2="290" stroke="hsl(var(--warning))" strokeWidth="1" strokeDasharray="6 3" opacity="0.6" />
                    <text x="260" y="240" fontSize="8" fill="hsl(var(--warning))" opacity="0.7">E-plane</text>
                  </svg>
                  <div className="absolute bottom-3 left-3 flex items-center gap-4">
                    <span className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-6 bg-primary rounded" /> Patient</span>
                    <span className="flex items-center gap-1.5 text-[10px]"><span className="h-0.5 w-6 bg-success rounded border-dashed" style={{ borderTop: "2px dashed hsl(var(--success))" }} /> Normal</span>
                  </div>
                </div>
              </div>
            )}
            {analysisMode === "landmarks" && (
              <div className="space-y-4">
                <div className="stat-card">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-foreground">Landmark Coordinates</h3>
                    <div className="flex items-center gap-2">
                      {editedLandmarks.size > 0 && (
                        <span className="text-xs text-warning font-medium">{editedLandmarks.size} doctor-edited</span>
                      )}
                      <span className="text-xs text-muted-foreground">{Object.keys(landmarks).length} landmarks</span>
                    </div>
                  </div>
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-secondary/20">
                        <th className="px-4 py-2 text-left text-[10px] font-semibold text-muted-foreground uppercase">Landmark</th>
                        <th className="px-4 py-2 text-center text-[10px] font-semibold text-muted-foreground uppercase">X</th>
                        <th className="px-4 py-2 text-center text-[10px] font-semibold text-muted-foreground uppercase">Y</th>
                        <th className="px-4 py-2 text-center text-[10px] font-semibold text-muted-foreground uppercase">Used In</th>
                        <th className="px-4 py-2 text-center text-[10px] font-semibold text-muted-foreground uppercase">Source</th>
                        <th className="px-4 py-2 text-center text-[10px] font-semibold text-muted-foreground uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(Object.entries(landmarks) as [LandmarkId, Point2D][]).map(([lmId, pos]) => {
                        const isEdited = editedLandmarks.has(lmId);
                        const isUsed = computationResult.usedLandmarks.has(lmId);
                        const usedInCount = MEASUREMENT_RULES.filter(r => r.requires.includes(lmId)).length;
                        return (
                          <tr key={lmId} className={cn("border-b border-border last:border-0 transition-colors", isEdited ? "bg-warning/5" : "hover:bg-secondary/10")}>
                            <td className="px-4 py-2">
                              <span className="text-sm font-medium text-foreground">{lmId}</span>
                            </td>
                            <td className="px-4 py-2">
                              <input type="number" value={pos.x} step={0.5}
                                onChange={e => handleLandmarkEdit(lmId, { x: Number(e.target.value), y: pos.y })}
                                className="w-16 text-center text-xs font-mono bg-transparent border border-input rounded px-1.5 py-1 focus:ring-2 focus:ring-ring focus:outline-none"
                              />
                            </td>
                            <td className="px-4 py-2">
                              <input type="number" value={pos.y} step={0.5}
                                onChange={e => handleLandmarkEdit(lmId, { x: pos.x, y: Number(e.target.value) })}
                                className="w-16 text-center text-xs font-mono bg-transparent border border-input rounded px-1.5 py-1 focus:ring-2 focus:ring-ring focus:outline-none"
                              />
                            </td>
                            <td className="px-4 py-2 text-center">
                              <span className={cn("text-xs font-medium", isUsed ? "text-foreground" : "text-muted-foreground/40")}>
                                {usedInCount} rules
                              </span>
                            </td>
                            <td className="px-4 py-2 text-center">
                              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium",
                                isEdited ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
                              )}>
                                {isEdited ? "Doctor" : "AI"}
                              </span>
                            </td>
                            <td className="px-4 py-2 text-center">
                              {isEdited && (
                                <button onClick={() => handleLandmarkReset(lmId)} className="rounded px-2 py-0.5 text-[10px] font-medium text-primary hover:bg-primary/10 transition-colors">
                                  Reset
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Skipped Rules */}
                {computationResult.skippedRules.length > 0 && (
                  <div className="stat-card border-dashed">
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5" /> Skipped Measurements ({computationResult.skippedRules.length})
                    </h4>
                    <p className="text-xs text-muted-foreground mb-3">These measurements could not be computed due to missing landmarks.</p>
                    <div className="space-y-1">
                      {computationResult.skippedRules.map(sr => {
                        const rule = MEASUREMENT_RULES.find(r => r.id === sr.ruleId);
                        return (
                          <div key={sr.ruleId} className="flex items-center justify-between rounded px-3 py-1.5 bg-secondary/30">
                            <span className="text-xs text-foreground">{rule?.name || sr.ruleId}</span>
                            <span className="text-[10px] text-muted-foreground">needs: {sr.missing.join(", ")}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* PA (Frontal) Analysis */}
        {activeTab === "pa" && (
          <div className="stat-card">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-sm font-semibold text-foreground">PA Cephalometric Analysis</h3>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">Frontal</span>
            </div>
            <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden flex items-center justify-center" style={{ height: 500 }}>
              {paImg ? (
                <div className="relative w-full h-full">
                  <img src={paImg} alt="PA Cephalogram" className="w-full h-full object-contain" />
                  <button onClick={() => setPaImg(null)} className="absolute top-2 right-2 rounded-full bg-card/80 backdrop-blur p-1.5 text-muted-foreground hover:text-destructive transition-colors">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="text-center p-8">
                  <Upload className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="text-sm font-medium text-muted-foreground mb-1">Upload frontal cephalogram</p>
                  <p className="text-xs text-muted-foreground mb-4">PA analysis requires a frontal (posteroanterior) cephalometric radiograph</p>
                  <label className="cursor-pointer rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">
                    Upload PA Image
                    <input type="file" className="hidden" accept="image/*,.dcm" onChange={handleImageUpload(setPaImg, "PA image")} />
                  </label>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SOFT TISSUE */}
        {activeTab === "soft-tissue" && <SoftTissueModule patientName={caseData.patientName} patientId={caseData.patientId} caseId={caseData.id} />}

        {/* OCCLUSOGRAM */}
        {activeTab === "occlusogram" && <OcclusogramModule />}

        {/* MOYERS */}
        {activeTab === "moyers" && <MoyersAnalysisModule />}

        {/* ASSESSMENT */}
        {activeTab === "assessment" && <DiagnosisPanel findings={findings} />}

        {/* TREATMENT */}
        {activeTab === "treatment" && <TreatmentPlanEditor suggestions={suggestions} findings={findings} />}

        {/* SUPERIMPOSITION — Advanced multi-layer */}
        {activeTab === "superimposition" && <AdvancedSuperimpositionModule />}

        {/* LANDMARK TABLE */}
        {activeTab === "landmarks" && (
          <LandmarkTablePanel landmarks={landmarks} editedLandmarks={editedLandmarks}
            onLandmarkEdit={handleLandmarkEdit} onLandmarkReset={handleLandmarkReset} />
        )}

        {/* ANALYSIS COMPARISON */}
        {activeTab === "comparison" && <AnalysisComparisonModule />}

        {/* MOVEMENT TABLE (STO/VTO) */}
        {activeTab === "movement" && <MovementTableModule landmarks={landmarks} editedLandmarks={editedLandmarks} />}

        {/* PROFILE COMPARISON */}
        {activeTab === "profile-comparison" && <ProfileComparisonModule />}

        {/* CASE GALLERY */}
        {activeTab === "gallery" && <CaseGalleryModule />}

        {/* IMAGE CROP TOOL */}
        {activeTab === "crop" && <ImageCropTool />}

        {/* VIEWER */}
        {activeTab === "viewer" && (
          <div className="stat-card">
            <p className="text-sm text-muted-foreground">Use the <Link to="/app/viewer" className="text-primary hover:underline font-medium">Radiology Viewer</Link> for full DICOM viewing capabilities with this case's images.</p>
          </div>
        )}

        {/* TIMELAPSE */}
        {activeTab === "timelapse" && <TimelapseModule />}
      </div>
    </div>
  );
}
