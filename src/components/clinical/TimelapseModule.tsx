import { useState, useCallback, useRef, useEffect } from "react";
import { Clock, Upload, Play, Pause, ChevronLeft, ChevronRight, X } from "lucide-react";
import { toast } from "sonner";

interface Visit {
  date: string;
  label: string;
  records: number;
  image?: string;
}

const INITIAL_VISITS: Visit[] = [
  { date: "2026-01-15", label: "Initial Records", records: 8 },
  { date: "2026-02-10", label: "Progress Check", records: 4 },
  { date: "2026-03-07", label: "Re-evaluation", records: 6 },
];

export function TimelapseModule() {
  const [visits] = useState<Visit[]>(INITIAL_VISITS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loadedImages, setLoadedImages] = useState<Record<number, string>>({});
  const intervalRef = useRef<number | null>(null);

  const handleLoadRecords = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files || files.length === 0) return;
      const newImages: Record<number, string> = {};
      let loaded = 0;
      Array.from(files).forEach((file, i) => {
        if (i >= visits.length) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          newImages[i] = ev.target?.result as string;
          loaded++;
          if (loaded === Math.min(files.length, visits.length)) {
            setLoadedImages(prev => ({ ...prev, ...newImages }));
            toast.success(`${loaded} image(s) loaded into timeline`);
          }
        };
        reader.readAsDataURL(file);
      });
    };
    input.click();
  }, [visits.length]);

  const goNext = useCallback(() => {
    setActiveIndex(prev => Math.min(visits.length - 1, prev + 1));
  }, [visits.length]);

  const goPrev = useCallback(() => {
    setActiveIndex(prev => Math.max(0, prev - 1));
  }, []);

  const togglePlay = useCallback(() => {
    setPlaying(prev => !prev);
  }, []);

  useEffect(() => {
    if (playing) {
      intervalRef.current = window.setInterval(() => {
        setActiveIndex(prev => {
          if (prev >= visits.length - 1) {
            setPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1500);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [playing, visits.length]);

  return (
    <div className="space-y-6">
      <div className="stat-card">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Case Timelapse</h3>
        </div>

        <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden flex items-center justify-center" style={{ height: 450 }}>
          {loadedImages[activeIndex] ? (
            <div className="relative w-full h-full">
              <img src={loadedImages[activeIndex]} alt={visits[activeIndex]?.label} className="w-full h-full object-contain" />
              <div className="absolute top-3 left-3 bg-card/80 backdrop-blur rounded-lg px-3 py-1.5">
                <p className="text-xs font-medium text-foreground">{visits[activeIndex]?.label}</p>
                <p className="text-[10px] text-muted-foreground">{visits[activeIndex]?.date}</p>
              </div>
            </div>
          ) : (
            <div className="text-center p-8">
              <Clock className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
              <h4 className="text-lg font-semibold text-muted-foreground mb-2">Treatment Timelapse</h4>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                View how patient records and images evolve over time. Upload images for each visit to compare.
              </p>
              <button onClick={handleLoadRecords} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity mx-auto">
                <Upload className="h-4 w-4" /> Load Records
              </button>
            </div>
          )}
        </div>

        {/* Timeline Scrubber */}
        <div className="mt-4 flex items-center gap-3">
          <button onClick={goPrev} disabled={activeIndex === 0} className="rounded p-1.5 text-muted-foreground hover:bg-secondary transition-colors disabled:opacity-30">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={togglePlay} className="rounded-full p-2 medical-gradient text-primary-foreground">
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button onClick={goNext} disabled={activeIndex >= visits.length - 1} className="rounded p-1.5 text-muted-foreground hover:bg-secondary transition-colors disabled:opacity-30">
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="flex-1 h-1 bg-secondary rounded-full relative">
            <div className="absolute left-0 top-0 h-full bg-primary rounded-full transition-all" style={{ width: `${(activeIndex / Math.max(visits.length - 1, 1)) * 100}%` }} />
            {visits.map((v, i) => (
              <button
                key={v.date}
                onClick={() => setActiveIndex(i)}
                className="absolute top-1/2 -translate-y-1/2"
                style={{ left: `${(i / Math.max(visits.length - 1, 1)) * 100}%` }}
              >
                <div className={`h-3 w-3 rounded-full border-2 transition-colors -ml-1.5 ${i === activeIndex ? "bg-primary border-primary" : i <= activeIndex ? "bg-primary/50 border-primary/50" : "bg-secondary border-border"}`} />
                <span className="absolute top-4 left-1/2 -translate-x-1/2 text-[9px] text-muted-foreground whitespace-nowrap">{v.date.slice(0, 7)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Visit Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visits.map((visit, i) => (
          <div key={visit.date} onClick={() => setActiveIndex(i)} className={`stat-card hover:shadow-elevated transition-shadow cursor-pointer ${i === activeIndex ? "ring-2 ring-primary" : ""}`}>
            <div className="h-24 rounded-lg bg-secondary/50 flex items-center justify-center mb-3 overflow-hidden">
              {loadedImages[i] ? (
                <img src={loadedImages[i]} alt={visit.label} className="w-full h-full object-cover" />
              ) : (
                <Clock className="h-6 w-6 text-muted-foreground/30" />
              )}
            </div>
            <p className="text-xs font-medium text-foreground">{visit.label}</p>
            <p className="text-[10px] text-muted-foreground">{visit.date} • {visit.records} records</p>
          </div>
        ))}
      </div>
    </div>
  );
}
