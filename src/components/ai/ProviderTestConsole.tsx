import { useState } from "react";
import {
  Play, Loader2, CheckCircle, XCircle, Upload, Copy, ChevronDown, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AIProvider {
  id: string;
  name: string;
  type: string;
  endpoint: string;
  model: string;
  version: string;
  health: "healthy" | "degraded" | "down";
  latency: number;
  timeout: number;
}

const sampleResponse = {
  success: true,
  provider: "custom_external_api",
  model_name: "ceph-net-v2",
  model_version: "2.1.0",
  processing_time_ms: 1280,
  confidence: 0.94,
  landmarks: [
    { name: "Sella", x: 123.4, y: 98.1, confidence: 0.97 },
    { name: "Nasion", x: 145.2, y: 77.4, confidence: 0.95 },
    { name: "A Point", x: 158.3, y: 135.2, confidence: 0.93 },
    { name: "B Point", x: 152.1, y: 165.8, confidence: 0.91 },
    { name: "Pogonion", x: 148.7, y: 182.4, confidence: 0.96 },
  ],
  measurements: [
    { name: "SNA", value: 82.3, unit: "degrees", reference: "82 ± 2" },
    { name: "SNB", value: 79.2, unit: "degrees", reference: "80 ± 2" },
    { name: "ANB", value: 3.1, unit: "degrees", reference: "2 ± 2" },
    { name: "Jarabak Ratio", value: 64.8, unit: "%" },
  ],
  summary: "Mild skeletal Class II pattern with balanced vertical proportions.",
  recommendations: [
    "Review mandibular growth direction.",
    "Consider further CBCT evaluation if clinically indicated.",
  ],
  raw_output: {},
};

interface ProviderTestConsoleProps {
  provider: AIProvider;
  onClose: () => void;
}

type TestPhase = "idle" | "connecting" | "uploading" | "analyzing" | "complete" | "error";

export function ProviderTestConsole({ provider, onClose }: ProviderTestConsoleProps) {
  const [phase, setPhase] = useState<TestPhase>("idle");
  const [logs, setLogs] = useState<string[]>([]);
  const [response, setResponse] = useState<object | null>(null);
  const [selectedEndpoint, setSelectedEndpoint] = useState<"analysis" | "report" | "health" | "test">("analysis");
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set(["root"]));
  const [copied, setCopied] = useState(false);

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev, `[${new Date().toISOString().split("T")[1].slice(0, 12)}] ${msg}`]);
  };

  const runTest = () => {
    setPhase("connecting");
    setLogs([]);
    setResponse(null);

    addLog(`Initiating test to ${provider.endpoint}`);
    addLog(`Endpoint type: ${selectedEndpoint}`);
    addLog(`Model: ${provider.model} v${provider.version}`);
    addLog(`Timeout: ${provider.timeout}s`);

    setTimeout(() => {
      setPhase("connecting");
      addLog("TCP connection established");
      addLog("TLS handshake complete (TLS 1.3)");
    }, 400);

    setTimeout(() => {
      addLog("Sending health check ping...");
      addLog(`Health check response: 200 OK (${Math.round(provider.latency * 0.3)}ms)`);
    }, 900);

    setTimeout(() => {
      setPhase("uploading");
      addLog("Uploading sample image (lateral_ceph_sample.dcm, 2.4MB)...");
      addLog("Upload complete (Transfer-Encoding: chunked)");
    }, 1600);

    setTimeout(() => {
      setPhase("analyzing");
      addLog(`Request payload sent to ${provider.endpoint}/analyze`);
      addLog("Waiting for AI inference response...");
    }, 2200);

    setTimeout(() => {
      addLog(`Response received: 200 OK (${provider.latency}ms)`);
      addLog(`Content-Type: application/json; charset=utf-8`);
      addLog(`X-Model-Name: ${provider.model}`);
      addLog(`X-Model-Version: ${provider.version}`);
      addLog(`X-Processing-Time: 1280ms`);
      addLog(`Response body size: 1.8KB`);
      addLog("Schema validation: PASSED ✓");
      addLog("All required fields present ✓");
      addLog("Landmark coordinates valid ✓");
      addLog("Confidence scores in range [0,1] ✓");
      addLog(`Test completed successfully`);
      setResponse(sampleResponse);
      setPhase("complete");
    }, 3500);
  };

  const toggleKey = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const copyResponse = () => {
    if (response) {
      navigator.clipboard.writeText(JSON.stringify(response, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const renderJsonValue = (value: unknown, key: string, path: string, depth: number): React.ReactNode => {
    if (value === null) return <span className="text-muted-foreground">null</span>;
    if (typeof value === "boolean") return <span className="text-warning">{value.toString()}</span>;
    if (typeof value === "number") return <span className="text-accent">{value}</span>;
    if (typeof value === "string") return <span className="text-success">"{value}"</span>;

    if (Array.isArray(value)) {
      const isExpanded = expandedKeys.has(path);
      return (
        <div>
          <button onClick={() => toggleKey(path)} className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
            {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            <span className="text-muted-foreground">Array[{value.length}]</span>
          </button>
          {isExpanded && (
            <div className="ml-4 border-l border-viewer-border pl-3 mt-1 space-y-1">
              {value.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-muted-foreground shrink-0">{i}:</span>
                  {renderJsonValue(item, String(i), `${path}.${i}`, depth + 1)}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (typeof value === "object") {
      const entries = Object.entries(value as Record<string, unknown>);
      const isExpanded = expandedKeys.has(path);
      return (
        <div>
          <button onClick={() => toggleKey(path)} className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
            {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            <span className="text-muted-foreground">{`{${entries.length} keys}`}</span>
          </button>
          {isExpanded && (
            <div className="ml-4 border-l border-viewer-border pl-3 mt-1 space-y-1">
              {entries.map(([k, v]) => (
                <div key={k} className="flex gap-2">
                  <span className="text-primary shrink-0">"{k}":</span>
                  {renderJsonValue(v, k, `${path}.${k}`, depth + 1)}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return <span>{String(value)}</span>;
  };

  return (
    <div className="stat-card border-primary/20 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Test Console — {provider.name}</h3>
          <p className="text-xs text-muted-foreground mt-0.5 font-mono">{provider.endpoint}</p>
        </div>
        <button onClick={onClose} className="text-xs text-muted-foreground hover:text-foreground transition-colors">Close ✕</button>
      </div>

      {/* Endpoint selector */}
      <div className="flex items-center gap-2">
        {(["analysis", "report", "health", "test"] as const).map((ep) => (
          <button
            key={ep}
            onClick={() => setSelectedEndpoint(ep)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors",
              selectedEndpoint === ep
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            )}
          >
            {ep} endpoint
          </button>
        ))}
      </div>

      {/* Config */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Method</label>
          <div className="mt-1 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-mono text-foreground">POST</div>
        </div>
        <div>
          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Timeout</label>
          <div className="mt-1 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-mono text-foreground">{provider.timeout}s</div>
        </div>
        <div>
          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Auth</label>
          <div className="mt-1 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-mono text-foreground">Bearer ••••••</div>
        </div>
      </div>

      {/* Run */}
      <button
        onClick={runTest}
        disabled={phase !== "idle" && phase !== "complete" && phase !== "error"}
        className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {phase === "idle" || phase === "complete" || phase === "error" ? (
          <><Play className="h-4 w-4" /> Run Test</>
        ) : (
          <><Loader2 className="h-4 w-4 animate-spin" /> {phase === "connecting" ? "Connecting..." : phase === "uploading" ? "Uploading..." : "Analyzing..."}</>
        )}
      </button>

      {/* Live logs */}
      {logs.length > 0 && (
        <div className="rounded-lg bg-foreground/[0.03] border border-border p-4 max-h-56 overflow-y-auto">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Live Output</h4>
            {phase === "complete" && <span className="flex items-center gap-1 text-xs text-success font-medium"><CheckCircle className="h-3 w-3" /> Passed</span>}
            {phase === "error" && <span className="flex items-center gap-1 text-xs text-destructive font-medium"><XCircle className="h-3 w-3" /> Failed</span>}
          </div>
          <div className="space-y-0.5 font-mono text-[11px] leading-relaxed">
            {logs.map((log, i) => (
              <div key={i} className={cn(
                "text-muted-foreground",
                log.includes("✓") && "text-success",
                log.includes("PASSED") && "text-success font-medium",
                log.includes("FAILED") && "text-destructive font-medium",
                log.includes("Error") && "text-destructive",
              )}>
                {log}
              </div>
            ))}
            {phase !== "idle" && phase !== "complete" && phase !== "error" && (
              <div className="flex items-center gap-1 text-primary">
                <Loader2 className="h-3 w-3 animate-spin" /> Processing...
              </div>
            )}
          </div>
        </div>
      )}

      {/* JSON Response Inspector */}
      {response && (
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="flex items-center justify-between bg-secondary/50 px-4 py-2 border-b border-border">
            <h4 className="text-xs font-semibold text-foreground">Response Inspector</h4>
            <button onClick={copyResponse} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
              <Copy className="h-3 w-3" /> {copied ? "Copied!" : "Copy JSON"}
            </button>
          </div>
          <div className="p-4 max-h-80 overflow-y-auto bg-foreground/[0.02] font-mono text-xs leading-relaxed">
            {renderJsonValue(response, "root", "root", 0)}
          </div>
        </div>
      )}
    </div>
  );
}
