import { useState, useCallback } from "react";
import { Layers, Upload, Calendar, X } from "lucide-react";
import { toast } from "sonner";

export function SuperimpositionModule() {
  const [baselineImg, setBaselineImg] = useState<string | null>(null);
  const [followupImg, setFollowupImg] = useState<string | null>(null);
  const [baselineDate, setBaselineDate] = useState("");
  const [followupDate, setFollowupDate] = useState("");
  const [opacity, setOpacity] = useState(50);
  const [registration, setRegistration] = useState("sella-nasion");

  const handleFile = useCallback((setter: (v: string | null) => void, label: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image file"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setter(ev.target?.result as string);
      toast.success(`${label} loaded`, { description: file.name });
    };
    reader.readAsDataURL(file);
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 stat-card">
          <div className="flex items-center gap-2 mb-4">
            <Layers className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Tracing Superimposition</h3>
          </div>
          <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden flex items-center justify-center" style={{ height: 500 }}>
            {baselineImg || followupImg ? (
              <div className="relative w-full h-full">
                {baselineImg && (
                  <img src={baselineImg} alt="Baseline" className="absolute inset-0 w-full h-full object-contain" />
                )}
                {followupImg && (
                  <img src={followupImg} alt="Follow-up" className="absolute inset-0 w-full h-full object-contain" style={{ opacity: opacity / 100, mixBlendMode: "multiply" }} />
                )}
                {baselineImg && followupImg && (
                  <div className="absolute bottom-3 left-3 flex items-center gap-3 bg-card/80 backdrop-blur rounded-lg px-3 py-1.5">
                    <span className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-6 bg-primary rounded" /> Baseline</span>
                    <span className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-6 bg-warning rounded" style={{ opacity: opacity / 100 }} /> Follow-up ({opacity}%)</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center p-8">
                <Layers className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                <h4 className="text-lg font-semibold text-muted-foreground mb-2">Superimposition Workspace</h4>
                <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                  Compare tracings across different treatment dates. Overlay older and newer analyses to visualize treatment progress.
                </p>
                <div className="flex items-center gap-3 justify-center">
                  <label className="cursor-pointer flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                    <Upload className="h-4 w-4" /> Load Baseline
                    <input type="file" className="hidden" accept="image/*" onChange={handleFile(setBaselineImg, "Baseline")} />
                  </label>
                  <label className="cursor-pointer flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                    <Upload className="h-4 w-4" /> Load Follow-up
                    <input type="file" className="hidden" accept="image/*" onChange={handleFile(setFollowupImg, "Follow-up")} />
                  </label>
                </div>
              </div>
            )}
          </div>
          {(baselineImg || followupImg) && (
            <div className="flex items-center gap-3 mt-3">
              {!baselineImg && (
                <label className="cursor-pointer flex items-center gap-2 rounded-lg medical-gradient px-3 py-1.5 text-xs font-semibold text-primary-foreground">
                  <Upload className="h-3.5 w-3.5" /> Load Baseline
                  <input type="file" className="hidden" accept="image/*" onChange={handleFile(setBaselineImg, "Baseline")} />
                </label>
              )}
              {!followupImg && (
                <label className="cursor-pointer flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary">
                  <Upload className="h-3.5 w-3.5" /> Load Follow-up
                  <input type="file" className="hidden" accept="image/*" onChange={handleFile(setFollowupImg, "Follow-up")} />
                </label>
              )}
              <button onClick={() => { setBaselineImg(null); setFollowupImg(null); toast.info("Images cleared"); }} className="flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 ml-auto">
                <X className="h-3 w-3" /> Clear All
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3">Comparison Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Baseline Date</label>
                <input type="date" value={baselineDate} onChange={e => setBaselineDate(e.target.value)}
                  className="w-full mt-1.5 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Follow-up Date</label>
                <input type="date" value={followupDate} onChange={e => setFollowupDate(e.target.value)}
                  className="w-full mt-1.5 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Overlay Opacity: {opacity}%</label>
                <input type="range" min={0} max={100} value={opacity} onChange={e => setOpacity(Number(e.target.value))} className="w-full mt-1.5 accent-primary" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Registration Point</label>
                <select value={registration} onChange={e => setRegistration(e.target.value)} className="w-full mt-1.5 rounded-lg border border-input bg-background px-3 py-2 text-sm">
                  <option value="sella-nasion">Sella-Nasion (Cranial Base)</option>
                  <option value="maxillary">Maxillary Superimposition</option>
                  <option value="mandibular">Mandibular Superimposition</option>
                  <option value="best-fit">Best Fit</option>
                </select>
              </div>
            </div>
          </div>

          <div className="stat-card border-dashed">
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Change Summary</h3>
            {baselineImg && followupImg ? (
              <div className="space-y-1.5 text-xs text-muted-foreground">
                <p>Both tracings loaded. Overlay opacity set to {opacity}%.</p>
                {baselineDate && followupDate && (
                  <p>Time between records: {Math.round((new Date(followupDate).getTime() - new Date(baselineDate).getTime()) / (1000 * 60 * 60 * 24))} days</p>
                )}
                <p>Registration: {registration.replace("-", " ")}</p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Load both tracings to see quantitative changes in landmarks and measurements.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
