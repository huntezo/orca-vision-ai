import { useState } from "react";
import {
  Server, Plus, CheckCircle, XCircle, AlertTriangle, Play, Settings,
  Trash2, RefreshCw, TerminalSquare, Shield, FileJson, Clock, ScrollText
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ProviderTestConsole } from "@/components/ai/ProviderTestConsole";
import { EndpointValidator } from "@/components/ai/EndpointValidator";
import { ResponseSchemaValidator } from "@/components/ai/ResponseSchemaValidator";
import { ProviderTimeoutSettings } from "@/components/ai/ProviderTimeoutSettings";
import { AIJobLogsViewer } from "@/components/ai/AIJobLogsViewer";

interface AIProvider {
  id: string;
  name: string;
  type: "external_api" | "local_model" | "edge_node" | "custom_model";
  endpoint: string;
  model: string;
  version: string;
  isPrimary: boolean;
  isFallback: boolean;
  isActive: boolean;
  health: "healthy" | "degraded" | "down";
  latency: number;
  timeout: number;
}

const mockProviders: AIProvider[] = [
  { id: "1", name: "ORCA Cloud API", type: "external_api", endpoint: "https://api.orca-ai.com/v2", model: "ceph-net-v2", version: "2.1.0", isPrimary: true, isFallback: false, isActive: true, health: "healthy", latency: 245, timeout: 30 },
  { id: "2", name: "Local Inference", type: "local_model", endpoint: "http://localhost:8080", model: "ceph-net-lite", version: "1.8.0", isPrimary: false, isFallback: true, isActive: true, health: "healthy", latency: 180, timeout: 15 },
  { id: "3", name: "Edge Node Cairo", type: "edge_node", endpoint: "https://edge-cairo.orca.io", model: "ceph-net-v2", version: "2.0.5", isPrimary: false, isFallback: false, isActive: true, health: "degraded", latency: 520, timeout: 30 },
  { id: "4", name: "Custom Research Model", type: "custom_model", endpoint: "https://research.lab/api", model: "ceph-exp-v3", version: "3.0.0-beta", isPrimary: false, isFallback: false, isActive: false, health: "down", latency: 0, timeout: 60 },
];

const healthStyles = {
  healthy: { color: "text-success", bg: "bg-success/10", label: "Healthy" },
  degraded: { color: "text-warning", bg: "bg-warning/10", label: "Degraded" },
  down: { color: "text-destructive", bg: "bg-destructive/10", label: "Down" },
};

const typeLabels: Record<string, string> = {
  external_api: "External API",
  local_model: "Local Model",
  edge_node: "Edge Node",
  custom_model: "Custom Model",
};

type Tab = "providers" | "test" | "validator" | "schema" | "timeouts" | "logs";

const tabs: { id: Tab; label: string; icon: typeof Server }[] = [
  { id: "providers", label: "Providers", icon: Server },
  { id: "test", label: "Test Console", icon: TerminalSquare },
  { id: "validator", label: "Endpoint Validator", icon: Shield },
  { id: "schema", label: "Schema Validator", icon: FileJson },
  { id: "timeouts", label: "Timeout Settings", icon: Clock },
  { id: "logs", label: "Job Logs", icon: ScrollText },
];

