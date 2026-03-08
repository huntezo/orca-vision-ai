import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Eye, Brain, FileText, Image, Search, X } from "lucide-react";
import type { CaseRecord, RecordType } from "@/lib/ceph-engine";
import { RECORD_TYPE_LABELS } from "@/lib/ceph-engine";

interface CaseTimelineProps {
  records: CaseRecord[];
}

const typeIcons: Partial<Record<RecordType, typeof Image>> = {
  cephalometric_xray: Image,
  panoramic_xray: Image,
  frontal_ceph: Image,
  cbct: Image,
  facial_photos: Image,
  intraoral_photos: Image,
  occlusogram: Image,
  analysis_results: Brain,
  reports: FileText,
  treatment_records: FileText,
  doctor_notes: FileText,
};

const statusColors: Record<string, string> = {
  pending: "bg-warning/10 text-warning",
  completed: "bg-success/10 text-success",
  reviewed: "bg-primary/10 text-primary",
  archived: "bg-muted text-muted-foreground",
};

export function CaseTimeline({ records }: CaseTimelineProps) {
  const [filter, setFilter] = useState<RecordType | "all">("all");
  const [search, setSearch] = useState("");
  const [viewingRecord, setViewingRecord] = useState<CaseRecord | null>(null);

  const filtered = records
    .filter(r => filter === "all" || r.type === filter)
    .filter(r => r.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const types = Array.from(new Set(records.map(r => r.type)));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input type="text" placeholder="Search records..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          <button onClick={() => setFilter("all")} className={cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", filter === "all" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80")}>All</button>
          {types.map(t => (
            <button key={t} onClick={() => setFilter(t)} className={cn("rounded-full px-3 py-1.5 text-xs font-medium transition-colors", filter === t ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80")}>
              {RECORD_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
        <div className="space-y-4">
          {filtered.map((record) => {
            const Icon = typeIcons[record.type] || FileText;
            return (
              <div key={record.id} className="relative flex items-start gap-4 pl-12">
                <div className="absolute left-4 top-3 h-4 w-4 rounded-full bg-card border-2 border-primary flex items-center justify-center z-10">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                </div>
                <div className="stat-card flex-1 p-4 hover:shadow-elevated transition-shadow cursor-pointer" onClick={() => setViewingRecord(record)}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="rounded-lg bg-secondary p-2 shrink-0">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-foreground">{record.title}</h4>
                          {record.aiProcessed && (
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary flex items-center gap-1"><Brain className="h-2.5 w-2.5" /> AI</span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{record.description}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-[10px] text-muted-foreground">{record.date}</span>
                          <span className="text-[10px] text-muted-foreground">by {record.createdBy}</span>
                          <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium capitalize", statusColors[record.status])}>{record.status}</span>
                        </div>
                      </div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); setViewingRecord(record); }} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors shrink-0">
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* View Record Modal */}
      {viewingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setViewingRecord(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-card shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold text-foreground">{viewingRecord.title}</h2>
              <button onClick={() => setViewingRecord(null)} className="rounded-full p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="px-6 py-5 space-y-3">
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Type</span><span className="text-sm text-foreground">{RECORD_TYPE_LABELS[viewingRecord.type]}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Date</span><span className="text-sm text-foreground">{viewingRecord.date}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Created By</span><span className="text-sm text-foreground">{viewingRecord.createdBy}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Status</span><span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", statusColors[viewingRecord.status])}>{viewingRecord.status}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">AI Processed</span><span className="text-sm text-foreground">{viewingRecord.aiProcessed ? "Yes" : "No"}</span></div>
              <div className="border-t border-border pt-3">
                <p className="text-xs text-muted-foreground mb-1">Description</p>
                <p className="text-sm text-foreground leading-relaxed">{viewingRecord.description}</p>
              </div>
            </div>
            <div className="flex justify-end border-t border-border px-6 py-4">
              <button onClick={() => setViewingRecord(null)} className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
