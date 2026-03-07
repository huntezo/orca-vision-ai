import { useState } from "react";
import { Clock, Sliders, Save, RefreshCw, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimeoutConfig {
  connectTimeout: number;
  readTimeout: number;
  writeTimeout: number;
  totalTimeout: number;
  retries: number;
  retryDelay: number;
  retryBackoff: "linear" | "exponential";
  circuitBreakerThreshold: number;
  circuitBreakerCooldown: number;
}

export function ProviderTimeoutSettings() {
  const [config, setConfig] = useState<TimeoutConfig>({
    connectTimeout: 5,
    readTimeout: 30,
    writeTimeout: 15,
    totalTimeout: 60,
    retries: 3,
    retryDelay: 1,
    retryBackoff: "exponential",
    circuitBreakerThreshold: 5,
    circuitBreakerCooldown: 30,
  });
  const [saved, setSaved] = useState(false);

  const update = (key: keyof TimeoutConfig, value: number | string) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 3000); };

  const InputField = ({ label, field, unit, min, max, hint }: { label: string; field: keyof TimeoutConfig; unit: string; min: number; max: number; hint?: string }) => (
    <div>
      <label className="flex items-center justify-between">
        <span className="text-xs font-medium text-foreground">{label}</span>
        <span className="text-[10px] text-muted-foreground">{unit}</span>
      </label>
      <input
        type="number"
        min={min}
        max={max}
        value={config[field] as number}
        onChange={(e) => update(field, Number(e.target.value))}
        className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
      />
      {hint && <p className="mt-0.5 text-[10px] text-muted-foreground">{hint}</p>}
    </div>
  );

  const totalEstimate = config.connectTimeout + config.readTimeout + (config.retries * config.retryDelay * (config.retryBackoff === "exponential" ? 2 : 1));

  return (
    <div className="stat-card space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Timeout & Retry Settings</h3>
        </div>
        <button onClick={save} className={cn(
          "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
          saved ? "bg-success/10 text-success" : "medical-gradient text-primary-foreground hover:opacity-90"
        )}>
          {saved ? <><RefreshCw className="h-3 w-3" /> Saved!</> : <><Save className="h-3 w-3" /> Save</>}
        </button>
      </div>

      {/* Connection timeouts */}
      <div>
        <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">Connection Timeouts</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <InputField label="Connect Timeout" field="connectTimeout" unit="seconds" min={1} max={30} hint="Max time to establish TCP connection" />
          <InputField label="Read Timeout" field="readTimeout" unit="seconds" min={5} max={300} hint="Max time waiting for AI response" />
          <InputField label="Write Timeout" field="writeTimeout" unit="seconds" min={5} max={120} hint="Max time for uploading image data" />
          <InputField label="Total Timeout" field="totalTimeout" unit="seconds" min={10} max={600} hint="Maximum end-to-end request time" />
        </div>
      </div>

      {/* Retry settings */}
      <div>
        <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">Retry Policy</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <InputField label="Max Retries" field="retries" unit="attempts" min={0} max={10} />
          <InputField label="Retry Delay" field="retryDelay" unit="seconds" min={0} max={30} />
          <div>
            <label className="text-xs font-medium text-foreground">Backoff Strategy</label>
            <select
              value={config.retryBackoff}
              onChange={(e) => update("retryBackoff", e.target.value)}
              className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="linear">Linear</option>
              <option value="exponential">Exponential</option>
            </select>
          </div>
        </div>
      </div>

      {/* Circuit breaker */}
      <div>
        <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">Circuit Breaker</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <InputField label="Failure Threshold" field="circuitBreakerThreshold" unit="consecutive failures" min={1} max={20} hint="Open circuit after N failures" />
          <InputField label="Cooldown Period" field="circuitBreakerCooldown" unit="seconds" min={10} max={300} hint="Wait before retrying after circuit opens" />
        </div>
      </div>

      {/* Worst-case estimate */}
      <div className="flex items-center gap-3 rounded-lg bg-warning/5 border border-warning/20 px-4 py-3">
        <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
        <div className="text-xs text-foreground">
          <span className="font-medium">Worst-case latency estimate:</span>{" "}
          ~{totalEstimate}s with {config.retries} retries ({config.retryBackoff} backoff).
          Total timeout cap: {config.totalTimeout}s.
        </div>
      </div>
    </div>
  );
}
