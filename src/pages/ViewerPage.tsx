import { useState, useCallback, useEffect, useRef } from "react";
import {
  ZoomIn, ZoomOut, RotateCw, Move, Maximize, Sun, Contrast,
  MousePointer, Pencil, Ruler, Type, Undo, Redo, Trash2, Download,
  Save, Upload, Minus, FlipHorizontal, FlipVertical, Crosshair,
  Circle, Square, Triangle, ArrowUpRight, PenTool, Eraser,
  Image as ImageIcon, ChevronLeft, ChevronRight, Brain, CheckCircle,
  AlertTriangle, Eye, EyeOff, Layers, Grid3X3, Info, Palette,
  FileText, Printer, Share2, Settings, Clock, Columns, X, Link2, Unlink2, Keyboard
} from "lucide-react";
import { cn } from "@/lib/utils";
import { parseDicomFile, dicomToImageDataUrl, type DicomMetadata } from "@/lib/dicom-utils";
import { WindowLevelControls } from "@/components/viewer/WindowLevelControls";
import dicomParser from "dicom-parser";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

type Tool = "select" | "point" | "line" | "angle" | "text" | "pan" | "circle" | "rect" | "arrow" | "freehand" | "eraser" | "measure";

interface Annotation {
  id: string;
  type: "point" | "line" | "text" | "circle" | "rect" | "arrow" | "freehand";
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  label?: string;
  color: string;
  visible: boolean;
}

interface ImageSeries {
  id: string;
  name: string;
  type: string;
  date: string;
  count: number;
  thumbnail: string;
  active: boolean;
}

interface Measurement {
  name: string;
  value: number;
  unit: string;
  reference: string;
  status: "normal" | "warning" | "critical";
}

interface Landmark {
  name: string;
  x: number;
  y: number;
  confidence: number;
}

const mockSeries: ImageSeries[] = [
  { id: "S1", name: "Lateral Ceph", type: "lateral_ceph", date: "2026-03-07", count: 1, thumbnail: "", active: true },
  { id: "S2", name: "Frontal Ceph", type: "frontal_ceph", date: "2026-03-07", count: 1, thumbnail: "", active: false },
  { id: "S3", name: "Panoramic", type: "panoramic", date: "2026-03-05", count: 1, thumbnail: "", active: false },
  { id: "S4", name: "Periapical #14", type: "periapical", date: "2026-03-05", count: 3, thumbnail: "", active: false },
  { id: "S5", name: "CBCT Axial", type: "cbct", date: "2026-03-01", count: 128, thumbnail: "", active: false },
  { id: "S6", name: "CBCT Sagittal", type: "cbct", date: "2026-03-01", count: 128, thumbnail: "", active: false },
  { id: "S7", name: "Bitewing R", type: "bitewing", date: "2026-02-28", count: 1, thumbnail: "", active: false },
  { id: "S8", name: "Bitewing L", type: "bitewing", date: "2026-02-28", count: 1, thumbnail: "", active: false },
];

const mockMeasurements: Measurement[] = [
  { name: "SNA", value: 82.3, unit: "°", reference: "82 ± 2", status: "normal" },
  { name: "SNB", value: 79.2, unit: "°", reference: "80 ± 2", status: "normal" },
  { name: "ANB", value: 3.1, unit: "°", reference: "2 ± 2", status: "normal" },
  { name: "Facial Axis", value: 88.5, unit: "°", reference: "90 ± 3", status: "normal" },
  { name: "Mandibular Plane", value: 24.8, unit: "°", reference: "26 ± 4", status: "normal" },
  { name: "Jarabak Ratio", value: 64.8, unit: "%", reference: "62-65%", status: "normal" },
  { name: "FMA", value: 28.4, unit: "°", reference: "25 ± 3", status: "warning" },
  { name: "IMPA", value: 95.2, unit: "°", reference: "90 ± 5", status: "normal" },
  { name: "Interincisal", value: 128.5, unit: "°", reference: "130 ± 6", status: "normal" },
  { name: "U1 to NA", value: 4.2, unit: "mm", reference: "4 ± 1", status: "normal" },
];

const mockLandmarks: Landmark[] = [
  { name: "Sella (S)", x: 245, y: 148, confidence: 0.97 },
  { name: "Nasion (N)", x: 302, y: 128, confidence: 0.95 },
  { name: "A Point", x: 328, y: 218, confidence: 0.93 },
  { name: "B Point", x: 315, y: 298, confidence: 0.91 },
  { name: "Pogonion (Pg)", x: 310, y: 328, confidence: 0.96 },
  { name: "Menton (Me)", x: 298, y: 355, confidence: 0.94 },
  { name: "Gonion (Go)", x: 178, y: 318, confidence: 0.92 },
  { name: "Articulare (Ar)", x: 195, y: 155, confidence: 0.90 },
  { name: "Porion (Po)", x: 185, y: 168, confidence: 0.89 },
  { name: "Orbitale (Or)", x: 288, y: 178, confidence: 0.93 },
  { name: "ANS", x: 330, y: 228, confidence: 0.91 },
  { name: "PNS", x: 238, y: 228, confidence: 0.88 },
  { name: "U1 Tip", x: 322, y: 255, confidence: 0.94 },
  { name: "U1 Root", x: 310, y: 215, confidence: 0.90 },
  { name: "L1 Tip", x: 318, y: 272, confidence: 0.93 },
  { name: "L1 Root", x: 305, y: 310, confidence: 0.89 },
];

const measurementStatusStyles = {
  normal: { bg: "bg-green-500/10", text: "text-green-400", dot: "bg-green-400" },
  warning: { bg: "bg-amber-500/10", text: "text-amber-400", dot: "bg-amber-400" },
  critical: { bg: "bg-red-500/10", text: "text-red-400", dot: "bg-red-400" },
};

