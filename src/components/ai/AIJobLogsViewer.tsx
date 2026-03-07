import { useState } from "react";
import { Search, Filter, ChevronDown, ChevronRight, CheckCircle, XCircle, Clock, AlertTriangle, Brain, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

type LogLevel = "info" | "success" | "warning" | "error";
type JobStatus = "completed" | "failed" | "processing" | "queued" | "timeout";

interface AIJobLog {
  id: string;
  jobId: string;
  timestamp: string;
  provider: string;
  model: string;
  status: JobStatus;
  duration: number;
  patientId: string;
  analysisType: string;
  imageSize: string;
  landmarks: number;
  confidence: number;
  retries: number;
  events: { time: string; level: LogLevel; message: string }[];
}

const mockLogs: AIJobLog[] = [
  {
    id: "L-001", jobId: "JOB-4821", timestamp: "2026-03-07 14:23:18", provider: "ORCA Cloud API",
    model: "ceph-net-v2", status: "completed", duration: 1280, patientId: "P-1001",
    analysisType: "lateral_ceph", imageSize: "2.4MB", landmarks: 18, confidence: 0.94, retries: 0,
    events: [
      { time: "14:23:18.100", level: "info", message: "Job queued for processing" },
      { time: "14:23:18.245", level: "info", message: "Image uploaded (2.4MB, lateral_ceph_1001.dcm)" },
      { time: "14:23:18.310", level: "info", message: "Routed to provider: ORCA Cloud API" },
      { time: "14:23:18.520", level: "info", message: "AI inference started (ceph-net-v2 v2.1.0)" },
      { time: "14:23:19.800", level: "success", message: "Inference complete: 18 landmarks detected (94% confidence)" },
      { time: "14:23:19.850", level: "info", message: "Post-processing: measurements calculated" },
      { time: "14:23:19.880", level: "success", message: "Job completed successfully (1280ms total)" },
    ],
  },
  {
    id: "L-002", jobId: "JOB-4820", timestamp: "2026-03-07 14:15:42", provider: "Local Inference",
    model: "ceph-net-lite", status: "completed", duration: 950, patientId: "P-1003",
    analysisType: "frontal_ceph", imageSize: "1.8MB", landmarks: 14, confidence: 0.91, retries: 0,
    events: [
      { time: "14:15:42.050", level: "info", message: "Job queued for processing" },
      { time: "14:15:42.120", level: "info", message: "Routed to provider: Local Inference (fallback)" },
      { time: "14:15:42.340", level: "info", message: "AI inference started (ceph-net-lite v1.8.0)" },
      { time: "14:15:43.000", level: "success", message: "Inference complete: 14 landmarks detected (91% confidence)" },
      { time: "14:15:43.050", level: "success", message: "Job completed successfully (950ms total)" },
    ],
  },
  {
    id: "L-003", jobId: "JOB-4819", timestamp: "2026-03-07 13:58:11", provider: "Edge Node Cairo",
    model: "ceph-net-v2", status: "failed", duration: 30420, patientId: "P-1004",
    analysisType: "cbct", imageSize: "12.6MB", landmarks: 0, confidence: 0, retries: 3,
    events: [
      { time: "13:58:11.100", level: "info", message: "Job queued for processing" },
      { time: "13:58:11.200", level: "info", message: "Image uploaded (12.6MB, cbct_1004.dcm)" },
      { time: "13:58:11.350", level: "info", message: "Routed to provider: Edge Node Cairo" },
      { time: "13:58:11.980", level: "warning", message: "Connection timeout (attempt 1/3)" },
      { time: "13:58:14.100", level: "warning", message: "Retrying with exponential backoff (2s delay)" },
      { time: "13:58:16.200", level: "warning", message: "Connection timeout (attempt 2/3)" },
      { time: "13:58:20.400", level: "warning", message: "Retrying with exponential backoff (4s delay)" },
      { time: "13:58:24.600", level: "error", message: "Connection timeout (attempt 3/3) — max retries exceeded" },
      { time: "13:58:24.650", level: "error", message: "Job failed: ETIMEDOUT — Edge Node Cairo unreachable" },
      { time: "13:58:24.700", level: "info", message: "Fallback routing triggered → Local Inference" },
    ],
  },
  {
    id: "L-004", jobId: "JOB-4818", timestamp: "2026-03-07 13:45:33", provider: "ORCA Cloud API",
    model: "ceph-net-v2", status: "completed", duration: 1540, patientId: "P-1002",
    analysisType: "lateral_ceph", imageSize: "3.1MB", landmarks: 18, confidence: 0.96, retries: 0,
    events: [
      { time: "13:45:33.100", level: "info", message: "Job queued for processing" },
      { time: "13:45:33.400", level: "info", message: "AI inference started" },
      { time: "13:45:34.640", level: "success", message: "Inference complete: 18 landmarks (96% confidence)" },
      { time: "13:45:34.690", level: "success", message: "Job completed successfully (1540ms total)" },
    ],
  },
  {
    id: "L-005", jobId: "JOB-4817", timestamp: "2026-03-07 12:30:05", provider: "ORCA Cloud API",
    model: "ceph-net-v2", status: "timeout", duration: 60000, patientId: "P-1005",
    analysisType: "dental_pan", imageSize: "5.2MB", landmarks: 0, confidence: 0, retries: 2,
    events: [
      { time: "12:30:05.100", level: "info", message: "Job queued for processing" },
      { time: "12:30:05.500", level: "info", message: "AI inference started" },
      { time: "12:31:05.500", level: "error", message: "Total timeout exceeded (60s)" },
      { time: "12:31:05.550", level: "warning", message: "Circuit breaker: 3/5 failures for ORCA Cloud API" },
    ],
  },
];

const statusConfig: Record<JobStatus, { icon: typeof CheckCircle; color: string; bg: string; label: string }> = {
  completed: { icon: CheckCircle, color: "text-success", bg: "bg-success/10", label: "Completed" },
  failed: { icon: XCircle, color: "text-destructive", bg: "bg-destructive/10", label: "Failed" },
  processing: { icon: Brain, color: "text-primary", bg: "bg-primary/10", label: "Processing" },
  queued: { icon: Clock, color: "text-muted-foreground", bg: "bg-muted", label: "Queued" },
  timeout: { icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10", label: "Timeout" },
};

const levelStyles: Record<LogLevel, string> = {
  info: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  error: "text-destructive",
};

export function AIJobLogsViewer() {
  const [expandedJob, setExpandedJob] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<JobStatus | "all">("all");
  const [search, setSearch] = useState("");

  const filtered = mockLogs.filter((log) => {
    if (statusFilter !== "all" && log.status !== statusFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      return log.jobId.toLowerCase().includes(s) || log.provider.toLowerCase().includes(s) || log.patientId.toLowerCase().includes(s);
    }
    return true;
  });

  return (
    <div className="stat-card space-y-4 p-0">
      <div className="flex items-center justify-between p-6 pb-0">
        <div className="flex items-center gap-2">
          <Brain className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">AI Job Logs</h3>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">{mockLogs.length} jobs</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 px-6">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Search job ID, provider, patient..."
          />
        </div>
        <div className="flex items-center gap-1">
          {(["all", "completed", "failed", "timeout"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "rounded-md px-2.5 py-1.5 text-[10px] font-medium capitalize transition-colors",
                statusFilter === s ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >{s}</button>
          ))}
        </div>
      </div>

      {/* Logs table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-y border-border bg-secondary/30">
              <th className="px-6 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider w-8"></th>
              <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Job ID</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Timestamp</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Provider</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Type</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Duration</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Landmarks</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Confidence</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((log) => {
              const sc = statusConfig[log.status];
              const StatusIcon = sc.icon;
              const isExpanded = expandedJob === log.id;

              return (
                <>
                  <tr
                    key={log.id}
                    onClick={() => setExpandedJob(isExpanded ? null : log.id)}
                    className="border-b border-border hover:bg-secondary/20 cursor-pointer transition-colors"
                  >
                    <td className="pl-6 py-3">
                      {isExpanded ? <ChevronDown className="h-3 w-3 text-muted-foreground" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono font-medium text-primary">{log.jobId}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground font-mono">{log.timestamp}</td>
                    <td className="px-4 py-3 text-xs font-medium text-foreground">{log.provider}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground capitalize">{log.analysisType.replace("_", " ")}</td>
                    <td className="px-4 py-3 text-xs font-mono text-muted-foreground">
                      {log.duration >= 1000 ? `${(log.duration / 1000).toFixed(1)}s` : `${log.duration}ms`}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{log.landmarks || "—"}</td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {log.confidence > 0 ? (
                        <span className={log.confidence >= 0.95 ? "text-success" : log.confidence >= 0.90 ? "text-warning" : "text-destructive"}>
                          {(log.confidence * 100).toFixed(0)}%
                        </span>
                      ) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium", sc.bg, sc.color)}>
                        <StatusIcon className="h-3 w-3" /> {sc.label}
                      </span>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr key={`${log.id}-detail`} className="border-b border-border">
                      <td colSpan={9} className="px-6 py-4 bg-foreground/[0.015]">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                          <div className="rounded-lg border border-border px-3 py-2">
                            <p className="text-[10px] text-muted-foreground">Patient</p>
                            <p className="text-xs font-medium text-foreground">{log.patientId}</p>
                          </div>
                          <div className="rounded-lg border border-border px-3 py-2">
                            <p className="text-[10px] text-muted-foreground">Model</p>
                            <p className="text-xs font-medium text-foreground">{log.model}</p>
                          </div>
                          <div className="rounded-lg border border-border px-3 py-2">
                            <p className="text-[10px] text-muted-foreground">Image Size</p>
                            <p className="text-xs font-medium text-foreground">{log.imageSize}</p>
                          </div>
                          <div className="rounded-lg border border-border px-3 py-2">
                            <p className="text-[10px] text-muted-foreground">Retries</p>
                            <p className="text-xs font-medium text-foreground">{log.retries}</p>
                          </div>
                        </div>
                        <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Event Log</h4>
                        <div className="rounded-lg bg-foreground/[0.02] border border-border p-3 space-y-1 max-h-48 overflow-y-auto font-mono text-[11px]">
                          {log.events.map((event, i) => (
                            <div key={i} className={cn("flex gap-3", levelStyles[event.level])}>
                              <span className="text-muted-foreground shrink-0">{event.time}</span>
                              <span className={cn(
                                "shrink-0 w-14 text-right uppercase text-[9px] font-bold",
                                levelStyles[event.level]
                              )}>[{event.level}]</span>
                              <span>{event.message}</span>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
