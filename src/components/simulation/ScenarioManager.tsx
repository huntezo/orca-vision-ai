import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus, Copy, Trash2, Check, Star, FileText, Download
} from "lucide-react";
import type { SimulationParams } from "./SimulationViewer3D";

export interface Scenario {
  id: string;
  name: string;
  notes: string;
  params: SimulationParams;
  isActive: boolean;
  createdAt: string;
}

interface Props {
  scenarios: Scenario[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onExport: (id: string) => void;
}

export function ScenarioManager({
  scenarios, activeId, onSelect, onCreate, onDuplicate, onDelete, onRename, onExport,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Scenarios
        </h3>
        <Button size="sm" variant="outline" className="h-6 px-2 text-[10px]" onClick={onCreate}>
          <Plus className="h-3 w-3 mr-1" /> New
        </Button>
      </div>

      {scenarios.length === 0 && (
        <div className="rounded-lg border border-dashed border-border p-4 text-center">
          <p className="text-xs text-muted-foreground">No scenarios yet</p>
          <Button size="sm" variant="outline" className="mt-2 h-7 text-[10px]" onClick={onCreate}>
            Create First Scenario
          </Button>
        </div>
      )}

      <div className="space-y-1.5">
        {scenarios.map((s) => (
          <div
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={cn(
              "rounded-lg border px-3 py-2.5 cursor-pointer transition-all",
              activeId === s.id
                ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                : "border-border bg-card hover:border-primary/30"
            )}
          >
            <div className="flex items-center justify-between">
              {editingId === s.id ? (
                <div className="flex items-center gap-1 flex-1">
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="h-5 text-[10px] px-1.5"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        onRename(s.id, editName);
                        setEditingId(null);
                      }
                    }}
                  />
                  <Button size="icon" variant="ghost" className="h-5 w-5" onClick={() => { onRename(s.id, editName); setEditingId(null); }}>
                    <Check className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  {activeId === s.id && <Star className="h-3 w-3 text-primary fill-primary" />}
                  <span
                    className="text-xs font-medium text-foreground cursor-text"
                    onDoubleClick={() => { setEditingId(s.id); setEditName(s.name); }}
                  >
                    {s.name}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-0.5">
                <Button size="icon" variant="ghost" className="h-5 w-5" onClick={(e) => { e.stopPropagation(); onDuplicate(s.id); }}>
                  <Copy className="h-3 w-3 text-muted-foreground" />
                </Button>
                <Button size="icon" variant="ghost" className="h-5 w-5" onClick={(e) => { e.stopPropagation(); onExport(s.id); }}>
                  <Download className="h-3 w-3 text-muted-foreground" />
                </Button>
                <Button size="icon" variant="ghost" className="h-5 w-5" onClick={(e) => { e.stopPropagation(); onDelete(s.id); }}>
                  <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                </Button>
              </div>
            </div>
            <p className="text-[9px] text-muted-foreground mt-1">{s.notes || "No notes"}</p>
            <p className="text-[8px] text-muted-foreground mt-0.5">{new Date(s.createdAt).toLocaleDateString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