export default function ViewerPage() {
  const { t } = useLanguage();
  const [tool, setTool] = useState<Tool>("select");
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageSize, setImageSize] = useState({ width: 560, height: 460 });
  const [isDragging, setIsDragging] = useState(false);
  const [activeSeries, setActiveSeries] = useState("S1");
  const [seriesCollapsed, setSeriesCollapsed] = useState(false);
  const [rightPanel, setRightPanel] = useState<"measurements" | "annotations" | "ai" | "info">("measurements");
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [showMeasurementLines, setShowMeasurementLines] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [invertColors, setInvertColors] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [annotationColor, setAnnotationColor] = useState("#00AAFF");
  const [lineThickness, setLineThickness] = useState(2);
  const [undoStack, setUndoStack] = useState<Annotation[][]>([]);
  const [redoStack, setRedoStack] = useState<Annotation[][]>([]);
  const [sliceIndex, setSliceIndex] = useState(1);
  const [totalSlices] = useState(1);
  const [splitView, setSplitView] = useState(false);
  const [splitImageSrc, setSplitImageSrc] = useState<string | null>(null);
  const [splitImageSize, setSplitImageSize] = useState({ width: 560, height: 460 });
  const [splitImageLoaded, setSplitImageLoaded] = useState(false);
  const [splitZoom, setSplitZoom] = useState(100);
  const [splitBrightness, setSplitBrightness] = useState(100);
  const [splitContrast, setSplitContrast] = useState(100);
  const [splitIsDragging, setSplitIsDragging] = useState(false);
  const [activePane, setActivePane] = useState<"left" | "right">("left");
  const [syncPanes, setSyncPanes] = useState(true);
  const [dicomMetadata, setDicomMetadata] = useState<DicomMetadata | null>(null);
  const [dicomDataSet, setDicomDataSet] = useState<dicomParser.DataSet | null>(null);
  const [dicomWC, setDicomWC] = useState(0);
  const [dicomWW, setDicomWW] = useState(0);
  const [defaultDicomWC, setDefaultDicomWC] = useState(0);
  const [defaultDicomWW, setDefaultDicomWW] = useState(0);

  const handleZoom = useCallback((newZoom: number) => {
    setZoom(newZoom);
    if (splitView && syncPanes) setSplitZoom(newZoom);
  }, [splitView, syncPanes]);

  const handleSplitZoomSync = useCallback((newZoom: number) => {
    setSplitZoom(newZoom);
    if (splitView && syncPanes) setZoom(newZoom);
  }, [splitView, syncPanes]);

  const handleBrightness = useCallback((val: number) => {
    setBrightness(val);
    if (splitView && syncPanes) setSplitBrightness(val);
  }, [splitView, syncPanes]);

  const handleContrast = useCallback((val: number) => {
    setContrast(val);
    if (splitView && syncPanes) setSplitContrast(val);
  }, [splitView, syncPanes]);

  const handleSplitBrightness = useCallback((val: number) => {
    setSplitBrightness(val);
    if (splitView && syncPanes) setBrightness(val);
  }, [splitView, syncPanes]);

  const handleSplitContrast = useCallback((val: number) => {
    setSplitContrast(val);
    if (splitView && syncPanes) setContrast(val);
  }, [splitView, syncPanes]);

  const loadSplitImageFile = useCallback((file: File) => {
    const isDicom = file.name.toLowerCase().endsWith(".dcm") || file.type === "application/dicom";
    if (!isDicom && !file.type.startsWith("image/")) return;

    if (isDicom) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const { metadata, dataSet } = parseDicomFile(arrayBuffer);
          const dataUrl = dicomToImageDataUrl(dataSet, metadata);
          const img = new window.Image();
          img.onload = () => {
            const maxW = 600, maxH = 550;
            let w = img.width, h = img.height;
            if (w > maxW) { h = h * (maxW / w); w = maxW; }
            if (h > maxH) { w = w * (maxH / h); h = maxH; }
            setSplitImageSize({ width: Math.round(w), height: Math.round(h) });
            setSplitImageSrc(dataUrl);
            setSplitImageLoaded(true);
          };
          img.src = dataUrl;
        } catch (err) {
          console.error("Failed to parse DICOM for split pane:", err);
        }
      };
      reader.readAsArrayBuffer(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target?.result as string;
      const img = new window.Image();
      img.onload = () => {
        const maxW = 600, maxH = 550;
        let w = img.width, h = img.height;
        if (w > maxW) { h = h * (maxW / w); w = maxW; }
        if (h > maxH) { w = w * (maxH / h); h = maxH; }
        setSplitImageSize({ width: Math.round(w), height: Math.round(h) });
        setSplitImageSrc(src);
        setSplitImageLoaded(true);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleSplitDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSplitIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadSplitImageFile(file);
  }, [loadSplitImageFile]);

  const handleSplitFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadSplitImageFile(file);
  }, [loadSplitImageFile]);

  const loadImageFile = useCallback((file: File) => {
    const isDicom = file.name.toLowerCase().endsWith(".dcm") || file.type === "application/dicom";
    if (!isDicom && !file.type.startsWith("image/")) return;

    if (isDicom) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const { metadata, dataSet } = parseDicomFile(arrayBuffer);
          const dataUrl = dicomToImageDataUrl(dataSet, metadata);
          setDicomMetadata(metadata);
          setDicomDataSet(dataSet);
          // Store default WC/WW from file (or auto-calculated)
          const initialWC = metadata.windowCenter || 0;
          const initialWW = metadata.windowWidth || 0;
          setDicomWC(initialWC);
          setDicomWW(initialWW);
          setDefaultDicomWC(initialWC);
          setDefaultDicomWW(initialWW);
          const img = new window.Image();
          img.onload = () => {
            const maxW = 800, maxH = 650;
            let w = img.width, h = img.height;
            if (w > maxW) { h = h * (maxW / w); w = maxW; }
            if (h > maxH) { w = w * (maxH / h); h = maxH; }
            setImageSize({ width: Math.round(w), height: Math.round(h) });
            setImageSrc(dataUrl);
            setImageLoaded(true);
            setRightPanel("info");
          };
          img.src = dataUrl;
        } catch (err) {
          console.error("Failed to parse DICOM:", err);
        }
      };
      reader.readAsArrayBuffer(file);
      return;
    }

    setDicomMetadata(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target?.result as string;
      const img = new window.Image();
      img.onload = () => {
        const maxW = 800, maxH = 650;
        let w = img.width, h = img.height;
        if (w > maxW) { h = h * (maxW / w); w = maxW; }
        if (h > maxH) { w = w * (maxH / h); h = maxH; }
        setImageSize({ width: Math.round(w), height: Math.round(h) });
        setImageSrc(src);
        setImageLoaded(true);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadImageFile(file);
  }, [loadImageFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadImageFile(file);
  }, [loadImageFile]);

  const handleWindowLevelChange = useCallback((wc: number, ww: number) => {
    if (!dicomDataSet || !dicomMetadata) return;
    setDicomWC(wc);
    setDicomWW(ww);
    try {
      const dataUrl = dicomToImageDataUrl(dicomDataSet, dicomMetadata, wc || undefined, ww || undefined);
      const img = new window.Image();
      img.onload = () => {
        setImageSrc(dataUrl);
      };
      img.src = dataUrl;
    } catch (err) {
      console.error("Failed to re-render DICOM with new W/L:", err);
    }
  }, [dicomDataSet, dicomMetadata]);

  const toolGroups = [
    {
      label: "Select",
      tools: [
        { id: "select" as Tool, icon: MousePointer, label: "Select" },
        { id: "pan" as Tool, icon: Move, label: "Pan" },
      ],
    },
    {
      label: "Annotate",
      tools: [
        { id: "point" as Tool, icon: Crosshair, label: "Point Marker" },
        { id: "line" as Tool, icon: Minus, label: "Line" },
        { id: "arrow" as Tool, icon: ArrowUpRight, label: "Arrow" },
        { id: "freehand" as Tool, icon: PenTool, label: "Freehand" },
      ],
    },
    {
      label: "Shapes",
      tools: [
        { id: "circle" as Tool, icon: Circle, label: "Circle / Ellipse" },
        { id: "rect" as Tool, icon: Square, label: "Rectangle" },
      ],
    },
    {
      label: "Measure",
      tools: [
        { id: "measure" as Tool, icon: Ruler, label: "Distance" },
        { id: "angle" as Tool, icon: Triangle, label: "Angle" },
      ],
    },
    {
      label: "Text",
      tools: [
        { id: "text" as Tool, icon: Type, label: "Text Label" },
      ],
    },
  ];

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (tool === "point" || tool === "line" || tool === "circle" || tool === "rect" || tool === "arrow" || tool === "text" || tool === "measure") {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setUndoStack((prev) => [...prev, annotations]);
      setRedoStack([]);
      setAnnotations((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, type: tool === "measure" ? "line" : tool === "arrow" ? "line" : tool as Annotation["type"], x, y, color: annotationColor, label: `${tool.charAt(0).toUpperCase()}${prev.length + 1}`, visible: true },
      ]);
    }
  }, [tool, annotations, annotationColor]);

  const handleUndo = () => {
    if (undoStack.length > 0) {
      setRedoStack((prev) => [...prev, annotations]);
      setAnnotations(undoStack[undoStack.length - 1]);
      setUndoStack((prev) => prev.slice(0, -1));
    }
  };

  const handleRedo = () => {
    if (redoStack.length > 0) {
      setUndoStack((prev) => [...prev, annotations]);
      setAnnotations(redoStack[redoStack.length - 1]);
      setRedoStack((prev) => prev.slice(0, -1));
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const toolMap: Record<string, Tool> = {
      "1": "select", "2": "pan", "3": "point", "4": "line",
      "5": "arrow", "6": "freehand", "7": "circle", "8": "rect",
      "9": "measure", "0": "angle",
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          handleZoom(Math.min(400, zoom + 25));
          break;
        case "ArrowDown":
          e.preventDefault();
          handleZoom(Math.max(25, zoom - 25));
          break;
        case "ArrowRight":
          e.preventDefault();
          handleBrightness(Math.min(200, brightness + 10));
          break;
        case "ArrowLeft":
          e.preventDefault();
          handleBrightness(Math.max(0, brightness - 10));
          break;
        case "r":
        case "R":
          setRotation((r) => (r + 90) % 360);
          break;
        case "g":
        case "G":
          setShowGrid((v) => !v);
          break;
        case " ":
          e.preventDefault();
          setTool((t) => t === "pan" ? "select" : "pan");
          break;
        case "l":
        case "L":
          setShowLandmarks((v) => !v);
          break;
        case "m":
        case "M":
          setShowMeasurementLines((v) => !v);
          break;
        case "i":
        case "I":
          setInvertColors((v) => !v);
          break;
        case "z":
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (e.shiftKey) handleRedo();
            else handleUndo();
          }
          break;
        case "?":
          setShowShortcuts((v) => !v);
          break;
        case "Escape":
          setShowShortcuts(false);
          setTool("select");
          break;
        default:
          if (toolMap[e.key]) {
            setTool(toolMap[e.key]);
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [zoom, brightness, handleZoom, handleBrightness, handleUndo, handleRedo]);

  const patientInfo = {
    name: "Sarah Johnson",
    id: "P-1001",
    dob: "1998-04-12",
    gender: "Female",
    study: "Lateral Cephalometric",
    date: "2026-03-07",
    physician: "Dr. Ahmad Hassan",
    institution: "ORCA Dental Clinic",
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] -m-6 viewer-mode select-none">
      {/* ═══ TOP HEADER BAR ═══ */}
      <div className="flex items-center justify-between border-b border-[hsl(var(--viewer-border))] bg-[hsl(var(--viewer-panel))] px-3 py-1.5 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-semibold text-[hsl(var(--viewer-fg))]">{patientInfo.name}</span>
          <span className="text-[10px] text-[hsl(var(--viewer-fg))]/50">ID: {patientInfo.id}</span>
          <span className="h-3 w-px bg-[hsl(var(--viewer-border))]" />
          <span className="text-[10px] text-[hsl(var(--viewer-fg))]/50">{patientInfo.study}</span>
          <span className="text-[10px] text-[hsl(var(--viewer-fg))]/50">{patientInfo.date}</span>
        </div>
        <div className="flex items-center gap-1">
          {/* Zoom controls */}
          <button onClick={() => handleZoom(Math.max(25, zoom - 25))} className="rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30 transition-colors"><ZoomOut className="h-3.5 w-3.5" /></button>
          <span className="text-[10px] font-mono font-medium text-[hsl(var(--viewer-fg))] w-10 text-center">{zoom}%</span>
          <button onClick={() => handleZoom(Math.min(400, zoom + 25))} className="rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30 transition-colors"><ZoomIn className="h-3.5 w-3.5" /></button>
          <span className="mx-1 h-3.5 w-px bg-[hsl(var(--viewer-border))]" />
          <button onClick={() => setRotation((r) => (r + 90) % 360)} className="rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30 transition-colors" title="Rotate"><RotateCw className="h-3.5 w-3.5" /></button>
          <button onClick={() => setInvertColors(!invertColors)} className={cn("rounded p-1 transition-colors", invertColors ? "text-[hsl(var(--viewer-accent))] bg-[hsl(var(--viewer-accent))]/10" : "text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30")} title="Invert"><FlipVertical className="h-3.5 w-3.5" /></button>
          <button onClick={() => { handleZoom(100); setRotation(0); handleBrightness(100); handleContrast(100); setInvertColors(false); }} className="rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30 transition-colors" title="Reset"><Maximize className="h-3.5 w-3.5" /></button>
          <span className="mx-1 h-3.5 w-px bg-[hsl(var(--viewer-border))]" />
          {/* Window / Level */}
          <Sun className="h-3 w-3 text-[hsl(var(--viewer-fg))]/40" />
          <input type="range" min={0} max={200} value={brightness} onChange={(e) => handleBrightness(Number(e.target.value))} className="w-16 h-0.5 accent-[hsl(var(--viewer-accent))]" />
          <Contrast className="h-3 w-3 text-[hsl(var(--viewer-fg))]/40 ml-2" />
          <input type="range" min={0} max={200} value={contrast} onChange={(e) => handleContrast(Number(e.target.value))} className="w-16 h-0.5 accent-[hsl(var(--viewer-accent))]" />
          {/* DICOM Window/Level presets */}
          <WindowLevelControls
            windowCenter={dicomWC}
            windowWidth={dicomWW}
            defaultWC={defaultDicomWC}
            defaultWW={defaultDicomWW}
            onWindowChange={handleWindowLevelChange}
            isDicom={!!dicomDataSet}
          />
          <span className="mx-1 h-3.5 w-px bg-[hsl(var(--viewer-border))]" />
          {/* Toggle overlays */}
          <button onClick={() => setShowLandmarks(!showLandmarks)} className={cn("rounded p-1 transition-colors", showLandmarks ? "text-[hsl(var(--viewer-accent))]" : "text-[hsl(var(--viewer-fg))]/30")} title="Landmarks">
            <Crosshair className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => setShowMeasurementLines(!showMeasurementLines)} className={cn("rounded p-1 transition-colors", showMeasurementLines ? "text-[hsl(var(--viewer-accent))]" : "text-[hsl(var(--viewer-fg))]/30")} title="Measurements">
            <Ruler className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => setShowGrid(!showGrid)} className={cn("rounded p-1 transition-colors", showGrid ? "text-[hsl(var(--viewer-accent))]" : "text-[hsl(var(--viewer-fg))]/30")} title="Grid">
            <Grid3X3 className="h-3.5 w-3.5" />
          </button>
          <span className="mx-1 h-3.5 w-px bg-[hsl(var(--viewer-border))]" />
          {/* Split view toggle */}
          <button onClick={() => setSplitView(!splitView)} className={cn("rounded p-1 transition-colors", splitView ? "text-[hsl(var(--viewer-accent))] bg-[hsl(var(--viewer-accent))]/10" : "text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30")} title="Split View">
            <Columns className="h-3.5 w-3.5" />
          </button>
          {splitView && (
            <button onClick={() => setSyncPanes(!syncPanes)} className={cn("rounded p-1 transition-colors", syncPanes ? "text-[hsl(var(--viewer-accent))] bg-[hsl(var(--viewer-accent))]/10" : "text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30")} title={syncPanes ? "Unsync panes" : "Sync panes"}>
              {syncPanes ? <Link2 className="h-3.5 w-3.5" /> : <Unlink2 className="h-3.5 w-3.5" />}
            </button>
          )}
          <span className="mx-1 h-3.5 w-px bg-[hsl(var(--viewer-border))]" />
          {/* Actions */}
          <button onClick={() => {
            if (!imageSrc) { toast.error("No image loaded to export"); return; }
            const a = document.createElement("a");
            a.href = imageSrc;
            a.download = `${patientInfo.name.replace(/\s/g, "_")}_${patientInfo.study.replace(/\s/g, "_")}.png`;
            a.click();
            toast.success("Image exported");
          }} className="rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30 transition-colors" title="Export"><Download className="h-3.5 w-3.5" /></button>
          <button onClick={() => {
            if (!imageSrc) { toast.error("No image loaded to print"); return; }
            const w = window.open("", "_blank");
            if (w) {
              w.document.write(`<html><head><title>Print - ${patientInfo.name}</title></head><body style="margin:0;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#000"><img src="${imageSrc}" style="max-width:100%;max-height:100vh;object-fit:contain" /></body></html>`);
              w.document.close();
              w.onload = () => { w.print(); };
            }
          }} className="rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30 transition-colors" title="Print"><Printer className="h-3.5 w-3.5" /></button>
          <button onClick={async () => {
            if (!imageSrc) { toast.error("No image loaded to share"); return; }
            if (navigator.share) {
              try {
                const res = await fetch(imageSrc);
                const blob = await res.blob();
                const file = new File([blob], "radiograph.png", { type: blob.type });
                await navigator.share({ title: `${patientInfo.name} - ${patientInfo.study}`, files: [file] });
              } catch { toast.info("Share cancelled"); }
            } else {
              await navigator.clipboard.writeText(window.location.href);
              toast.success("Link copied to clipboard");
            }
          }} className="rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30 transition-colors" title="Share"><Share2 className="h-3.5 w-3.5" /></button>
        </div>
      </div>

      {/* ═══ MAIN CONTENT AREA ═══ */}
      <div className="flex flex-1 overflow-hidden">
        {/* ═══ LEFT: IMAGE SERIES PANEL ═══ */}
        <div className={cn("shrink-0 border-r border-[hsl(var(--viewer-border))] bg-[hsl(var(--viewer-panel))] flex flex-col transition-all duration-200", seriesCollapsed ? "w-10" : "w-48")}>
          <div className="flex items-center justify-between px-2 py-2 border-b border-[hsl(var(--viewer-border))]">
            {!seriesCollapsed && <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">Series</span>}
            <button onClick={() => setSeriesCollapsed(!seriesCollapsed)} className="rounded p-0.5 text-[hsl(var(--viewer-fg))]/40 hover:text-[hsl(var(--viewer-fg))] transition-colors">
              {seriesCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-1">
            {mockSeries.map((series) => (
              <button
                key={series.id}
                onClick={() => setActiveSeries(series.id)}
                className={cn(
                  "w-full text-left transition-colors",
                  seriesCollapsed ? "p-1.5 flex justify-center" : "px-2 py-1.5",
                  activeSeries === series.id
                    ? "bg-[hsl(var(--viewer-accent))]/10 border-l-2 border-l-[hsl(var(--viewer-accent))]"
                    : "hover:bg-[hsl(var(--viewer-border))]/20 border-l-2 border-l-transparent"
                )}
              >
                {seriesCollapsed ? (
                  <div className={cn("w-6 h-6 rounded bg-[hsl(var(--viewer-border))]/40 flex items-center justify-center", activeSeries === series.id && "ring-1 ring-[hsl(var(--viewer-accent))]")}>
                    <ImageIcon className="h-3 w-3 text-[hsl(var(--viewer-fg))]/50" />
                  </div>
                ) : (
                  <div className="flex items-start gap-2">
                    <div className={cn("w-10 h-10 shrink-0 rounded bg-[hsl(var(--viewer-border))]/30 flex items-center justify-center", activeSeries === series.id && "ring-1 ring-[hsl(var(--viewer-accent))]")}>
                      <ImageIcon className="h-4 w-4 text-[hsl(var(--viewer-fg))]/40" />
                    </div>
                    <div className="min-w-0">
                      <p className={cn("text-[10px] font-medium truncate", activeSeries === series.id ? "text-[hsl(var(--viewer-accent))]" : "text-[hsl(var(--viewer-fg))]")}>{series.name}</p>
                      <p className="text-[9px] text-[hsl(var(--viewer-fg))]/40">{series.date}</p>
                      <p className="text-[9px] text-[hsl(var(--viewer-fg))]/30">{series.count} {series.count > 1 ? "slices" : "image"}</p>
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Slice navigator */}
          {!seriesCollapsed && totalSlices > 1 && (
            <div className="px-2 py-2 border-t border-[hsl(var(--viewer-border))]">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] text-[hsl(var(--viewer-fg))]/40">Slice</span>
                <span className="text-[9px] font-mono text-[hsl(var(--viewer-fg))]">{sliceIndex}/{totalSlices}</span>
              </div>
              <input type="range" min={1} max={totalSlices} value={sliceIndex} onChange={(e) => setSliceIndex(Number(e.target.value))} className="w-full h-0.5 accent-[hsl(var(--viewer-accent))]" />
            </div>
          )}
        </div>

        {/* ═══ CENTER: VIEWER CANVAS ═══ */}
        <div className={cn("flex-1 flex relative", splitView ? "flex-row" : "flex-col")}>
          {/* ── PRIMARY PANE ── */}
          <div
            className={cn(
              "flex flex-col relative bg-[hsl(var(--viewer-bg))]",
              splitView ? "flex-1 border-r border-[hsl(var(--viewer-border))]" : "flex-1"
            )}
            onClick={() => setActivePane("left")}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {/* Active pane indicator */}
            {splitView && (
              <div className={cn(
                "absolute top-0 left-0 right-0 h-0.5 z-20 transition-colors",
                activePane === "left" ? "bg-[hsl(var(--viewer-accent))]" : "bg-transparent"
              )} />
            )}
            {splitView && (
              <div className="absolute top-2 left-2 z-20 text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-[hsl(var(--viewer-panel))]/80 text-[hsl(var(--viewer-fg))]/50">
                Primary
              </div>
            )}

            {/* Drag overlay */}
            {isDragging && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-[hsl(var(--viewer-bg))]/90 border-2 border-dashed border-[hsl(var(--viewer-accent))] m-4 rounded-lg pointer-events-none">
                <div className="text-center">
                  <Upload className="h-10 w-10 mx-auto mb-2 text-[hsl(var(--viewer-accent))]" />
                  <p className="text-sm font-medium text-[hsl(var(--viewer-accent))]">Drop image to load</p>
                  <p className="text-[10px] text-[hsl(var(--viewer-fg))]/40 mt-1">JPEG, PNG, BMP, TIFF supported</p>
                </div>
              </div>
            )}

            {/* Canvas */}
            <div
              className="flex-1 flex items-center justify-center overflow-hidden relative"
              style={{ cursor: tool === "pan" ? "grab" : tool === "select" ? "default" : "crosshair" }}
              onClick={handleCanvasClick}
            >
              {showGrid && (
                <div className="absolute inset-0 pointer-events-none" style={{
                  backgroundImage: `linear-gradient(hsl(var(--viewer-border) / 0.15) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--viewer-border) / 0.15) 1px, transparent 1px)`,
                  backgroundSize: "50px 50px",
                }} />
              )}

              {!imageLoaded ? (
                <div className="flex flex-col items-center justify-center text-center p-8">
                  <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-[hsl(var(--viewer-border))] flex items-center justify-center mb-4 hover:border-[hsl(var(--viewer-accent))] transition-colors">
                    <Upload className="h-8 w-8 text-[hsl(var(--viewer-fg))]/20" />
                  </div>
                  <p className="text-sm font-medium text-[hsl(var(--viewer-fg))]/50 mb-1">No image loaded</p>
                  <p className="text-[11px] text-[hsl(var(--viewer-fg))]/30 mb-4 max-w-[280px]">
                    Drag and drop a radiograph image here, or click to browse
                  </p>
                  <label className="cursor-pointer px-4 py-1.5 rounded-md text-[11px] font-medium bg-[hsl(var(--viewer-accent))]/10 text-[hsl(var(--viewer-accent))] hover:bg-[hsl(var(--viewer-accent))]/20 transition-colors">
                    Browse Files
                    <input type="file" accept="image/*,.dcm" className="hidden" onChange={handleFileInput} />
                  </label>
                </div>
              ) : (
                <div
                  className="relative"
                  style={{
                    transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                    filter: `brightness(${brightness}%) contrast(${contrast}%) ${invertColors ? "invert(1)" : ""}`,
                    transition: "transform 0.2s ease, filter 0.15s ease",
                  }}
                >
                  <div className="rounded-sm overflow-hidden relative" style={{ width: splitView ? imageSize.width * 0.75 : imageSize.width, height: splitView ? imageSize.height * 0.75 : imageSize.height }}>
                    {imageSrc ? (
                      <img src={imageSrc} alt="Radiograph" className="absolute inset-0 w-full h-full object-contain" draggable={false} />
                    ) : (
                      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 55% 45%, hsl(var(--viewer-border) / 0.35) 0%, hsl(var(--viewer-bg)) 100%)" }}>
                        <svg viewBox="0 0 560 460" className="absolute inset-0 w-full h-full opacity-20">
                          <ellipse cx="280" cy="200" rx="140" ry="180" fill="none" stroke="hsl(var(--viewer-fg))" strokeWidth="0.5" opacity="0.3" />
                          <ellipse cx="300" cy="180" rx="60" ry="80" fill="none" stroke="hsl(var(--viewer-fg))" strokeWidth="0.3" opacity="0.2" />
                          <path d="M 240 220 Q 280 380 320 340 Q 350 310 300 220" fill="none" stroke="hsl(var(--viewer-fg))" strokeWidth="0.4" opacity="0.25" />
                          <line x1="200" y1="200" x2="350" y2="200" stroke="hsl(var(--viewer-fg))" strokeWidth="0.3" opacity="0.15" />
                        </svg>
                      </div>
                    )}

                    {showLandmarks && mockLandmarks.map((lm) => (
                      <div key={lm.name} className="absolute" style={{ left: lm.x - 4, top: lm.y - 4 }}>
                        <div className="h-2 w-2 rounded-full bg-[hsl(var(--viewer-accent))] ring-2 ring-[hsl(var(--viewer-accent))]/30 shadow-[0_0_6px_hsl(var(--viewer-accent)/0.4)]" />
                        <span className="absolute left-3 -top-0.5 text-[8px] font-medium text-[hsl(var(--viewer-accent))] whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">{lm.name}</span>
                      </div>
                    ))}

                    {showMeasurementLines && (
                      <svg viewBox="0 0 560 460" className="absolute inset-0 w-full h-full pointer-events-none">
                        <line x1="245" y1="148" x2="302" y2="128" stroke="hsl(var(--viewer-accent))" strokeWidth="1" opacity="0.5" strokeDasharray="4 2" />
                        <line x1="302" y1="128" x2="328" y2="218" stroke="#FFA500" strokeWidth="1" opacity="0.4" strokeDasharray="4 2" />
                        <line x1="302" y1="128" x2="315" y2="298" stroke="#FFA500" strokeWidth="1" opacity="0.4" strokeDasharray="4 2" />
                        <line x1="178" y1="318" x2="298" y2="355" stroke="#00FF88" strokeWidth="1" opacity="0.4" strokeDasharray="4 2" />
                        <line x1="195" y1="155" x2="178" y2="318" stroke="#00FF88" strokeWidth="1" opacity="0.4" strokeDasharray="4 2" />
                      </svg>
                    )}

                    {annotations.filter(a => a.visible).map((a) => (
                      <div key={a.id} className="absolute" style={{ left: a.x - 5, top: a.y - 5 }}>
                        <div className="h-2.5 w-2.5 rounded-full border-2 shadow-[0_0_4px_rgba(0,170,255,0.5)]" style={{ borderColor: a.color, backgroundColor: `${a.color}33` }} />
                        {a.label && <span className="absolute left-4 -top-0.5 text-[8px] font-medium whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" style={{ color: a.color }}>{a.label}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Corner info overlays */}
              <div className="absolute top-3 left-3 text-[9px] font-mono text-[hsl(var(--viewer-fg))]/30 space-y-0.5 pointer-events-none" style={{ top: splitView ? "1.75rem" : "0.75rem" }}>
                <div>{dicomMetadata?.patientName || patientInfo.name}</div>
                <div>ID: {dicomMetadata?.patientId || patientInfo.id}</div>
                <div>{dicomMetadata?.studyDescription || patientInfo.study}</div>
                {dicomMetadata && <div>{dicomMetadata.modality} • {dicomMetadata.columns}×{dicomMetadata.rows}</div>}
              </div>
              <div className="absolute top-3 right-3 text-[9px] font-mono text-[hsl(var(--viewer-fg))]/30 text-right space-y-0.5 pointer-events-none">
                <div>{dicomMetadata?.studyDate || patientInfo.date}</div>
                <div>{dicomMetadata?.institution || patientInfo.institution}</div>
                <div>W:{brightness} L:{contrast}</div>
              </div>
              <div className="absolute bottom-3 left-3 text-[9px] font-mono text-[hsl(var(--viewer-fg))]/30 pointer-events-none">
                Zoom: {zoom}% | Rot: {rotation}°
              </div>
              <div className="absolute bottom-3 right-3 text-[9px] font-mono text-[hsl(var(--viewer-fg))]/30 pointer-events-none">
                Slice: {sliceIndex}/{totalSlices}
              </div>
            </div>
          </div>

          {/* ── SPLIT VIEW: SECONDARY PANE ── */}
          {splitView && (
            <div
              className="flex-1 flex flex-col relative bg-[hsl(var(--viewer-bg))]"
              onClick={() => setActivePane("right")}
              onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setSplitIsDragging(true); }}
              onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setSplitIsDragging(false); }}
              onDrop={handleSplitDrop}
            >
              {/* Active pane indicator */}
              <div className={cn(
                "absolute top-0 left-0 right-0 h-0.5 z-20 transition-colors",
                activePane === "right" ? "bg-[hsl(var(--viewer-accent))]" : "bg-transparent"
              )} />
              <div className="absolute top-2 left-2 z-20 flex items-center gap-2">
                <span className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-[hsl(var(--viewer-panel))]/80 text-[hsl(var(--viewer-fg))]/50">
                  Comparison
                </span>
                {splitImageLoaded && (
                  <button
                    onClick={(e) => { e.stopPropagation(); setSplitImageSrc(null); setSplitImageLoaded(false); }}
                    className="p-0.5 rounded bg-[hsl(var(--viewer-panel))]/80 text-[hsl(var(--viewer-fg))]/40 hover:text-[hsl(var(--viewer-fg))] transition-colors"
                    title="Clear comparison image"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              {/* Split pane controls */}
              <div className="absolute top-2 right-2 z-20 flex items-center gap-1">
                <button onClick={() => handleSplitZoomSync(Math.max(25, splitZoom - 25))} className="rounded p-0.5 bg-[hsl(var(--viewer-panel))]/80 text-[hsl(var(--viewer-fg))]/40 hover:text-[hsl(var(--viewer-fg))] transition-colors"><ZoomOut className="h-3 w-3" /></button>
                <span className="text-[9px] font-mono text-[hsl(var(--viewer-fg))]/50 w-8 text-center">{splitZoom}%</span>
                <button onClick={() => handleSplitZoomSync(Math.min(400, splitZoom + 25))} className="rounded p-0.5 bg-[hsl(var(--viewer-panel))]/80 text-[hsl(var(--viewer-fg))]/40 hover:text-[hsl(var(--viewer-fg))] transition-colors"><ZoomIn className="h-3 w-3" /></button>
              </div>

              {/* Drag overlay */}
              {splitIsDragging && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-[hsl(var(--viewer-bg))]/90 border-2 border-dashed border-[hsl(var(--viewer-accent))] m-4 rounded-lg pointer-events-none">
                  <div className="text-center">
                    <Upload className="h-10 w-10 mx-auto mb-2 text-[hsl(var(--viewer-accent))]" />
                    <p className="text-sm font-medium text-[hsl(var(--viewer-accent))]">Drop comparison image</p>
                  </div>
                </div>
              )}

              {/* Split canvas */}
              <div className="flex-1 flex items-center justify-center overflow-hidden relative">
                {!splitImageLoaded ? (
                  <div className="flex flex-col items-center justify-center text-center p-8">
                    <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-[hsl(var(--viewer-border))] flex items-center justify-center mb-3 hover:border-[hsl(var(--viewer-accent))] transition-colors">
                      <Upload className="h-6 w-6 text-[hsl(var(--viewer-fg))]/20" />
                    </div>
                    <p className="text-xs font-medium text-[hsl(var(--viewer-fg))]/50 mb-1">Drop comparison image</p>
                    <p className="text-[10px] text-[hsl(var(--viewer-fg))]/30 mb-3 max-w-[220px]">
                      Load a second image to compare side-by-side
                    </p>
                    <label className="cursor-pointer px-3 py-1 rounded-md text-[10px] font-medium bg-[hsl(var(--viewer-accent))]/10 text-[hsl(var(--viewer-accent))] hover:bg-[hsl(var(--viewer-accent))]/20 transition-colors">
                      Browse Files
                      <input type="file" accept="image/*,.dcm" className="hidden" onChange={handleSplitFileInput} />
                    </label>
                  </div>
                ) : (
                  <div
                    className="relative"
                    style={{
                      transform: `scale(${splitZoom / 100})`,
                      filter: `brightness(${splitBrightness}%) contrast(${splitContrast}%)`,
                      transition: "transform 0.2s ease, filter 0.15s ease",
                    }}
                  >
                    <div className="rounded-sm overflow-hidden relative" style={{ width: splitImageSize.width * 0.75, height: splitImageSize.height * 0.75 }}>
                      <img src={splitImageSrc!} alt="Comparison" className="absolute inset-0 w-full h-full object-contain" draggable={false} />
                    </div>
                  </div>
                )}

                {/* Split pane bottom controls */}
                {splitImageLoaded && (
                  <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 pointer-events-auto">
                    <Sun className="h-2.5 w-2.5 text-[hsl(var(--viewer-fg))]/30 shrink-0" />
                    <input type="range" min={0} max={200} value={splitBrightness} onChange={(e) => handleSplitBrightness(Number(e.target.value))} className="flex-1 h-0.5 accent-[hsl(var(--viewer-accent))]" />
                    <Contrast className="h-2.5 w-2.5 text-[hsl(var(--viewer-fg))]/30 shrink-0" />
                    <input type="range" min={0} max={200} value={splitContrast} onChange={(e) => handleSplitContrast(Number(e.target.value))} className="flex-1 h-0.5 accent-[hsl(var(--viewer-accent))]" />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ═══ RIGHT: MEASUREMENTS & AI RESULTS PANEL ═══ */}
        <div className="w-72 shrink-0 border-l border-[hsl(var(--viewer-border))] bg-[hsl(var(--viewer-panel))] flex flex-col overflow-hidden">
          {/* Panel tabs */}
          <div className="flex border-b border-[hsl(var(--viewer-border))] shrink-0">
            {[
              { id: "measurements" as const, icon: Ruler, label: "Measurements" },
              { id: "annotations" as const, icon: Layers, label: "Annotations" },
              { id: "ai" as const, icon: Brain, label: "AI" },
              { id: "info" as const, icon: Info, label: "Info" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setRightPanel(tab.id)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-2 text-[9px] font-semibold uppercase tracking-wider border-b-2 transition-colors",
                  rightPanel === tab.id
                    ? "border-[hsl(var(--viewer-accent))] text-[hsl(var(--viewer-accent))]"
                    : "border-transparent text-[hsl(var(--viewer-fg))]/40 hover:text-[hsl(var(--viewer-fg))]/70"
                )}
              >
                <tab.icon className="h-3 w-3" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Panel content */}
          <div className="flex-1 overflow-y-auto">
            {/* MEASUREMENTS PANEL */}
            {rightPanel === "measurements" && (
              <div className="p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">Cephalometric</span>
                  <span className="text-[9px] text-[hsl(var(--viewer-fg))]/30">{mockMeasurements.length} values</span>
                </div>
                <div className="space-y-1">
                  {mockMeasurements.map((m) => {
                    const ms = measurementStatusStyles[m.status];
                    return (
                      <div key={m.name} className={cn("flex items-center justify-between rounded-md px-2.5 py-1.5", ms.bg)}>
                        <div className="flex items-center gap-2">
                          <div className={cn("h-1.5 w-1.5 rounded-full", ms.dot)} />
                          <span className="text-[10px] font-medium text-[hsl(var(--viewer-fg))]">{m.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={cn("text-[11px] font-bold", ms.text)}>{m.value}{m.unit}</span>
                          <span className="text-[8px] text-[hsl(var(--viewer-fg))]/30">{m.reference}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-[hsl(var(--viewer-border))] pt-3">
                  <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">Summary</span>
                  <p className="mt-1.5 text-[10px] text-[hsl(var(--viewer-fg))]/70 leading-relaxed">
                    Mild skeletal Class II pattern. SNA within normal limits. SNB slightly reduced. Balanced vertical proportions with Jarabak ratio of 64.8%.
                  </p>
                </div>

                <div className="border-t border-[hsl(var(--viewer-border))] pt-3">
                  <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">Jarabak Analysis</span>
                  <div className="mt-2 rounded-md bg-[hsl(var(--viewer-border))]/20 p-3">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-[hsl(var(--viewer-fg))]/60">Posterior Height</span>
                      <span className="font-mono font-medium text-[hsl(var(--viewer-fg))]">77.4mm</span>
                    </div>
                    <div className="flex justify-between text-[10px] mt-1">
                      <span className="text-[hsl(var(--viewer-fg))]/60">Anterior Height</span>
                      <span className="font-mono font-medium text-[hsl(var(--viewer-fg))]">119.4mm</span>
                    </div>
                    <div className="h-px bg-[hsl(var(--viewer-border))] my-2" />
                    <div className="flex justify-between text-[10px]">
                      <span className="text-[hsl(var(--viewer-fg))]/60">Jarabak Ratio</span>
                      <span className="font-mono font-bold text-green-400">64.8%</span>
                    </div>
                    <p className="mt-1.5 text-[9px] text-[hsl(var(--viewer-fg))]/40">Normal range: 62-65% (balanced growth pattern)</p>
                  </div>
                </div>
              </div>
            )}

            {/* ANNOTATIONS PANEL */}
            {rightPanel === "annotations" && (
              <div className="p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">Annotations</span>
                  <span className="text-[9px] text-[hsl(var(--viewer-fg))]/30">{annotations.length}</span>
                </div>
                {annotations.length === 0 ? (
                  <div className="rounded-md bg-[hsl(var(--viewer-border))]/15 p-4 text-center">
                    <Crosshair className="h-6 w-6 mx-auto text-[hsl(var(--viewer-fg))]/20 mb-2" />
                    <p className="text-[10px] text-[hsl(var(--viewer-fg))]/40">No annotations yet</p>
                    <p className="text-[9px] text-[hsl(var(--viewer-fg))]/25 mt-0.5">Select a tool below and click on the image</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {annotations.map((a) => (
                      <div key={a.id} className="flex items-center justify-between rounded-md bg-[hsl(var(--viewer-border))]/20 px-2.5 py-2 group">
                        <div className="flex items-center gap-2">
                          <div className="h-2.5 w-2.5 rounded-full border" style={{ borderColor: a.color, backgroundColor: `${a.color}33` }} />
                          <div>
                            <p className="text-[10px] font-medium text-[hsl(var(--viewer-fg))]">{a.label}</p>
                            <p className="text-[8px] text-[hsl(var(--viewer-fg))]/30 font-mono">({Math.round(a.x)}, {Math.round(a.y)})</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setAnnotations(prev => prev.map(p => p.id === a.id ? { ...p, visible: !p.visible } : p))} className="rounded p-1 text-[hsl(var(--viewer-fg))]/30 hover:text-[hsl(var(--viewer-fg))]">
                            {a.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          </button>
                          <button onClick={() => { setUndoStack(prev => [...prev, annotations]); setAnnotations(prev => prev.filter(p => p.id !== a.id)); }} className="rounded p-1 text-[hsl(var(--viewer-fg))]/30 hover:text-red-400">
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* AI RESULTS PANEL */}
            {rightPanel === "ai" && (
              <div className="p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">AI Analysis</span>
                  <span className="flex items-center gap-1 text-[9px] font-medium text-green-400"><CheckCircle className="h-3 w-3" /> Complete</span>
                </div>

                <div className="rounded-md bg-[hsl(var(--viewer-border))]/20 p-2.5 space-y-1.5">
                  <div className="flex justify-between text-[10px]"><span className="text-[hsl(var(--viewer-fg))]/50">Model</span><span className="font-mono text-[hsl(var(--viewer-fg))]">ceph-net-v2</span></div>
                  <div className="flex justify-between text-[10px]"><span className="text-[hsl(var(--viewer-fg))]/50">Version</span><span className="font-mono text-[hsl(var(--viewer-fg))]">2.1.0</span></div>
                  <div className="flex justify-between text-[10px]"><span className="text-[hsl(var(--viewer-fg))]/50">Time</span><span className="font-mono text-[hsl(var(--viewer-fg))]">1280ms</span></div>
                  <div className="flex justify-between text-[10px]"><span className="text-[hsl(var(--viewer-fg))]/50">Confidence</span><span className="font-mono font-bold text-green-400">94%</span></div>
                </div>

                <div>
                  <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">Landmarks ({mockLandmarks.length})</span>
                  <div className="mt-1.5 space-y-0.5 max-h-40 overflow-y-auto">
                    {mockLandmarks.map((lm) => (
                      <div key={lm.name} className="flex items-center justify-between rounded px-2 py-1 hover:bg-[hsl(var(--viewer-border))]/20 transition-colors">
                        <div className="flex items-center gap-1.5">
                          <div className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--viewer-accent))]" />
                          <span className="text-[9px] text-[hsl(var(--viewer-fg))]">{lm.name}</span>
                        </div>
                        <span className={cn("text-[9px] font-mono", lm.confidence >= 0.95 ? "text-green-400" : lm.confidence >= 0.90 ? "text-amber-400" : "text-red-400")}>
                          {(lm.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[hsl(var(--viewer-border))] pt-3">
                  <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">Recommendations</span>
                  <div className="mt-1.5 space-y-1.5">
                    {["Review mandibular growth direction", "Monitor FMA — slightly elevated (28.4°)", "Consider CBCT if surgical planning needed"].map((r, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[10px] text-[hsl(var(--viewer-fg))]/70">
                        <AlertTriangle className="h-3 w-3 text-amber-400 shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button onClick={() => {
                  toast.success("AI Report generated", { description: `${patientInfo.name} — ${mockMeasurements.length} measurements, ${mockLandmarks.length} landmarks included.` });
                  setRightPanel("measurements");
                }} className="w-full rounded-md bg-[hsl(var(--viewer-accent))]/10 border border-[hsl(var(--viewer-accent))]/20 py-2 text-[10px] font-semibold text-[hsl(var(--viewer-accent))] hover:bg-[hsl(var(--viewer-accent))]/15 transition-colors flex items-center justify-center gap-1.5">
                  <FileText className="h-3 w-3" /> Generate Report
                </button>
              </div>
            )}

            {/* INFO PANEL */}
            {rightPanel === "info" && (
              <div className="p-3 space-y-3 overflow-y-auto max-h-full">
                {dicomMetadata ? (
                  <>
                    <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">DICOM Patient Info</span>
                    <div className="space-y-1.5">
                      {[
                        ["Patient", dicomMetadata.patientName || "—"],
                        ["Patient ID", dicomMetadata.patientId || "—"],
                        ["Study Date", dicomMetadata.studyDate || "—"],
                        ["Study", dicomMetadata.studyDescription || "—"],
                        ["Series", dicomMetadata.seriesDescription || "—"],
                        ["Modality", dicomMetadata.modality || "—"],
                        ["Institution", dicomMetadata.institution || "—"],
                      ].map(([label, value]) => (
                        <div key={label} className="flex justify-between text-[10px]">
                          <span className="text-[hsl(var(--viewer-fg))]/40">{label}</span>
                          <span className="text-[hsl(var(--viewer-fg))] font-medium max-w-[60%] text-right truncate">{value}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-[hsl(var(--viewer-border))] pt-3">
                      <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">Image Properties</span>
                      <div className="mt-1.5 space-y-1.5">
                        {[
                          ["Dimensions", `${dicomMetadata.columns} × ${dicomMetadata.rows}`],
                          ["Bits Allocated", `${dicomMetadata.bitsAllocated}`],
                          ["Bits Stored", `${dicomMetadata.bitsStored}`],
                          ["Photometric", dicomMetadata.photometricInterpretation || "—"],
                          ["Samples/Pixel", `${dicomMetadata.samplesPerPixel}`],
                          ["Window Center", `${dicomMetadata.windowCenter}`],
                          ["Window Width", `${dicomMetadata.windowWidth}`],
                          ["Rescale Slope", `${dicomMetadata.rescaleSlope}`],
                          ["Rescale Intercept", `${dicomMetadata.rescaleIntercept}`],
                        ].map(([label, value]) => (
                          <div key={label} className="flex justify-between text-[10px]">
                            <span className="text-[hsl(var(--viewer-fg))]/40">{label}</span>
                            <span className="text-[hsl(var(--viewer-fg))]/80 font-mono">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="border-t border-[hsl(var(--viewer-border))] pt-3">
                      <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">All DICOM Tags ({dicomMetadata.allTags.length})</span>
                      <div className="mt-1.5 space-y-1 font-mono text-[9px] max-h-64 overflow-y-auto">
                        {dicomMetadata.allTags.map((t) => (
                          <div key={t.tag} className="flex gap-2 items-start">
                            <span className="text-[hsl(var(--viewer-accent))]/50 shrink-0">{t.tag}</span>
                            <span className="text-[hsl(var(--viewer-fg))]/30 shrink-0 hidden xl:inline">{t.name !== t.tag ? t.name : ""}</span>
                            <span className="text-[hsl(var(--viewer-fg))]/60 ml-auto text-right truncate max-w-[50%]">{t.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">Patient Info</span>
                    <div className="space-y-2">
                      {Object.entries(patientInfo).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-[10px]">
                          <span className="text-[hsl(var(--viewer-fg))]/40 capitalize">{key.replace(/([A-Z])/g, " $1")}</span>
                          <span className="text-[hsl(var(--viewer-fg))] font-medium">{value}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-[hsl(var(--viewer-border))] pt-3">
                      <span className="text-[9px] font-bold text-[hsl(var(--viewer-fg))]/60 uppercase tracking-widest">DICOM Tags</span>
                      <p className="mt-2 text-[10px] text-[hsl(var(--viewer-fg))]/40 italic">Load a .dcm file to see parsed DICOM metadata</p>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ═══ BOTTOM: ANNOTATION TOOLBAR ═══ */}
      <div className="shrink-0 border-t border-[hsl(var(--viewer-border))] bg-[hsl(var(--viewer-panel))] px-3 py-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-0.5">
            {toolGroups.map((group, gi) => (
              <div key={group.label} className="flex items-center">
                {gi > 0 && <span className="mx-1.5 h-5 w-px bg-[hsl(var(--viewer-border))]" />}
                {group.tools.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTool(t.id)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[10px] font-medium transition-colors",
                      tool === t.id
                        ? "bg-[hsl(var(--viewer-accent))]/15 text-[hsl(var(--viewer-accent))]"
                        : "text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] hover:bg-[hsl(var(--viewer-border))]/30"
                    )}
                    title={t.label}
                  >
                    <t.icon className="h-3.5 w-3.5" />
                    <span className="hidden lg:inline">{t.label}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Right toolbar controls */}
          <div className="flex items-center gap-2">
            {/* Color picker */}
            <div className="flex items-center gap-1.5">
              <Palette className="h-3 w-3 text-[hsl(var(--viewer-fg))]/40" />
              <div className="flex gap-0.5">
                {["#00AAFF", "#FF4444", "#00FF88", "#FFaa00", "#FF66FF", "#FFFFFF"].map((c) => (
                  <button
                    key={c}
                    onClick={() => setAnnotationColor(c)}
                    className={cn("h-4 w-4 rounded-full border transition-transform", annotationColor === c ? "scale-125 border-[hsl(var(--viewer-fg))]" : "border-[hsl(var(--viewer-border))] hover:scale-110")}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <span className="h-5 w-px bg-[hsl(var(--viewer-border))]" />

            {/* Line thickness */}
            <div className="flex items-center gap-1">
              <span className="text-[9px] text-[hsl(var(--viewer-fg))]/40">Thickness</span>
              <select value={lineThickness} onChange={(e) => setLineThickness(Number(e.target.value))} className="rounded bg-[hsl(var(--viewer-border))]/30 border-0 px-1.5 py-0.5 text-[10px] text-[hsl(var(--viewer-fg))] focus:ring-0">
                <option value={1}>1px</option>
                <option value={2}>2px</option>
                <option value={3}>3px</option>
                <option value={4}>4px</option>
              </select>
            </div>

            <span className="h-5 w-px bg-[hsl(var(--viewer-border))]" />

            {/* Undo/Redo */}
            <button onClick={handleUndo} disabled={undoStack.length === 0} className="rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] disabled:text-[hsl(var(--viewer-fg))]/15 transition-colors" title="Undo"><Undo className="h-3.5 w-3.5" /></button>
            <button onClick={handleRedo} disabled={redoStack.length === 0} className="rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] disabled:text-[hsl(var(--viewer-fg))]/15 transition-colors" title="Redo"><Redo className="h-3.5 w-3.5" /></button>
            <button onClick={() => { setUndoStack(prev => [...prev, annotations]); setAnnotations([]); }} className="rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-red-400 transition-colors" title="Clear All"><Trash2 className="h-3.5 w-3.5" /></button>
            <button onClick={() => { toast.success("Annotations saved", { description: `${annotations.length} annotation(s) stored.` }); }} className="rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] transition-colors" title="Save"><Save className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      </div>
      {/* Keyboard Shortcuts Overlay */}
      {showShortcuts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowShortcuts(false)}>
          <div className="relative w-full max-w-lg rounded-xl border border-[hsl(var(--viewer-border))] bg-[hsl(var(--viewer-bg))] p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowShortcuts(false)} className="absolute right-4 top-4 rounded p-1 text-[hsl(var(--viewer-fg))]/50 hover:text-[hsl(var(--viewer-fg))] transition-colors">
              <X className="h-4 w-4" />
            </button>
            <div className="mb-5 flex items-center gap-2">
              <Keyboard className="h-5 w-5 text-[hsl(var(--viewer-accent))]" />
              <h2 className="text-lg font-semibold text-[hsl(var(--viewer-fg))]">Keyboard Shortcuts</h2>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
              {[
                ["Navigation", [
                  ["↑ / ↓", "Zoom in / out"],
                  ["← / →", "Brightness down / up"],
                  ["R", "Rotate 90°"],
                  ["I", "Invert colors"],
                  ["Space", "Toggle pan tool"],
                  ["Esc", "Reset to select"],
                ]],
                ["Toggles", [
                  ["G", "Toggle grid"],
                  ["L", "Toggle landmarks"],
                  ["M", "Toggle measurements"],
                  ["?", "Show/hide shortcuts"],
                ]],
                ["Tools (Number Keys)", [
                  ["1", "Select"],
                  ["2", "Pan"],
                  ["3", "Point marker"],
                  ["4", "Line"],
                  ["5", "Arrow"],
                  ["6", "Freehand"],
                  ["7", "Circle"],
                  ["8", "Rectangle"],
                  ["9", "Distance"],
                  ["0", "Angle"],
                ]],
                ["History", [
                  ["Ctrl+Z", "Undo"],
                  ["Ctrl+Shift+Z", "Redo"],
                ]],
              ].map(([section, shortcuts]) => (
                <div key={section as string} className="mb-3">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[hsl(var(--viewer-accent))]">{section as string}</h3>
                  <div className="space-y-1.5">
                    {(shortcuts as string[][]).map(([key, desc]) => (
                      <div key={key} className="flex items-center justify-between gap-3">
                        <kbd className="inline-flex min-w-[2rem] items-center justify-center rounded border border-[hsl(var(--viewer-border))] bg-[hsl(var(--viewer-border))]/20 px-1.5 py-0.5 font-mono text-xs text-[hsl(var(--viewer-fg))]">{key}</kbd>
                        <span className="text-[hsl(var(--viewer-fg))]/70 text-right">{desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-center text-xs text-[hsl(var(--viewer-fg))]/40">Press <kbd className="rounded border border-[hsl(var(--viewer-border))] px-1 py-0.5 font-mono text-xs">?</kbd> or <kbd className="rounded border border-[hsl(var(--viewer-border))] px-1 py-0.5 font-mono text-xs">Esc</kbd> to close</p>
          </div>
        </div>
      )}
    </div>
  );
}
