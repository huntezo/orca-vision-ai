/**
 * IMAGE CROP TOOL
 * Draw crop rectangle, zoom, rotate, reset, save in multiple formats.
 */
import { useState, useRef, useCallback, useEffect } from "react";
import { Upload, Crop, RotateCw, ZoomIn, ZoomOut, RotateCcw, Download, X, Maximize } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface CropRect {
  x: number; y: number; width: number; height: number;
}

export function ImageCropTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [crop, setCrop] = useState<CropRect | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [exportFormat, setExportFormat] = useState<"png" | "jpg" | "webp">("png");
  const containerRef = useRef<HTMLDivElement>(null);

  const loadImage = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImageSrc(ev.target?.result as string);
      setZoom(1); setRotation(0); setCrop(null);
      toast.success("Image loaded");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }, []);

  // Draw image on canvas
  useEffect(() => {
    if (!imageSrc || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      const container = containerRef.current;
      if (!container) return;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      drawCanvas(ctx, img, canvas.width, canvas.height);
    };
    img.src = imageSrc;
  }, [imageSrc, zoom, rotation]);

  const drawCanvas = useCallback((ctx: CanvasRenderingContext2D, img: HTMLImageElement, cw: number, ch: number) => {
    ctx.clearRect(0, 0, cw, ch);
    ctx.save();
    ctx.translate(cw / 2, ch / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(zoom, zoom);

    const scale = Math.min(cw / img.width, ch / img.height) * 0.9;
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();

    // Draw crop rectangle
    if (crop) {
      ctx.strokeStyle = "hsl(210 100% 50%)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 3]);
      ctx.strokeRect(crop.x, crop.y, crop.width, crop.height);
      ctx.setLineDash([]);
      // Dim outside crop
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(0, 0, cw, crop.y);
      ctx.fillRect(0, crop.y, crop.x, crop.height);
      ctx.fillRect(crop.x + crop.width, crop.y, cw - crop.x - crop.width, crop.height);
      ctx.fillRect(0, crop.y + crop.height, cw, ch - crop.y - crop.height);
      // Corner handles
      const handleSize = 8;
      ctx.fillStyle = "hsl(210 100% 50%)";
      [[crop.x, crop.y], [crop.x + crop.width, crop.y], [crop.x, crop.y + crop.height], [crop.x + crop.width, crop.y + crop.height]].forEach(([x, y]) => {
        ctx.fillRect(x - handleSize / 2, y - handleSize / 2, handleSize, handleSize);
      });
    }
  }, [zoom, rotation, crop]);

  // Redraw when crop changes
  useEffect(() => {
    if (!canvasRef.current || !imageRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (ctx) drawCanvas(ctx, imageRef.current, canvasRef.current.width, canvasRef.current.height);
  }, [crop, drawCanvas]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setStartPos({ x, y });
    setDrawing(true);
    setCrop(null);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing || !startPos) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCrop({
      x: Math.min(startPos.x, x), y: Math.min(startPos.y, y),
      width: Math.abs(x - startPos.x), height: Math.abs(y - startPos.y),
    });
  };

  const handleMouseUp = () => {
    setDrawing(false);
    setStartPos(null);
  };

  const resetAll = () => {
    setZoom(1); setRotation(0); setCrop(null);
    toast.info("Reset applied");
    if (canvasRef.current && imageRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      if (ctx) drawCanvas(ctx, imageRef.current, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const saveCropped = () => {
    if (!canvasRef.current || !imageRef.current) return;
    const srcCanvas = canvasRef.current;

    if (!crop || crop.width < 10 || crop.height < 10) {
      // Save full canvas
      const link = document.createElement("a");
      link.download = `cropped.${exportFormat === "jpg" ? "jpeg" : exportFormat}`;
      link.href = srcCanvas.toDataURL(`image/${exportFormat === "jpg" ? "jpeg" : exportFormat}`, 0.95);
      link.click();
      toast.success("Image saved");
      return;
    }

    // Extract crop region
    const cropCanvas = document.createElement("canvas");
    cropCanvas.width = crop.width;
    cropCanvas.height = crop.height;
    const cropCtx = cropCanvas.getContext("2d");
    if (!cropCtx) return;
    cropCtx.drawImage(srcCanvas, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);

    const link = document.createElement("a");
    link.download = `cropped.${exportFormat === "jpg" ? "jpeg" : exportFormat}`;
    link.href = cropCanvas.toDataURL(`image/${exportFormat === "jpg" ? "jpeg" : exportFormat}`, 0.95);
    link.click();
    toast.success("Cropped image saved");
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Canvas */}
        <div className="lg:col-span-3 stat-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Crop className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Image Crop Tool</h3>
            </div>
            {imageSrc && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Zoom: {Math.round(zoom * 100)}% | Rotation: {rotation}°</span>
                {crop && <span className="text-xs text-primary font-medium">{Math.round(crop.width)}×{Math.round(crop.height)}</span>}
              </div>
            )}
          </div>

          <div ref={containerRef} className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden" style={{ height: 500 }}>
            {imageSrc ? (
              <canvas ref={canvasRef} className="w-full h-full cursor-crosshair"
                onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} />
            ) : (
              <div className="flex items-center justify-center h-full text-center p-8">
                <div>
                  <Crop className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                  <h4 className="text-lg font-semibold text-muted-foreground mb-2">Image Crop Tool</h4>
                  <p className="text-sm text-muted-foreground mb-4">Load an image to crop, zoom, rotate, and export.</p>
                  <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground">
                    <Upload className="h-4 w-4" /> Upload Image
                    <input type="file" className="hidden" accept="image/*" onChange={loadImage} />
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          {!imageSrc ? (
            <div className="stat-card">
              <p className="text-xs text-muted-foreground">Upload an image to access crop tools.</p>
            </div>
          ) : (
            <>
              <div className="stat-card">
                <h3 className="text-sm font-semibold text-foreground mb-3">Transform</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Zoom: {Math.round(zoom * 100)}%</label>
                    <div className="flex items-center gap-2 mt-1">
                      <button onClick={() => setZoom(z => Math.max(0.25, z - 0.1))} className="rounded p-1.5 border border-border hover:bg-secondary"><ZoomOut className="h-3.5 w-3.5" /></button>
                      <input type="range" min={25} max={300} value={Math.round(zoom * 100)} onChange={e => setZoom(Number(e.target.value) / 100)} className="flex-1 accent-primary" />
                      <button onClick={() => setZoom(z => Math.min(3, z + 0.1))} className="rounded p-1.5 border border-border hover:bg-secondary"><ZoomIn className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Rotation: {rotation}°</label>
                    <div className="flex items-center gap-2 mt-1">
                      <button onClick={() => setRotation(r => r - 90)} className="rounded p-1.5 border border-border hover:bg-secondary"><RotateCcw className="h-3.5 w-3.5" /></button>
                      <input type="range" min={-180} max={180} value={rotation} onChange={e => setRotation(Number(e.target.value))} className="flex-1 accent-primary" />
                      <button onClick={() => setRotation(r => r + 90)} className="rounded p-1.5 border border-border hover:bg-secondary"><RotateCw className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                  <button onClick={resetAll} className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
                    <RotateCcw className="h-3.5 w-3.5" /> Reset All
                  </button>
                </div>
              </div>

              <div className="stat-card">
                <h3 className="text-sm font-semibold text-foreground mb-3">Export</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Format</label>
                    <select value={exportFormat} onChange={e => setExportFormat(e.target.value as any)}
                      className="w-full mt-1 rounded-lg border border-input bg-background px-3 py-2 text-sm">
                      <option value="png">PNG</option>
                      <option value="jpg">JPG / JPEG</option>
                      <option value="webp">WebP</option>
                    </select>
                  </div>
                  <button onClick={saveCropped}
                    className="w-full flex items-center justify-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                    <Download className="h-4 w-4" /> Save {crop ? "Cropped" : "Image"}
                  </button>
                </div>
              </div>

              <div className="stat-card">
                <h3 className="text-sm font-semibold text-foreground mb-3">Image</h3>
                <div className="space-y-2">
                  <label className="w-full cursor-pointer flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
                    <Upload className="h-3.5 w-3.5" /> Load New Image
                    <input type="file" className="hidden" accept="image/*" onChange={loadImage} />
                  </label>
                  {crop && (
                    <button onClick={() => setCrop(null)} className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
                      <X className="h-3.5 w-3.5" /> Clear Crop
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