export default function AIProvidersPage() {
  const [activeTab, setActiveTab] = useState<Tab>("providers");
  const [showAddForm, setShowAddForm] = useState(false);
  const [testingProvider, setTestingProvider] = useState<AIProvider | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Providers</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage AI model endpoints, test integrations, and monitor jobs</p>
        </div>
        {activeTab === "providers" && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Plus className="h-4 w-4" /> Add Provider
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-border pb-px">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-xs font-medium transition-colors border-b-2 -mb-px",
              activeTab === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "providers" && (
        <div className="space-y-4">
          {/* Add Provider Form */}
          {showAddForm && (
            <div className="stat-card">
              <h3 className="text-sm font-semibold text-foreground mb-4">New AI Provider</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground">Provider Name</label>
                  <input className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" placeholder="My AI Provider" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Type</label>
                  <select className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    <option>External API</option>
                    <option>Local Model</option>
                    <option>Edge Node</option>
                    <option>Custom Model</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">API Endpoint</label>
                  <input className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" placeholder="https://api.example.com/v1" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">API Key / Token</label>
                  <input type="password" className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" placeholder="sk-..." />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Model Name</label>
                  <input className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" placeholder="ceph-net-v2" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Model Version</label>
                  <input className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" placeholder="2.1.0" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Timeout (seconds)</label>
                  <input type="number" className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" defaultValue={30} />
                </div>
                <div className="flex items-end gap-4">
                  <label className="flex items-center gap-2 text-sm text-foreground">
                    <input type="checkbox" className="rounded border-input" /> Primary
                  </label>
                  <label className="flex items-center gap-2 text-sm text-foreground">
                    <input type="checkbox" className="rounded border-input" /> Fallback
                  </label>
                  <label className="flex items-center gap-2 text-sm text-foreground">
                    <input type="checkbox" defaultChecked className="rounded border-input" /> Active
                  </label>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <button className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">Save Provider</button>
                <button onClick={() => setShowAddForm(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">Cancel</button>
              </div>
            </div>
          )}

          {/* Providers list */}
          {mockProviders.map((provider) => {
            const hs = healthStyles[provider.health];
            return (
              <div key={provider.id} className="stat-card">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={cn("rounded-xl p-3", hs.bg)}>
                      <Server className={cn("h-5 w-5", hs.color)} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-foreground">{provider.name}</h3>
                        {provider.isPrimary && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">Primary</span>}
                        {provider.isFallback && <span className="rounded-full bg-warning/10 px-2 py-0.5 text-[10px] font-medium text-warning">Fallback</span>}
                        {!provider.isActive && <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">Inactive</span>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{typeLabels[provider.type]} • {provider.model} v{provider.version}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 font-mono">{provider.endpoint}</p>
                      <div className="mt-2 flex items-center gap-4">
                        <span className={cn("flex items-center gap-1 text-xs font-medium", hs.color)}>
                          {provider.health === "healthy" ? <CheckCircle className="h-3 w-3" /> : provider.health === "degraded" ? <AlertTriangle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          {hs.label}
                        </span>
                        {provider.latency > 0 && <span className="text-xs text-muted-foreground">{provider.latency}ms latency</span>}
                        <span className="text-xs text-muted-foreground">Timeout: {provider.timeout}s</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setTestingProvider(testingProvider?.id === provider.id ? null : provider)}
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                        testingProvider?.id === provider.id
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border text-foreground hover:bg-secondary"
                      )}
                    >
                      <TerminalSquare className="h-3 w-3" /> Test Console
                    </button>
                    <button className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><RefreshCw className="h-4 w-4" /></button>
                    <button className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><Settings className="h-4 w-4" /></button>
                    <button className="rounded-lg p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>

                {/* Inline test console */}
                {testingProvider?.id === provider.id && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <ProviderTestConsole provider={provider} onClose={() => setTestingProvider(null)} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "test" && (
        <div className="space-y-4">
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-2">Select a provider to test</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {mockProviders.filter(p => p.isActive).map((p) => (
                <button
                  key={p.id}
                  onClick={() => setTestingProvider(p)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border p-4 text-left transition-colors",
                    testingProvider?.id === p.id ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/30"
                  )}
                >
                  <div className={cn("rounded-lg p-2", healthStyles[p.health].bg)}>
                    <Server className={cn("h-4 w-4", healthStyles[p.health].color)} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.model} v{p.version}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
          {testingProvider && (
            <ProviderTestConsole provider={testingProvider} onClose={() => setTestingProvider(null)} />
          )}
        </div>
      )}

      {activeTab === "validator" && <EndpointValidator />}
      {activeTab === "schema" && <ResponseSchemaValidator />}
      {activeTab === "timeouts" && <ProviderTimeoutSettings />}
      {activeTab === "logs" && <AIJobLogsViewer />}
    </div>
  );
}
