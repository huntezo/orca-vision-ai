import { Layers, Upload, Calendar, Slider } from "lucide-react";

export function SuperimpositionModule() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 stat-card">
          <div className="flex items-center gap-2 mb-4">
            <Layers className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Tracing Superimposition</h3>
          </div>
          <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden flex items-center justify-center" style={{ height: 500 }}>
            <div className="text-center p-8">
              <Layers className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
              <h4 className="text-lg font-semibold text-muted-foreground mb-2">Superimposition Workspace</h4>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                Compare tracings across different treatment dates. Overlay older and newer analyses to visualize treatment progress.
              </p>
              <div className="flex items-center gap-3 justify-center">
                <label className="cursor-pointer flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                  <Upload className="h-4 w-4" /> Load Baseline
                  <input type="file" className="hidden" accept="image/*" />
                </label>
                <label className="cursor-pointer flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                  <Upload className="h-4 w-4" /> Load Follow-up
                  <input type="file" className="hidden" accept="image/*" />
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3">Comparison Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Baseline Date</label>
                <div className="flex items-center gap-2 mt-1.5 rounded-lg border border-input px-3 py-2">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-sm text-foreground">Select date...</span>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Follow-up Date</label>
                <div className="flex items-center gap-2 mt-1.5 rounded-lg border border-input px-3 py-2">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-sm text-foreground">Select date...</span>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Overlay Opacity</label>
                <input type="range" min={0} max={100} defaultValue={50} className="w-full mt-1.5 accent-primary" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Registration Point</label>
                <select className="w-full mt-1.5 rounded-lg border border-input bg-background px-3 py-2 text-sm">
                  <option>Sella-Nasion (Cranial Base)</option>
                  <option>Maxillary Superimposition</option>
                  <option>Mandibular Superimposition</option>
                  <option>Best Fit</option>
                </select>
              </div>
            </div>
          </div>

          <div className="stat-card border-dashed">
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Change Summary</h3>
            <p className="text-xs text-muted-foreground">Load both tracings to see quantitative changes in landmarks and measurements.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
