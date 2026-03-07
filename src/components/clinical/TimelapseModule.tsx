import { Clock, Upload, Play, ChevronLeft, ChevronRight } from "lucide-react";

export function TimelapseModule() {
  return (
    <div className="space-y-6">
      <div className="stat-card">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Case Timelapse</h3>
        </div>

        <div className="relative rounded-lg bg-secondary/30 border border-border overflow-hidden flex items-center justify-center" style={{ height: 450 }}>
          <div className="text-center p-8">
            <Clock className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
            <h4 className="text-lg font-semibold text-muted-foreground mb-2">Treatment Timelapse</h4>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
              View how patient records and images evolve over time. Compare photos across visits with an interactive timeline.
            </p>
            <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity mx-auto">
              <Upload className="h-4 w-4" /> Load Records
            </button>
          </div>
        </div>

        {/* Timeline Scrubber */}
        <div className="mt-4 flex items-center gap-3">
          <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary transition-colors">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button className="rounded-full p-2 medical-gradient text-primary-foreground">
            <Play className="h-4 w-4" />
          </button>
          <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary transition-colors">
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="flex-1 h-1 bg-secondary rounded-full relative">
            <div className="absolute left-0 top-0 h-full w-1/4 bg-primary rounded-full" />
            {["Jan 2026", "Feb 2026", "Mar 2026"].map((date, i) => (
              <div key={date} className="absolute top-3" style={{ left: `${(i / 2) * 100}%` }}>
                <div className="h-2 w-px bg-border mx-auto" />
                <span className="text-[9px] text-muted-foreground whitespace-nowrap">{date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Visit Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { date: "2026-01-15", label: "Initial Records", records: 8 },
          { date: "2026-02-10", label: "Progress Check", records: 4 },
          { date: "2026-03-07", label: "Re-evaluation", records: 6 },
        ].map(visit => (
          <div key={visit.date} className="stat-card hover:shadow-elevated transition-shadow cursor-pointer">
            <div className="h-24 rounded-lg bg-secondary/50 flex items-center justify-center mb-3">
              <Clock className="h-6 w-6 text-muted-foreground/30" />
            </div>
            <p className="text-xs font-medium text-foreground">{visit.label}</p>
            <p className="text-[10px] text-muted-foreground">{visit.date} • {visit.records} records</p>
          </div>
        ))}
      </div>
    </div>
  );
}
