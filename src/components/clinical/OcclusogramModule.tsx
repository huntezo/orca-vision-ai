import { useState } from "react";
import { cn } from "@/lib/utils";
import { Grid3X3, Eye, EyeOff, Ruler, RotateCcw, Save, Download, Upload } from "lucide-react";

interface ToothMeasurement {
  tooth: string;
  width: number;
  mesial: number;
  distal: number;
}

const upperTeeth: ToothMeasurement[] = [
  { tooth: "11", width: 8.5, mesial: 0, distal: 0 },
  { tooth: "12", width: 6.5, mesial: 0, distal: 0 },
  { tooth: "13", width: 7.6, mesial: 0, distal: 0 },
  { tooth: "14", width: 7.0, mesial: 0, distal: 0 },
  { tooth: "15", width: 6.5, mesial: 0, distal: 0 },
  { tooth: "21", width: 8.4, mesial: 0, distal: 0 },
  { tooth: "22", width: 6.6, mesial: 0, distal: 0 },
  { tooth: "23", width: 7.5, mesial: 0, distal: 0 },
  { tooth: "24", width: 7.1, mesial: 0, distal: 0 },
  { tooth: "25", width: 6.4, mesial: 0, distal: 0 },
];

const lowerTeeth: ToothMeasurement[] = [
  { tooth: "31", width: 5.4, mesial: 0, distal: 0 },
  { tooth: "32", width: 5.9, mesial: 0, distal: 0 },
  { tooth: "33", width: 6.7, mesial: 0, distal: 0 },
  { tooth: "34", width: 7.0, mesial: 0, distal: 0 },
  { tooth: "35", width: 7.1, mesial: 0, distal: 0 },
  { tooth: "41", width: 5.3, mesial: 0, distal: 0 },
  { tooth: "42", width: 5.8, mesial: 0, distal: 0 },
  { tooth: "43", width: 6.8, mesial: 0, distal: 0 },
  { tooth: "44", width: 7.1, mesial: 0, distal: 0 },
  { tooth: "45", width: 7.0, mesial: 0, distal: 0 },
];

export function OcclusogramModule() {
  const [showGrid, setShowGrid] = useState(true);
  const [showOutlines, setShowOutlines] = useState(true);
  const [showMeasurements, setShowMeasurements] = useState(true);
  const [showBackground, setShowBackground] = useState(true);

  const totalUpperWidth = upperTeeth.reduce((sum, t) => sum + t.width, 0);
  const totalLowerWidth = lowerTeeth.reduce((sum, t) => sum + t.width, 0);
  const archPerimeter = 74.5;
  const archLength = 71.2;
  const discrepancy = archLength - totalLowerWidth / 2;
  const irregularityIndex = 4.2;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Occlusogram Workspace */}
        <div className="lg:col-span-2 stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Occlusogram Workspace</h3>
            <div className="flex items-center gap-1">
              <button onClick={() => setShowBackground(!showBackground)} className={cn("rounded p-1.5 text-xs transition-colors", showBackground ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary")}>
                {showBackground ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              </button>
              <button onClick={() => setShowOutlines(!showOutlines)} className={cn("rounded p-1.5 text-xs transition-colors", showOutlines ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary")} title="Tooth Outlines">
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

          {/* Canvas Area */}
          <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden" style={{ height: 400 }}>
            {showGrid && (
              <div className="absolute inset-0 pointer-events-none" style={{
                backgroundImage: "linear-gradient(hsl(var(--border) / 0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border) / 0.3) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }} />
            )}
            {/* Upper arch placeholder */}
            <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full">
              {showOutlines && (
                <>
                  <path d="M 100 200 Q 120 80 200 60 Q 280 80 300 200" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" opacity="0.6" />
                  <path d="M 120 200 Q 140 280 200 340 Q 260 280 280 200" fill="none" stroke="hsl(var(--accent))" strokeWidth="2" opacity="0.6" />
                  {/* Tooth outlines */}
                  {[150, 170, 190, 210, 230, 250].map((x, i) => (
                    <rect key={`u-${i}`} x={x - 8} y={90 + Math.abs(i - 2.5) * 10} width={16} height={20} rx="3" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" opacity="0.4" />
                  ))}
                  {[150, 170, 190, 210, 230, 250].map((x, i) => (
                    <rect key={`l-${i}`} x={x - 8} y={270 + Math.abs(i - 2.5) * 8} width={16} height={20} rx="3" fill="none" stroke="hsl(var(--accent))" strokeWidth="1" opacity="0.4" />
                  ))}
                </>
              )}
              {showMeasurements && (
                <>
                  <line x1="100" y1="200" x2="300" y2="200" stroke="hsl(var(--warning))" strokeWidth="1" strokeDasharray="4 2" opacity="0.5" />
                  <text x="305" y="204" fill="hsl(var(--warning))" fontSize="10" opacity="0.7">Arch Width</text>
                </>
              )}
            </svg>

            <div className="absolute bottom-3 left-3 flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><span className="h-2 w-2 rounded-full bg-primary" /> Upper</span>
              <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><span className="h-2 w-2 rounded-full bg-accent" /> Lower</span>
            </div>

            {/* Upload overlay */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-background/50">
              <label className="cursor-pointer flex flex-col items-center gap-2">
                <Upload className="h-8 w-8 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">Upload arch photo</span>
                <input type="file" className="hidden" accept="image/*" />
              </label>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"><Save className="h-3 w-3" /> Save</button>
            <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"><RotateCcw className="h-3 w-3" /> Reset</button>
            <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors ml-auto"><Download className="h-3 w-3" /> Export</button>
          </div>
        </div>

        {/* Results Panel */}
        <div className="space-y-4">
          {/* Arch Summary */}
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3">Arch Analysis Summary</h3>
            <div className="space-y-3">
              {[
                { label: "Arch Perimeter", value: `${archPerimeter} mm` },
                { label: "Arch Length", value: `${archLength} mm` },
                { label: "Discrepancy", value: `${discrepancy.toFixed(1)} mm`, highlight: discrepancy < 0 },
                { label: "Irregularity Index", value: `${irregularityIndex} mm` },
                { label: "Upper Sum", value: `${totalUpperWidth.toFixed(1)} mm` },
                { label: "Lower Sum", value: `${totalLowerWidth.toFixed(1)} mm` },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                  <span className={cn("text-sm font-bold", item.highlight ? "text-warning" : "text-foreground")}>{item.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 rounded-lg bg-secondary/50">
              <p className="text-xs font-medium text-foreground mb-1">Classification</p>
              <p className="text-xs text-muted-foreground">Moderate crowding with mild arch length discrepancy. Space analysis indicates possible need for expansion or extraction.</p>
            </div>
          </div>

          {/* Tooth Widths Table */}
          <div className="stat-card p-0 overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <h4 className="text-xs font-semibold text-foreground">Tooth Widths (mm)</h4>
            </div>
            <div className="max-h-60 overflow-y-auto">
              <table className="w-full">
                <thead className="bg-secondary/20 sticky top-0">
                  <tr>
                    <th className="px-3 py-1.5 text-left text-[10px] font-semibold text-muted-foreground">Tooth</th>
                    <th className="px-3 py-1.5 text-center text-[10px] font-semibold text-muted-foreground">Width</th>
                  </tr>
                </thead>
                <tbody>
                  {[...upperTeeth, ...lowerTeeth].map(t => (
                    <tr key={t.tooth} className="border-b border-border last:border-0">
                      <td className="px-3 py-1.5 text-xs font-medium text-foreground">#{t.tooth}</td>
                      <td className="px-3 py-1.5 text-center text-xs text-muted-foreground">{t.width}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
