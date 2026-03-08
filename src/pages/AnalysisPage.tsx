import { useState, useCallback, useRef } from "react";
import { Brain, Upload, Play, CheckCircle, Clock, AlertTriangle, ChevronRight, FileText, Download, X, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

type AnalysisStatus = "idle" | "uploading" | "queued" | "processing" | "completed" | "failed";

const sampleResult = {
  success: true,
  provider: "custom_external_api",
  model_name: "ceph-net-v2",
  model_version: "2.1.0",
  processing_time_ms: 1280,
  confidence: 0.94,
  landmarks: [
    { name: "Sella", x: 123.4, y: 98.1, confidence: 0.97 },
    { name: "Nasion", x: 145.2, y: 77.4, confidence: 0.95 },
    { name: "A Point", x: 158.3, y: 135.2, confidence: 0.93 },
    { name: "B Point", x: 152.1, y: 165.8, confidence: 0.91 },
    { name: "Pogonion", x: 148.7, y: 182.4, confidence: 0.96 },
    { name: "Menton", x: 145.0, y: 195.3, confidence: 0.94 },
    { name: "Gonion", x: 95.2, y: 178.6, confidence: 0.92 },
    { name: "Articulare", x: 98.7, y: 102.3, confidence: 0.90 },
  ],
  measurements: [
    { name: "SNA", value: 82.3, unit: "degrees", reference: "82 ± 2", status: "normal" },
    { name: "SNB", value: 79.2, unit: "degrees", reference: "80 ± 2", status: "normal" },
    { name: "ANB", value: 3.1, unit: "degrees", reference: "2 ± 2", status: "normal" },
    { name: "Facial Axis", value: 88.5, unit: "degrees", reference: "90 ± 3", status: "normal" },
    { name: "Mandibular Plane", value: 24.8, unit: "degrees", reference: "26 ± 4", status: "normal" },
    { name: "Jarabak Ratio", value: 64.8, unit: "%", reference: "62-65%", status: "normal" },
  ],
  summary: "Mild skeletal Class II pattern with balanced vertical proportions. Normal anteroposterior relationship with slight maxillary protrusion.",
  recommendations: [
    "Review mandibular growth direction.",
    "Consider further CBCT evaluation if clinically indicated.",
    "Monitor growth pattern in 6-month follow-up.",
  ],
};

export default function AnalysisPage() {
  const { t } = useLanguage();
  const [status, setStatus] = useState<AnalysisStatus>("idle");
  const [analysisType, setAnalysisType] = useState("lateral_ceph");
  const [showResult, setShowResult] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [doctorNotes, setDoctorNotes] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/bmp", "image/tiff", "application/dicom"];
    const isDicom = file.name.toLowerCase().endsWith(".dcm");
    if (!validTypes.includes(file.type) && !isDicom && !file.type.startsWith("image/")) {
      toast.error("Unsupported file type", { description: "Please upload DICOM, PNG, JPG, or WebP." });
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      toast.error("File too large", { description: "Maximum file size is 50MB." });
      return;
    }
    setUploadedFile(file);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => setUploadedPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setUploadedPreview(null);
    }
    toast.success("Image uploaded", { description: file.name });
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const runAnalysis = () => {
    if (!uploadedFile) {
      toast.error("No image uploaded", { description: "Please upload an image first." });
      return;
    }
    setStatus("uploading");
    setTimeout(() => setStatus("queued"), 800);
    setTimeout(() => setStatus("processing"), 1500);
    setTimeout(() => {
      setStatus("completed");
      setShowResult(true);
      toast.success("AI Analysis complete", { description: `${sampleResult.measurements.length} measurements detected with ${(sampleResult.confidence * 100).toFixed(0)}% confidence.` });
    }, 3500);
  };

  const handleExportPDF = () => {
    const analysisTypeLabels: Record<string, string> = {
      lateral_ceph: "Lateral Cephalometric",
      frontal_ceph: "Frontal Cephalometric",
      dental_pan: "Dental Panoramic",
      cbct: "CBCT Analysis",
    };
    const content = [
      `AI ANALYSIS REPORT`,
      `==================`,
      `Analysis Type: ${analysisTypeLabels[analysisType] || analysisType}`,
      `Model: ${sampleResult.model_name} v${sampleResult.model_version}`,
      `Processing Time: ${sampleResult.processing_time_ms}ms`,
      `Confidence: ${(sampleResult.confidence * 100).toFixed(0)}%`,
      ``,
      `MEASUREMENTS`,
      `------------`,
      ...sampleResult.measurements.map(m => `${m.name}: ${m.value}${m.unit === "degrees" ? "°" : m.unit} (ref: ${m.reference})`),
      ``,
      `LANDMARKS`,
      `---------`,
      ...sampleResult.landmarks.map(l => `${l.name}: (${l.x}, ${l.y}) — ${(l.confidence * 100).toFixed(0)}%`),
      ``,
      `SUMMARY`,
      `-------`,
      sampleResult.summary,
      ``,
      `RECOMMENDATIONS`,
      `---------------`,
      ...sampleResult.recommendations.map((r, i) => `${i + 1}. ${r}`),
      ...(doctorNotes ? [``, `DOCTOR NOTES`, `------------`, doctorNotes] : []),
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AI_Analysis_Report_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported");
  };

  const handleSaveToPatient = () => {
    toast.success("Saved to patient record", { description: "Analysis results have been linked to the patient case." });
  };

  const handleSaveNotes = () => {
    if (!doctorNotes.trim()) {
      toast.error("Notes are empty", { description: "Please write your notes before saving." });
      return;
    }
    toast.success("Notes saved", { description: "Your clinical notes have been recorded." });
  };

  const removeFile = () => {
    setUploadedFile(null);
    setUploadedPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const statusConfig: Record<AnalysisStatus, { icon: typeof Clock; label: string; color: string }> = {
    idle: { icon: Brain, label: "Ready", color: "text-muted-foreground" },
    uploading: { icon: Upload, label: "Uploading image...", color: "text-primary" },
    queued: { icon: Clock, label: "Queued for analysis...", color: "text-warning" },
    processing: { icon: Brain, label: "AI analyzing image...", color: "text-primary" },
    completed: { icon: CheckCircle, label: "Analysis complete", color: "text-success" },
    failed: { icon: AlertTriangle, label: "Analysis failed", color: "text-destructive" },
  };

  const StatusIcon = statusConfig[status].icon;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">AI Analysis</h1>
        <p className="text-sm text-muted-foreground mt-1">Run AI-powered cephalometric and radiographic analysis</p>
      </div>

      {!showResult ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload & Config */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upload zone */}
            <div className="stat-card">
              <h3 className="text-sm font-semibold text-foreground mb-4">Upload Image</h3>
              {uploadedFile ? (
                <div className="rounded-xl border border-border p-4">
                  <div className="flex items-start gap-4">
                    {uploadedPreview ? (
                      <img src={uploadedPreview} alt="Uploaded" className="w-32 h-32 rounded-lg object-cover border border-border" />
                    ) : (
                      <div className="w-32 h-32 rounded-lg border border-border bg-muted flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{uploadedFile.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      <p className="text-xs text-muted-foreground">{uploadedFile.type || "DICOM"}</p>
                      <button onClick={removeFile} className="mt-3 flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors">
                        <X className="h-3 w-3" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <label
                  className="cursor-pointer block"
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                  onDrop={handleDrop}
                >
                  <div className={cn(
                    "rounded-xl border-2 border-dashed p-12 text-center transition-colors",
                    isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                  )}>
                    <Upload className="h-10 w-10 mx-auto text-muted-foreground" />
                    <p className="mt-3 text-sm font-medium text-foreground">Drop image here or click to upload</p>
                    <p className="text-xs text-muted-foreground mt-1">DICOM, PNG, JPG, WebP • Max 50MB</p>
                  </div>
                  <input ref={fileInputRef} type="file" className="hidden" accept="image/*,.dcm" onChange={handleFileInput} />
                </label>
              )}
            </div>

            {/* Analysis type */}
            <div className="stat-card">
              <h3 className="text-sm font-semibold text-foreground mb-4">Analysis Configuration</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "lateral_ceph", label: "Lateral Cephalometric" },
                  { id: "frontal_ceph", label: "Frontal Cephalometric" },
                  { id: "dental_pan", label: "Dental Panoramic" },
                  { id: "cbct", label: "CBCT Analysis" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setAnalysisType(t.id)}
                    className={cn(
                      "rounded-lg border p-3 text-left text-sm font-medium transition-colors",
                      analysisType === t.id
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border text-foreground hover:bg-secondary"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="mt-4">
                <label className="text-sm font-medium text-foreground">Clinical Notes (optional)</label>
                <textarea
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                  rows={3}
                  placeholder="Add clinical context for the AI analysis..."
                />
              </div>

              <button
                onClick={runAnalysis}
                disabled={status !== "idle" && status !== "completed" && status !== "failed"}
                className="mt-4 w-full rounded-lg medical-gradient py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Play className="h-4 w-4" /> Run AI Analysis
              </button>
            </div>
          </div>

          {/* Status panel */}
          <div className="stat-card h-fit">
            <h3 className="text-sm font-semibold text-foreground mb-4">Analysis Status</h3>
            <div className="flex items-center gap-3 rounded-xl border border-border p-4">
              <StatusIcon className={cn("h-5 w-5", statusConfig[status].color, status === "processing" && "animate-pulse")} />
              <div>
                <p className={cn("text-sm font-medium", statusConfig[status].color)}>{statusConfig[status].label}</p>
                {status === "processing" && (
                  <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full medical-gradient animate-pulse" style={{ width: "60%" }} />
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pipeline</h4>
              {[
                { step: "Image Upload", done: ["uploading", "queued", "processing", "completed"].includes(status) },
                { step: "Pre-processing", done: ["queued", "processing", "completed"].includes(status) },
                { step: "AI Inference", done: ["processing", "completed"].includes(status) },
                { step: "Post-processing", done: status === "completed" },
                { step: "Report Generation", done: status === "completed" },
              ].map((s) => (
                <div key={s.step} className="flex items-center gap-2">
                  <div className={cn(
                    "h-2 w-2 rounded-full",
                    s.done ? "bg-success" : "bg-muted"
                  )} />
                  <span className={cn("text-xs", s.done ? "text-foreground" : "text-muted-foreground")}>{s.step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Results View */
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <button onClick={() => { setShowResult(false); setStatus("idle"); removeFile(); setDoctorNotes(""); }} className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              ← New Analysis
            </button>
            <div className="flex items-center gap-2">
              <button onClick={handleExportPDF} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                <Download className="h-4 w-4" /> Export PDF
              </button>
              <button onClick={handleSaveToPatient} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                <FileText className="h-4 w-4" /> Save to Patient
              </button>
            </div>
          </div>

          {/* Result header */}
          <div className="stat-card flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-success/10 p-3">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">Analysis Complete</h2>
                <p className="text-sm text-muted-foreground">
                  {sampleResult.model_name} v{sampleResult.model_version} • {sampleResult.processing_time_ms}ms •{" "}
                  <span className="text-success font-medium">{(sampleResult.confidence * 100).toFixed(0)}% confidence</span>
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Measurements */}
            <div className="stat-card">
              <h3 className="text-sm font-semibold text-foreground mb-4">Cephalometric Measurements</h3>
              <div className="space-y-2">
                {sampleResult.measurements.map((m) => (
                  <div key={m.name} className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{m.name}</p>
                      <p className="text-xs text-muted-foreground">Reference: {m.reference}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">{m.value}<span className="text-xs font-normal text-muted-foreground ml-1">{m.unit === "degrees" ? "°" : m.unit}</span></p>
                      <span className="inline-flex rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">Normal</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Landmarks */}
            <div className="stat-card">
              <h3 className="text-sm font-semibold text-foreground mb-4">Detected Landmarks</h3>
              <div className="space-y-2">
                {sampleResult.landmarks.map((l) => (
                  <div key={l.name} className="flex items-center justify-between rounded-lg border border-border px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                      <span className="text-sm font-medium text-foreground">{l.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-muted-foreground">({l.x.toFixed(1)}, {l.y.toFixed(1)})</span>
                      <span className={cn(
                        "text-xs font-medium",
                        l.confidence >= 0.95 ? "text-success" : l.confidence >= 0.90 ? "text-warning" : "text-destructive"
                      )}>
                        {(l.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary & Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="stat-card">
              <h3 className="text-sm font-semibold text-foreground mb-3">AI Summary</h3>
              <p className="text-sm text-foreground leading-relaxed">{sampleResult.summary}</p>
            </div>
            <div className="stat-card">
              <h3 className="text-sm font-semibold text-foreground mb-3">Recommendations</h3>
              <ul className="space-y-2">
                {sampleResult.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                    <ChevronRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Doctor notes */}
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3">Doctor Notes</h3>
            <textarea
              value={doctorNotes}
              onChange={(e) => setDoctorNotes(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              rows={4}
              placeholder="Add your clinical interpretation and notes..."
            />
            <button onClick={handleSaveNotes} className="mt-3 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
              Save Notes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
