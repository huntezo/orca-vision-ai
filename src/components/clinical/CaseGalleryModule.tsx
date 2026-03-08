/**
 * ADVANCED CASEROOM — Image gallery grouped by category with drag reorder.
 */
import { useState, useCallback } from "react";
import { Upload, X, GripVertical, Image, Camera, Scan, Circle, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type ImageCategory = "facial" | "intraoral" | "xray" | "occlusogram";

interface CaseImage {
  id: string;
  name: string;
  src: string;
  category: ImageCategory;
  date: string;
}

const CATEGORIES: { id: ImageCategory; label: string; icon: typeof Camera; color: string }[] = [
  { id: "facial", label: "Facial Photos", icon: Camera, color: "text-primary" },
  { id: "intraoral", label: "Intraoral Photos", icon: Image, color: "text-success" },
  { id: "xray", label: "X-Ray / Radiographs", icon: Scan, color: "text-warning" },
  { id: "occlusogram", label: "Occlusogram", icon: Circle, color: "text-accent" },
];

export function CaseGalleryModule() {
  const [images, setImages] = useState<CaseImage[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<ImageCategory | "all">("all");
  const [selectedImage, setSelectedImage] = useState<CaseImage | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  const addImages = useCallback((category: ImageCategory) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImages(prev => [...prev, {
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          src: ev.target?.result as string,
          category,
          date: new Date().toISOString().slice(0, 10),
        }]);
      };
      reader.readAsDataURL(file);
    });
    toast.success(`${files.length} image(s) added to ${category}`);
    e.target.value = "";
  }, []);

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
    if (selectedImage?.id === id) setSelectedImage(null);
  };

  const handleDragStart = (id: string) => setDragId(id);
  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!dragId || dragId === targetId) return;
    setImages(prev => {
      const dragIdx = prev.findIndex(i => i.id === dragId);
      const targetIdx = prev.findIndex(i => i.id === targetId);
      if (dragIdx === -1 || targetIdx === -1) return prev;
      const items = [...prev];
      const [dragged] = items.splice(dragIdx, 1);
      items.splice(targetIdx, 0, dragged);
      return items;
    });
  };
  const handleDragEnd = () => setDragId(null);

  const filtered = selectedCategory === "all" ? images : images.filter(i => i.category === selectedCategory);
  const groupedImages = CATEGORIES.map(cat => ({
    ...cat,
    images: filtered.filter(i => i.category === cat.id),
  })).filter(g => selectedCategory === "all" || g.id === selectedCategory);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Case Gallery</h3>
          <span className="text-xs text-muted-foreground">{images.length} images</span>
        </div>
        <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1">
          <button onClick={() => setSelectedCategory("all")}
            className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              selectedCategory === "all" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            All
          </button>
          {CATEGORIES.map(cat => (
            <button key={cat.id} onClick={() => setSelectedCategory(cat.id)}
              className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                selectedCategory === cat.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              {cat.label.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Sections */}
      {groupedImages.map(group => (
        <div key={group.id} className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <group.icon className={cn("h-4 w-4", group.color)} />
              <h4 className="text-sm font-semibold text-foreground">{group.label}</h4>
              <span className="text-xs text-muted-foreground">({group.images.length})</span>
            </div>
            <label className="cursor-pointer flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
              <Upload className="h-3.5 w-3.5" /> Add
              <input type="file" className="hidden" accept="image/*" multiple onChange={addImages(group.id)} />
            </label>
          </div>

          {group.images.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-8 text-center">
              <group.icon className="h-8 w-8 mx-auto text-muted-foreground/20 mb-2" />
              <p className="text-xs text-muted-foreground">No {group.label.toLowerCase()} yet</p>
              <label className="cursor-pointer inline-flex items-center gap-1.5 mt-2 rounded-lg medical-gradient px-3 py-1.5 text-xs font-semibold text-primary-foreground">
                <Upload className="h-3 w-3" /> Upload
                <input type="file" className="hidden" accept="image/*" multiple onChange={addImages(group.id)} />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {group.images.map(img => (
                <div key={img.id}
                  draggable
                  onDragStart={() => handleDragStart(img.id)}
                  onDragOver={e => handleDragOver(e, img.id)}
                  onDragEnd={handleDragEnd}
                  onClick={() => setSelectedImage(img)}
                  className={cn("relative rounded-lg border overflow-hidden cursor-pointer group transition-all",
                    dragId === img.id ? "opacity-50 border-primary" : "border-border hover:border-primary/50",
                    selectedImage?.id === img.id ? "ring-2 ring-primary" : "")}>
                  <div className="aspect-square">
                    <img src={img.src} alt={img.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-0 left-0 right-0 p-2">
                      <p className="text-[10px] text-white truncate">{img.name}</p>
                    </div>
                    <button onClick={e => { e.stopPropagation(); removeImage(img.id); }}
                      className="absolute top-1.5 right-1.5 rounded-full bg-black/50 p-1 text-white hover:bg-destructive transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                    <div className="absolute top-1.5 left-1.5 text-white/60 cursor-grab">
                      <GripVertical className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Lightbox */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-8" onClick={() => setSelectedImage(null)}>
          <div className="relative max-w-4xl max-h-full" onClick={e => e.stopPropagation()}>
            <img src={selectedImage.src} alt={selectedImage.name} className="max-w-full max-h-[80vh] object-contain rounded-lg" />
            <div className="absolute bottom-4 left-4 bg-card/80 backdrop-blur rounded-lg px-4 py-2">
              <p className="text-sm font-medium text-foreground">{selectedImage.name}</p>
              <p className="text-xs text-muted-foreground">{selectedImage.category} • {selectedImage.date}</p>
            </div>
            <button onClick={() => setSelectedImage(null)}
              className="absolute top-2 right-2 rounded-full bg-card/80 backdrop-blur p-2 text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
