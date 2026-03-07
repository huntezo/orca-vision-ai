import { useState } from "react";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, Palette, RotateCcw, Brain, Save, Crosshair, Minus, ArrowRight } from "lucide-react";

interface LayerConfig {
  id: string;
  name: string;
  visible: boolean;
  color: string;
  opacity: number;
}

export function TracingOverlayControls() {
  const [layers, setLayers] = useState<LayerConfig[]>([
    { id: "landmarks", name: "Landmarks", visible: true, color: "#00AAFF", opacity: 100 },
    { id: "cranial_base", name: "Cranial Base", visible: true, color: "#FFD700", opacity: 80 },
    { id: "maxilla", name: "Maxilla Outline", visible: true, color: "#FF6B6B", opacity: 80 },
    { id: "mandible", name: "Mandible Outline", visible: true, color: "#4ECDC4", opacity: 80 },
    { id: "soft_tissue", name: "Soft Tissue Contour", visible: true, color: "#FF9FF3", opacity: 70 },
    { id: "dental", name: "Dental Contour", visible: false, color: "#54A0FF", opacity: 70 },
    { id: "measurement_lines", name: "Measurement Lines", visible: true, color: "#FFA500", opacity: 60 },
    { id: "ai_confidence", name: "AI Confidence", visible: false, color: "#00FF88", opacity: 50 },
  ]);

  const [editMode, setEditMode] = useState(false);
  const [showAiVersion, setShowAiVersion] = useState(true);

  const toggleLayer = (id: string) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, visible: !l.visible } : l));
  };

  const setOpacity = (id: string, opacity: number) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, opacity } : l));
  };

  return (
    <div className="space-y-4">
      <div className="stat-card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-foreground">Tracing Layers</h3>
          <div className="flex items-center gap-1">
            <button onClick={() => setEditMode(!editMode)} className={cn("rounded px-2 py-1 text-[10px] font-medium transition-colors", editMode ? "bg-warning/10 text-warning" : "bg-secondary text-muted-foreground hover:text-foreground")}>
              {editMode ? "Editing" : "Edit Mode"}
            </button>
          </div>
        </div>

        <div className="space-y-1">
          {layers.map(layer => (
            <div key={layer.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-secondary/30 transition-colors">
              <button onClick={() => toggleLayer(layer.id)} className="shrink-0">
                {layer.visible ? <Eye className="h-3.5 w-3.5 text-foreground" /> : <EyeOff className="h-3.5 w-3.5 text-muted-foreground/40" />}
              </button>
              <div className="h-3 w-3 rounded-sm shrink-0" style={{ backgroundColor: layer.color, opacity: layer.opacity / 100 }} />
              <span className={cn("text-xs flex-1", layer.visible ? "text-foreground" : "text-muted-foreground/40")}>{layer.name}</span>
              {layer.visible && (
                <input type="range" min={10} max={100} value={layer.opacity} onChange={e => setOpacity(layer.id, Number(e.target.value))} className="w-14 h-0.5 accent-primary" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Version Compare */}
      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-3">Version Compare</h3>
        <div className="flex items-center gap-2 mb-3">
          <button onClick={() => setShowAiVersion(true)} className={cn("flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors", showAiVersion ? "bg-primary/10 text-primary border border-primary/20" : "border border-border text-muted-foreground hover:bg-secondary")}>
            <Brain className="h-3 w-3 mx-auto mb-1" /> AI Original
          </button>
          <button onClick={() => setShowAiVersion(false)} className={cn("flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors", !showAiVersion ? "bg-primary/10 text-primary border border-primary/20" : "border border-border text-muted-foreground hover:bg-secondary")}>
            <Crosshair className="h-3 w-3 mx-auto mb-1" /> Doctor Corrected
          </button>
        </div>
        <p className="text-[10px] text-muted-foreground">
          {showAiVersion ? "Viewing AI-generated tracing. Switch to see doctor corrections." : "Viewing doctor-corrected tracing. Switch to compare with AI version."}
        </p>
      </div>

      {/* Actions */}
      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-3">Tracing Actions</h3>
        <div className="space-y-2">
          <button className="w-full flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
            <Brain className="h-3.5 w-3.5 text-primary" /> Retry AI Tracing
          </button>
          <button className="w-full flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
            <Save className="h-3.5 w-3.5" /> Save Tracing Version
          </button>
          <button className="w-full flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
            <RotateCcw className="h-3.5 w-3.5" /> Reset Tracing
          </button>
        </div>
      </div>
    </div>
  );
}
