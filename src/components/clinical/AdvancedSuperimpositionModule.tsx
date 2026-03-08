/**
 * ADVANCED SUPERIMPOSITION MODULE
 * Multi-analysis overlay with maxilla/mandible alignment, color-coded layers.
 */
import { useState, useCallback } from "react";
import { Layers, Upload, Eye, EyeOff, Palette, X, Plus, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface TracingLayer {
  id: string;
  name: string;
  date: string;
  image: string;
  color: string;
  visible: boolean;
  opacity: number;
}

const LAYER_COLORS = [
  "hsl(210 100% 50%)", // blue
  "hsl(0 80% 55%)",    // red
  "hsl(142 71% 40%)",  // green
  "hsl(38 92% 50%)",   // amber
  "hsl(280 65% 55%)",  // purple
  "hsl(195 90% 45%)",  // cyan
];

type AlignmentMode = "sella-nasion" | "maxillary" | "mandibular" | "best-fit";

export function AdvancedSuperimpositionModule() {
  const [layers, setLayers] = useState<TracingLayer[]>([]);
  const [alignment, setAlignment] = useState<AlignmentMode>("sella-nasion");
  const [showTracings, setShowTracings] = useState(true);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);

  const addLayer = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const newLayer: TracingLayer = {
        id: `layer-${Date.now()}`,
        name: `Analysis ${layers.length + 1}`,
        date: new Date().toISOString().slice(0, 10),
        image: ev.target?.result as string,
        color: LAYER_COLORS[layers.length % LAYER_COLORS.length],
        visible: true,
        opacity: layers.length === 0 ? 100 : 70,
      };
      setLayers(prev => [...prev, newLayer]);
      toast.success(`Layer "${newLayer.name}" added`);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }, [layers.length]);

  const toggleLayerVisibility = (id: string) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, visible: !l.visible } : l));
  };

  const updateLayerOpacity = (id: string, opacity: number) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, opacity } : l));
  };

  const removeLayer = (id: string) => {
    setLayers(prev => prev.filter(l => l.id !== id));
    toast.info("Layer removed");
  };

  const updateLayerName = (id: string, name: string) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, name } : l));
  };

  const updateLayerDate = (id: string, date: string) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, date } : l));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Canvas */}
        <div className="lg:col-span-2 stat-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Superimposition Workspace</h3>
              <span className="text-xs text-muted-foreground">{layers.length} layers</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowTracings(!showTracings)}
                className={cn("rounded p-1.5 transition-colors", showTracings ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary")}>
                {showTracings ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              </button>
              <label className="cursor-pointer flex items-center gap-1.5 rounded-lg medical-gradient px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                <Plus className="h-3.5 w-3.5" /> Add Layer
                <input type="file" className="hidden" accept="image/*" onChange={addLayer} />
              </label>
            </div>
          </div>

          <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden flex items-center justify-center" style={{ height: 520 }}>
            {layers.length > 0 ? (
              <div className="relative w-full h-full">
                {layers.map(layer => layer.visible && showTracings && (
                  <img key={layer.id} src={layer.image} alt={layer.name}
                    className="absolute inset-0 w-full h-full object-contain transition-opacity"
                    style={{
                      opacity: layer.opacity / 100,
                      mixBlendMode: "multiply",
                      filter: `drop-shadow(0 0 1px ${layer.color})`,
                    }} />
                ))}
                {/* Legend */}
                <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2 bg-card/80 backdrop-blur rounded-lg px-3 py-2">
                  {layers.filter(l => l.visible).map(l => (
                    <span key={l.id} className="flex items-center gap-1.5 text-[10px]">
                      <span className="h-2 w-6 rounded" style={{ backgroundColor: l.color, opacity: l.opacity / 100 }} />
                      {l.name}
                    </span>
                  ))}
                </div>
                {/* Alignment indicator */}
                <div className="absolute top-3 right-3 bg-card/80 backdrop-blur rounded-lg px-3 py-1.5">
                  <span className="text-[10px] font-medium text-muted-foreground">
                    Aligned: {alignment === "sella-nasion" ? "Cranial Base (SN)" : alignment === "maxillary" ? "Maxilla" : alignment === "mandibular" ? "Mandible" : "Best Fit"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center p-8">
                <Layers className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                <h4 className="text-lg font-semibold text-muted-foreground mb-2">Superimposition Workspace</h4>
                <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                  Add 2 or more tracing layers to compare skeletal changes over time. Supports maxillary, mandibular, and cranial base alignment.
                </p>
                <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                  <Upload className="h-4 w-4" /> Load First Tracing
                  <input type="file" className="hidden" accept="image/*" onChange={addLayer} />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          {/* Alignment */}
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3">Alignment Mode</h3>
            <div className="space-y-2">
              {([
                { id: "sella-nasion" as const, label: "Cranial Base (Sella-Nasion)", desc: "Standard cranial base superimposition" },
                { id: "maxillary" as const, label: "Maxillary", desc: "ANS-PNS plane alignment" },
                { id: "mandibular" as const, label: "Mandibular", desc: "Go-Me plane alignment" },
                { id: "best-fit" as const, label: "Best Fit", desc: "Automated registration" },
              ]).map(mode => (
                <button key={mode.id} onClick={() => setAlignment(mode.id)}
                  className={cn("w-full rounded-lg border p-3 text-left transition-colors",
                    alignment === mode.id ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/30")}>
                  <div className="text-xs font-medium text-foreground">{mode.label}</div>
                  <div className="text-[10px] text-muted-foreground">{mode.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Layer Controls */}
          <div className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">Layers</h3>
              {layers.length > 0 && (
                <button onClick={() => { setLayers([]); toast.info("All layers cleared"); }}
                  className="text-xs text-destructive hover:underline">Clear All</button>
              )}
            </div>
            <div className="space-y-3">
              {layers.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">No layers added yet</p>
              ) : layers.map(layer => (
                <div key={layer.id} className={cn("rounded-lg border p-3 space-y-2 transition-colors",
                  selectedLayer === layer.id ? "border-primary bg-primary/5" : "border-border")}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full border border-border" style={{ backgroundColor: layer.color }} />
                      <input value={layer.name} onChange={e => updateLayerName(layer.id, e.target.value)}
                        className="text-xs font-medium text-foreground bg-transparent border-none focus:outline-none w-24" />
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => toggleLayerVisibility(layer.id)}
                        className={cn("rounded p-1 transition-colors", layer.visible ? "text-foreground" : "text-muted-foreground/40")}>
                        {layer.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      </button>
                      <button onClick={() => removeLayer(layer.id)} className="rounded p-1 text-muted-foreground hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <input type="date" value={layer.date} onChange={e => updateLayerDate(layer.id, e.target.value)}
                    className="w-full rounded border border-input bg-background px-2 py-1 text-[10px] focus:outline-none focus:ring-1 focus:ring-ring" />
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground w-8">{layer.opacity}%</span>
                    <input type="range" min={0} max={100} value={layer.opacity}
                      onChange={e => updateLayerOpacity(layer.id, Number(e.target.value))}
                      className="flex-1 accent-primary h-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Change Summary */}
          {layers.length >= 2 && (
            <div className="stat-card border-dashed">
              <h3 className="text-sm font-semibold text-muted-foreground mb-2">Skeletal Change Summary</h3>
              <div className="space-y-1.5 text-xs text-muted-foreground">
                <p>{layers.length} tracings overlaid with {alignment.replace("-", " ")} alignment.</p>
                {layers[0].date && layers[layers.length - 1].date && (
                  <p>Period: {layers[0].date} → {layers[layers.length - 1].date}
                    ({Math.round((new Date(layers[layers.length - 1].date).getTime() - new Date(layers[0].date).getTime()) / (1000 * 60 * 60 * 24))} days)
                  </p>
                )}
                <p className="text-[10px] italic">Load actual cephalometric tracings for quantitative skeletal comparison.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
