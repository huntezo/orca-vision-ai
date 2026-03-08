import { cn } from "@/lib/utils";
import { Eye, Layers, SplitSquareHorizontal, Box } from "lucide-react";

type CompareMode = "before" | "after" | "overlay" | "split";

interface Props {
  mode: CompareMode;
  onChange: (mode: CompareMode) => void;
}

const modes: { id: CompareMode; label: string; icon: typeof Eye }[] = [
  { id: "before", label: "Before", icon: Box },
  { id: "after", label: "After", icon: Eye },
  { id: "overlay", label: "Overlay", icon: Layers },
  { id: "split", label: "Split", icon: SplitSquareHorizontal },
];

export function ComparisonModeSwitch({ mode, onChange }: Props) {
  return (
    <div className="flex rounded-lg border border-border overflow-hidden">
      {modes.map((m) => (
        <button
          key={m.id}
          onClick={() => onChange(m.id)}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-medium transition-colors border-r border-border last:border-r-0",
            mode === m.id
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          )}
        >
          <m.icon className="h-3 w-3" />
          {m.label}
        </button>
      ))}
    </div>
  );
}
