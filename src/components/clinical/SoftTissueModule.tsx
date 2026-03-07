import { useState } from "react";
import { cn } from "@/lib/utils";
import { Upload, Sun, Contrast, Save, RotateCcw, Download, Ruler, Eye, EyeOff, Crosshair } from "lucide-react";

interface FacialMeasurement {
  name: string;
  value: string;
  normal: string;
  status: "normal" | "abnormal";
}

const facialMeasurements: FacialMeasurement[] = [
  { name: "Facial Convexity", value: "168°", normal: "165-175°", status: "normal" },
  { name: "Nasolabial Angle", value: "98°", normal: "94-110°", status: "normal" },
  { name: "Upper Lip to E-plane", value: "-3.5mm", normal: "-6 to -2mm", status: "normal" },
  { name: "Lower Lip to E-plane", value: "-1.2mm", normal: "-4 to 0mm", status: "normal" },
  { name: "Nose Prominence", value: "18mm", normal: "14-24mm", status: "normal" },
  { name: "Chin Position", value: "-4mm", normal: "-6 to 0mm", status: "normal" },
  { name: "Upper Lip Length", value: "22mm", normal: "19-25mm", status: "normal" },
  { name: "Lower Face Height", value: "68mm", normal: "60-72mm", status: "normal" },
  { name: "Upper-Lower Face Ratio", value: "1:2.05", normal: "1:2", status: "normal" },
  { name: "Profile Harmony", value: "Balanced", normal: "Balanced", status: "normal" },
];

export function SoftTissueModule() {
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [showMeasurementLines, setShowMeasurementLines] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Photo Viewer */}
        <div className="lg:col-span-2 stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Facial Analysis</h3>
            <div className="flex items-center gap-2">
              <Sun className="h-3 w-3 text-muted-foreground" />
              <input type="range" min={0} max={200} value={brightness} onChange={e => setBrightness(Number(e.target.value))} className="w-16 h-0.5 accent-primary" />
              <Contrast className="h-3 w-3 text-muted-foreground ml-2" />
              <input type="range" min={0} max={200} value={contrast} onChange={e => setContrast(Number(e.target.value))} className="w-16 h-0.5 accent-primary" />
              <span className="mx-1 h-4 w-px bg-border" />
              <button onClick={() => setShowLandmarks(!showLandmarks)} className={cn("rounded p-1.5 transition-colors", showLandmarks ? "bg-primary/10 text-primary" : "text-muted-foreground")}>
                <Crosshair className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => setShowMeasurementLines(!showMeasurementLines)} className={cn("rounded p-1.5 transition-colors", showMeasurementLines ? "bg-primary/10 text-primary" : "text-muted-foreground")}>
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
              <div className="absolute inset-0 flex items-center justify-center" style={{ filter: `brightness(${brightness}%) contrast(${contrast}%)` }}>
                {/* Placeholder silhouette */}
                <svg viewBox="0 0 300 500" className="h-full opacity-30">
                  <ellipse cx="150" cy="120" rx="60" ry="75" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" />
                  <path d="M 160 190 Q 170 220 165 250 Q 155 270 150 280" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" />
                  <path d="M 110 100 Q 100 140 105 180 Q 115 200 120 210" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" />
                </svg>
                {showLandmarks && (
                  <>
                    {[
                      { name: "Glabella", x: 145, y: 65 },
                      { name: "Nasion", x: 152, y: 95 },
                      { name: "Nasal Tip", x: 168, y: 145 },
                      { name: "Subnasale", x: 158, y: 160 },
                      { name: "Labrale Sup.", x: 160, y: 175 },
                      { name: "Labrale Inf.", x: 155, y: 195 },
                      { name: "Pogonion", x: 150, y: 230 },
                      { name: "Menton", x: 148, y: 250 },
                    ].map(lm => (
                      <div key={lm.name} className="absolute" style={{ left: `${lm.x / 3}%`, top: `${lm.y / 5}%` }}>
                        <div className="h-2 w-2 rounded-full bg-primary ring-2 ring-primary/30" />
                        <span className="absolute left-3 -top-0.5 text-[8px] font-medium text-primary whitespace-nowrap">{lm.name}</span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 mt-3">
            <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"><Save className="h-3 w-3" /> Save</button>
            <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"><RotateCcw className="h-3 w-3" /> Reset</button>
            <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors ml-auto"><Download className="h-3 w-3" /> Download Report</button>
          </div>
        </div>

        {/* Measurements Panel */}
        <div className="space-y-4">
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3">Soft Tissue Measurements</h3>
            <div className="space-y-2">
              {facialMeasurements.map(m => (
                <div key={m.name} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                  <div>
                    <p className="text-xs font-medium text-foreground">{m.name}</p>
                    <p className="text-[10px] text-muted-foreground">Normal: {m.normal}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">{m.value}</p>
                    <span className={cn("text-[10px] font-medium", m.status === "normal" ? "text-success" : "text-warning")}>
                      {m.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Treatment Simulation Placeholder */}
          <div className="stat-card border-dashed">
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Treatment Simulation</h3>
            <p className="text-xs text-muted-foreground">Coming soon — AI-powered soft tissue prediction and before/after comparison.</p>
          </div>

          {/* Compare Placeholder */}
          <div className="stat-card border-dashed">
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Before / After Compare</h3>
            <p className="text-xs text-muted-foreground">Upload pre and post-treatment facial photos to compare soft tissue changes.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
