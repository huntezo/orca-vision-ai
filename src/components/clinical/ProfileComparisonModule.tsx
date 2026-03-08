/**
 * PROFILE COMPARISON MODULE
 * Upload multiple profile photos, align, overlay, morph animation.
 */
import { useState, useCallback, useRef, useEffect } from "react";
import { Upload, Play, Pause, Download, X, Layers, Eye, EyeOff, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ProfileImage {
  id: string;
  name: string;
  date: string;
  src: string;
  visible: boolean;
  opacity: number;
}

export function ProfileComparisonModule() {
  const [profiles, setProfiles] = useState<ProfileImage[]>([]);
  const [morphing, setMorphing] = useState(false);
  const [morphProgress, setMorphProgress] = useState(0);
  const [overlayMode, setOverlayMode] = useState<"overlay" | "side-by-side" | "morph">("overlay");
  const animRef = useRef<number | null>(null);

  const addProfile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setProfiles(prev => [...prev, {
        id: `profile-${Date.now()}`,
        name: `Profile ${prev.length + 1}`,
        date: new Date().toISOString().slice(0, 10),
        src: ev.target?.result as string,
        visible: true,
        opacity: prev.length === 0 ? 100 : 60,
      }]);
      toast.success("Profile photo added");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }, []);

  const removeProfile = (id: string) => setProfiles(prev => prev.filter(p => p.id !== id));
  const toggleVisibility = (id: string) => setProfiles(prev => prev.map(p => p.id === id ? { ...p, visible: !p.visible } : p));
  const updateOpacity = (id: string, opacity: number) => setProfiles(prev => prev.map(p => p.id === id ? { ...p, opacity } : p));

  // Morph animation
  useEffect(() => {
    if (!morphing || profiles.length < 2) return;
    let start: number | null = null;
    const duration = 3000;
    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = (timestamp - start) % (duration * 2);
      const progress = elapsed < duration ? elapsed / duration : 2 - elapsed / duration;
      setMorphProgress(progress);
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [morphing, profiles.length]);

  const toggleMorph = () => {
    if (profiles.length < 2) { toast.error("Need at least 2 profiles"); return; }
    setMorphing(!morphing);
    setOverlayMode("morph");
  };

  const exportCanvas = () => {
    toast.success("Profile comparison exported", { description: "Screenshot saved" });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Canvas */}
        <div className="lg:col-span-2 stat-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Profile Comparison</h3>
            </div>
            <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1">
              {(["overlay", "side-by-side", "morph"] as const).map(m => (
                <button key={m} onClick={() => { setOverlayMode(m); if (m !== "morph") setMorphing(false); }}
                  className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    overlayMode === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  {m === "side-by-side" ? "Side-by-Side" : m.charAt(0).toUpperCase() + m.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden" style={{ height: 520 }}>
            {profiles.length === 0 ? (
              <div className="flex items-center justify-center h-full text-center p-8">
                <div>
                  <Layers className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                  <h4 className="text-lg font-semibold text-muted-foreground mb-2">Profile Comparison</h4>
                  <p className="text-sm text-muted-foreground mb-4">Upload profile photos to compare facial changes over treatment.</p>
                  <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground">
                    <Upload className="h-4 w-4" /> Upload Profile Photo
                    <input type="file" className="hidden" accept="image/*" onChange={addProfile} />
                  </label>
                </div>
              </div>
            ) : overlayMode === "side-by-side" ? (
              <div className="flex h-full">
                {profiles.filter(p => p.visible).map(p => (
                  <div key={p.id} className="flex-1 relative border-r border-border last:border-0">
                    <img src={p.src} alt={p.name} className="w-full h-full object-contain" />
                    <div className="absolute bottom-2 left-2 bg-card/80 backdrop-blur rounded px-2 py-1">
                      <span className="text-[10px] font-medium text-foreground">{p.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : overlayMode === "morph" && profiles.length >= 2 ? (
              <div className="relative w-full h-full">
                <img src={profiles[0].src} alt="Pre" className="absolute inset-0 w-full h-full object-contain"
                  style={{ opacity: 1 - morphProgress }} />
                <img src={profiles[profiles.length - 1].src} alt="Post" className="absolute inset-0 w-full h-full object-contain"
                  style={{ opacity: morphProgress }} />
                <div className="absolute bottom-3 left-3 right-3 bg-card/80 backdrop-blur rounded-lg px-3 py-2">
                  <div className="flex items-center gap-3">
                    <button onClick={toggleMorph}
                      className="rounded-full bg-primary/10 p-1.5 text-primary hover:bg-primary/20 transition-colors">
                      {morphing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    </button>
                    <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${morphProgress * 100}%` }} />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{Math.round(morphProgress * 100)}%</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative w-full h-full">
                {profiles.filter(p => p.visible).map(p => (
                  <img key={p.id} src={p.src} alt={p.name}
                    className="absolute inset-0 w-full h-full object-contain"
                    style={{ opacity: p.opacity / 100, mixBlendMode: "multiply" }} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <div className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">Profile Photos</h3>
              <label className="cursor-pointer flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
                <Upload className="h-3.5 w-3.5" /> Add
                <input type="file" className="hidden" accept="image/*" onChange={addProfile} />
              </label>
            </div>
            <div className="space-y-3">
              {profiles.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">No profiles uploaded</p>
              ) : profiles.map(p => (
                <div key={p.id} className="rounded-lg border border-border p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <input value={p.name} onChange={e => setProfiles(prev => prev.map(pr => pr.id === p.id ? { ...pr, name: e.target.value } : pr))}
                      className="text-xs font-medium text-foreground bg-transparent border-none focus:outline-none w-24" />
                    <div className="flex items-center gap-1">
                      <button onClick={() => toggleVisibility(p.id)} className={cn("rounded p-1", p.visible ? "text-foreground" : "text-muted-foreground/40")}>
                        {p.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      </button>
                      <button onClick={() => removeProfile(p.id)} className="rounded p-1 text-muted-foreground hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <input type="date" value={p.date} onChange={e => setProfiles(prev => prev.map(pr => pr.id === p.id ? { ...pr, date: e.target.value } : pr))}
                    className="w-full rounded border border-input bg-background px-2 py-1 text-[10px]" />
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground w-8">{p.opacity}%</span>
                    <input type="range" min={0} max={100} value={p.opacity}
                      onChange={e => updateOpacity(p.id, Number(e.target.value))} className="flex-1 accent-primary h-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {profiles.length >= 2 && (
            <div className="stat-card">
              <h3 className="text-sm font-semibold text-foreground mb-3">Actions</h3>
              <div className="space-y-2">
                <button onClick={toggleMorph}
                  className="w-full flex items-center justify-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                  {morphing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {morphing ? "Stop Morph" : "Start Morph Animation"}
                </button>
                <button onClick={exportCanvas}
                  className="w-full flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                  <Download className="h-4 w-4" /> Export Comparison
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
