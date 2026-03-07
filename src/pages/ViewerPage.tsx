import { useState, useRef, useEffect, useCallback } from "react";
import {
  ZoomIn, ZoomOut, RotateCw, Move, Maximize, Sun, Contrast,
  MousePointer, Pencil, Ruler, Type, Undo, Redo, Trash2, Download,
  Save, Upload, Minus
} from "lucide-react";
import { cn } from "@/lib/utils";

type Tool = "select" | "point" | "line" | "angle" | "text" | "pan";

interface Annotation {
  id: string;
  type: "point" | "line" | "text";
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  label?: string;
  color: string;
}

export default function ViewerPage() {
  const [tool, setTool] = useState<Tool>("select");
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [imageLoaded, setImageLoaded] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const tools = [
    { id: "select" as Tool, icon: MousePointer, label: "Select" },
    { id: "point" as Tool, icon: Pencil, label: "Point" },
    { id: "line" as Tool, icon: Minus, label: "Line" },
    { id: "angle" as Tool, icon: Ruler, label: "Angle" },
    { id: "text" as Tool, icon: Type, label: "Text" },
    { id: "pan" as Tool, icon: Move, label: "Pan" },
  ];

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (tool === "point") {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setAnnotations((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, type: "point", x, y, color: "#0066CC", label: `P${prev.length + 1}` },
      ]);
    }
  }, [tool]);

  return (
    <div className="flex h-[calc(100vh-7rem)] gap-0 -m-6">
      {/* Left toolbar */}
      <div className="flex w-14 flex-col items-center gap-1 border-r viewer-panel p-2">
        {tools.map((t) => (
          <button
            key={t.id}
            onClick={() => setTool(t.id)}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
              tool === t.id
                ? "bg-viewer-accent/20 text-viewer-accent"
                : "text-viewer-fg/60 hover:text-viewer-fg hover:bg-viewer-border/50"
            )}
            title={t.label}
          >
            <t.icon className="h-4 w-4" />
          </button>
        ))}
        <div className="my-2 h-px w-8 bg-viewer-border" />
        <button onClick={() => setAnnotations([])} className="flex h-10 w-10 items-center justify-center rounded-lg text-viewer-fg/60 hover:text-destructive transition-colors" title="Clear All">
          <Trash2 className="h-4 w-4" />
        </button>
        <button className="flex h-10 w-10 items-center justify-center rounded-lg text-viewer-fg/60 hover:text-viewer-fg transition-colors" title="Save">
          <Save className="h-4 w-4" />
        </button>
        <button className="flex h-10 w-10 items-center justify-center rounded-lg text-viewer-fg/60 hover:text-viewer-fg transition-colors" title="Export">
          <Download className="h-4 w-4" />
        </button>
      </div>

      {/* Main viewer */}
      <div className="flex-1 flex flex-col viewer-mode">
        {/* Top controls */}
        <div className="flex items-center justify-between border-b viewer-panel px-4 py-2">
          <div className="flex items-center gap-2">
            <button onClick={() => setZoom(Math.max(25, zoom - 25))} className="rounded p-1.5 text-viewer-fg/60 hover:text-viewer-fg hover:bg-viewer-border/50 transition-colors"><ZoomOut className="h-4 w-4" /></button>
            <span className="text-xs font-medium text-viewer-fg w-12 text-center">{zoom}%</span>
            <button onClick={() => setZoom(Math.min(400, zoom + 25))} className="rounded p-1.5 text-viewer-fg/60 hover:text-viewer-fg hover:bg-viewer-border/50 transition-colors"><ZoomIn className="h-4 w-4" /></button>
            <div className="mx-2 h-4 w-px bg-viewer-border" />
            <button onClick={() => setRotation((r) => (r + 90) % 360)} className="rounded p-1.5 text-viewer-fg/60 hover:text-viewer-fg hover:bg-viewer-border/50 transition-colors"><RotateCw className="h-4 w-4" /></button>
            <button onClick={() => { setZoom(100); setRotation(0); setBrightness(100); setContrast(100); }} className="rounded p-1.5 text-viewer-fg/60 hover:text-viewer-fg hover:bg-viewer-border/50 transition-colors"><Maximize className="h-4 w-4" /></button>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Sun className="h-3.5 w-3.5 text-viewer-fg/60" />
              <input type="range" min={0} max={200} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-20 h-1 accent-viewer-accent" />
            </div>
            <div className="flex items-center gap-2">
              <Contrast className="h-3.5 w-3.5 text-viewer-fg/60" />
              <input type="range" min={0} max={200} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-20 h-1 accent-viewer-accent" />
            </div>
          </div>
        </div>

        {/* Canvas area */}
        <div
          className="flex-1 flex items-center justify-center overflow-hidden relative cursor-crosshair"
          onClick={handleCanvasClick}
        >
          {!imageLoaded ? (
            <div className="text-center">
              <label className="cursor-pointer group">
                <div className="rounded-2xl border-2 border-dashed border-viewer-border p-16 hover:border-viewer-accent/50 transition-colors">
                  <Upload className="h-12 w-12 mx-auto text-viewer-fg/30 group-hover:text-viewer-accent/60 transition-colors" />
                  <p className="mt-4 text-sm text-viewer-fg/50">Upload a radiographic image</p>
                  <p className="text-xs text-viewer-fg/30 mt-1">DICOM, PNG, JPG, WebP supported</p>
                </div>
                <input type="file" className="hidden" accept="image/*" onChange={() => setImageLoaded(true)} />
              </label>
            </div>
          ) : (
            <div
              className="relative"
              style={{
                transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                filter: `brightness(${brightness}%) contrast(${contrast}%)`,
                transition: "transform 0.2s, filter 0.1s",
              }}
            >
              <div className="w-[600px] h-[500px] bg-viewer-border/20 rounded flex items-center justify-center">
                <p className="text-viewer-fg/40 text-sm">Radiograph loaded</p>
              </div>
              {/* Annotations overlay */}
              {annotations.map((a) => (
                <div
                  key={a.id}
                  className="absolute"
                  style={{ left: a.x - 6, top: a.y - 6 }}
                >
                  <div className="h-3 w-3 rounded-full border-2 border-viewer-accent bg-viewer-accent/30" />
                  {a.label && (
                    <span className="absolute left-4 -top-1 text-[10px] font-medium text-viewer-accent whitespace-nowrap">{a.label}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right panel */}
      <div className="w-64 border-l viewer-panel overflow-y-auto">
        <div className="p-4 border-b border-viewer-border">
          <h3 className="text-xs font-semibold text-viewer-fg uppercase tracking-wider">Annotations</h3>
        </div>
        <div className="p-4">
          {annotations.length === 0 ? (
            <p className="text-xs text-viewer-fg/40">No annotations yet. Select a tool and click on the image.</p>
          ) : (
            <div className="space-y-2">
              {annotations.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-lg bg-viewer-border/30 px-3 py-2">
                  <div>
                    <p className="text-xs font-medium text-viewer-fg">{a.label}</p>
                    <p className="text-[10px] text-viewer-fg/50">({Math.round(a.x)}, {Math.round(a.y)})</p>
                  </div>
                  <button
                    onClick={() => setAnnotations((prev) => prev.filter((p) => p.id !== a.id))}
                    className="text-viewer-fg/40 hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="p-4 border-t border-viewer-border">
          <h3 className="text-xs font-semibold text-viewer-fg uppercase tracking-wider mb-3">Measurements</h3>
          <p className="text-xs text-viewer-fg/40">Run AI analysis to generate measurements.</p>
        </div>
      </div>
    </div>
  );
}
