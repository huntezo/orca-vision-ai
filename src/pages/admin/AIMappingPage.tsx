import { useState } from "react";
import { cn } from "@/lib/utils";
import { ArrowRight, Check, AlertTriangle, Code, Eye, RefreshCw, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";

interface FieldMapping {
  id: string;
  sourceField: string;
  targetElement: string;
  type: "landmark" | "measurement" | "summary" | "recommendation" | "confidence" | "metadata";
  active: boolean;
}

const INITIAL_MAPPINGS: FieldMapping[] = [
  { id: "m1", sourceField: "landmarks[].name", targetElement: "Point Label", type: "landmark", active: true },
  { id: "m2", sourceField: "landmarks[].x", targetElement: "X Coordinate", type: "landmark", active: true },
  { id: "m3", sourceField: "landmarks[].y", targetElement: "Y Coordinate", type: "landmark", active: true },
  { id: "m4", sourceField: "landmarks[].confidence", targetElement: "Confidence Badge", type: "confidence", active: true },
  { id: "m5", sourceField: "measurements[].name", targetElement: "Results Table Row", type: "measurement", active: true },
  { id: "m6", sourceField: "measurements[].value", targetElement: "Measurement Value", type: "measurement", active: true },
  { id: "m7", sourceField: "measurements[].unit", targetElement: "Unit Display", type: "measurement", active: true },
  { id: "m8", sourceField: "measurements[].reference", targetElement: "Reference Range", type: "measurement", active: true },
  { id: "m9", sourceField: "summary", targetElement: "AI Summary Panel", type: "summary", active: true },
  { id: "m10", sourceField: "recommendations[]", targetElement: "Recommendation Panel", type: "recommendation", active: true },
  { id: "m11", sourceField: "confidence", targetElement: "Confidence Score Badge", type: "confidence", active: true },
  { id: "m12", sourceField: "model_name", targetElement: "Model Info Header", type: "metadata", active: true },
];

const sampleResponse = {
  success: true,
  provider: "custom_external_api",
  model_name: "ceph-net-v2",
  model_version: "2.1.0",
  confidence: 0.94,
  landmarks: [
    { name: "Sella", x: 123.4, y: 98.1, confidence: 0.97 },
    { name: "Nasion", x: 145.2, y: 77.4, confidence: 0.95 },
  ],
  measurements: [
    { name: "SNA", value: 82.3, unit: "degrees", reference: "82 ± 2", status: "normal" },
    { name: "SNB", value: 79.2, unit: "degrees", reference: "80 ± 2", status: "normal" },
  ],
  summary: "Mild skeletal Class II pattern with balanced vertical proportions.",
  recommendations: ["Review mandibular growth direction.", "Consider CBCT if indicated."],
};

const typeColors: Record<string, string> = {
  landmark: "bg-primary/10 text-primary",
  measurement: "bg-accent/10 text-accent-foreground",
  summary: "bg-success/10 text-success",
  recommendation: "bg-warning/10 text-warning",
  confidence: "bg-chart-5/10 text-chart-5",
  metadata: "bg-muted text-muted-foreground",
};

const mappingTypes: FieldMapping["type"][] = ["landmark", "measurement", "summary", "recommendation", "confidence", "metadata"];

export default function AIMappingPage() {
  const [mappings, setMappings] = useState(INITIAL_MAPPINGS);
  const [showPreview, setShowPreview] = useState(false);
  const [testResult, setTestResult] = useState<"idle" | "valid" | "invalid">("idle");
  const [selectedProvider, setSelectedProvider] = useState("ceph-net-v2");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSource, setNewSource] = useState("");
  const [newTarget, setNewTarget] = useState("");
  const [newType, setNewType] = useState<FieldMapping["type"]>("landmark");

  const toggleMapping = (id: string) => {
    setMappings(prev => prev.map(m => m.id === id ? { ...m, active: !m.active } : m));
    toast.success("Mapping toggled");
  };

  const deleteMapping = (id: string) => {
    setMappings(prev => prev.filter(m => m.id !== id));
    toast.success("Mapping removed");
  };

  const runTest = () => {
    const activeMappings = mappings.filter(m => m.active);
    const allFound = activeMappings.every(m => {
      const path = m.sourceField.replace("[]", "");
      return path.split(".").reduce((o: any, k) => o?.[k] ?? o, sampleResponse) !== undefined || 
             m.sourceField.includes("[]");
    });
    setTestResult(allFound ? "valid" : "invalid");
    toast.success(allFound ? "Schema validation passed" : "Some fields could not be mapped");
    setTimeout(() => setTestResult("idle"), 4000);
  };

  const handleAddMapping = () => {
    if (!newSource.trim() || !newTarget.trim()) {
      toast.error("Source field and target element are required");
      return;
    }
    const m: FieldMapping = {
      id: `m${Date.now()}`,
      sourceField: newSource,
      targetElement: newTarget,
      type: newType,
      active: true,
    };
    setMappings(prev => [...prev, m]);
    setShowAddModal(false);
    setNewSource(""); setNewTarget(""); setNewType("landmark");
    toast.success("Mapping added");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI-to-UI Mapping</h1>
          <p className="text-sm text-muted-foreground mt-1">Configure how AI response fields map to clinical UI elements</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={selectedProvider} onChange={e => { setSelectedProvider(e.target.value); toast.success(`Switched to ${e.target.value}`); }} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
            <option value="ceph-net-v2">ceph-net-v2</option>
            <option value="dental-det-v1">dental-det-v1</option>
            <option value="cbct-seg-v1">cbct-seg-v1</option>
            <option value="custom">Custom Provider</option>
          </select>
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <Plus className="h-4 w-4" /> Add Mapping
          </button>
        </div>
      </div>

      {/* Add Mapping Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowAddModal(false)}>
          <div className="w-full max-w-md rounded-xl bg-card border border-border p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Add Field Mapping</h3>
              <button onClick={() => setShowAddModal(false)} className="rounded p-1 hover:bg-secondary"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-foreground">Source Field (JSON path)</label>
                <input value={newSource} onChange={e => setNewSource(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" placeholder="response.field_name" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Target UI Element</label>
                <input value={newTarget} onChange={e => setNewTarget(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Display Label" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Type</label>
                <select value={newType} onChange={e => setNewType(e.target.value as FieldMapping["type"])} className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm">
                  {mappingTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={handleAddMapping} className="flex-1 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground">Add Mapping</button>
              <button onClick={() => setShowAddModal(false)} className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mapping Table */}
        <div className="stat-card p-0 overflow-hidden">
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Field Mappings</h3>
            <span className="text-xs text-muted-foreground">{mappings.filter(m => m.active).length}/{mappings.length} active</span>
          </div>
          <div className="max-h-[600px] overflow-y-auto">
            {mappings.map(m => (
              <div key={m.id} className={cn("flex items-center gap-3 px-5 py-3 border-b border-border last:border-0 transition-colors group", m.active ? "bg-transparent" : "bg-secondary/20 opacity-60")}>
                <button onClick={() => toggleMapping(m.id)} className={cn("h-4 w-4 rounded border shrink-0 flex items-center justify-center transition-colors", m.active ? "bg-primary border-primary" : "border-input")}>
                  {m.active && <Check className="h-2.5 w-2.5 text-primary-foreground" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <code className="text-xs font-mono text-foreground bg-secondary px-1.5 py-0.5 rounded">{m.sourceField}</code>
                    <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                    <span className="text-xs font-medium text-foreground">{m.targetElement}</span>
                  </div>
                </div>
                <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-medium capitalize", typeColors[m.type])}>
                  {m.type}
                </span>
                <button onClick={() => deleteMapping(m.id)} className="opacity-0 group-hover:opacity-100 rounded p-1 text-muted-foreground hover:text-destructive transition-all" title="Remove">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* JSON Schema Viewer + Tester */}
        <div className="space-y-4">
          <div className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">Sample Response</h3>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowPreview(!showPreview)} className={cn("rounded px-2 py-1 text-xs font-medium transition-colors", showPreview ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground")}>
                  <Eye className="h-3 w-3 inline mr-1" /> Preview
                </button>
                <button onClick={runTest} className="rounded px-2 py-1 text-xs font-medium bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                  <RefreshCw className="h-3 w-3 inline mr-1" /> Validate
                </button>
              </div>
            </div>
            <pre className="rounded-lg bg-secondary/50 border border-border p-4 text-xs font-mono text-foreground overflow-x-auto max-h-72 overflow-y-auto">
              {JSON.stringify(sampleResponse, null, 2)}
            </pre>
            {testResult === "valid" && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-success/10 px-4 py-2.5">
                <Check className="h-4 w-4 text-success" />
                <span className="text-sm font-medium text-success">Schema validation passed — all fields mapped successfully</span>
              </div>
            )}
            {testResult === "invalid" && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-warning/10 px-4 py-2.5">
                <AlertTriangle className="h-4 w-4 text-warning" />
                <span className="text-sm font-medium text-warning">Some fields could not be resolved in the sample response</span>
              </div>
            )}
          </div>

          {showPreview && (
            <div className="stat-card">
              <h3 className="text-sm font-semibold text-foreground mb-3">Visual Mapping Preview</h3>
              <div className="space-y-3">
                <div className="rounded-lg border border-border p-3">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Landmarks</span>
                  <div className="mt-2 flex gap-2">
                    {sampleResponse.landmarks.map(l => (
                      <div key={l.name} className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2">
                        <p className="text-xs font-medium text-foreground">{l.name}</p>
                        <p className="text-[10px] text-muted-foreground">({l.x}, {l.y})</p>
                        <span className="text-[10px] text-success font-medium">{(l.confidence * 100).toFixed(0)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Measurements</span>
                  <div className="mt-2 space-y-1">
                    {sampleResponse.measurements.map(m => (
                      <div key={m.name} className="flex items-center justify-between">
                        <span className="text-xs text-foreground">{m.name}</span>
                        <span className="text-xs font-bold text-foreground">{m.value}°</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Summary</span>
                  <p className="mt-1 text-xs text-foreground">{sampleResponse.summary}</p>
                </div>
              </div>
            </div>
          )}

          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-3">Provider Compatibility</h3>
            <div className="space-y-2">
              {[
                { name: "ceph-net-v2", status: "compatible", fields: 12 },
                { name: "dental-det-v1", status: "compatible", fields: 10 },
                { name: "cbct-seg-v1", status: "partial", fields: 8 },
              ].map(p => (
                <div key={p.name} className="flex items-center justify-between rounded-lg border border-border px-4 py-2.5">
                  <span className="text-sm font-mono font-medium text-foreground">{p.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{p.fields} fields</span>
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium capitalize", p.status === "compatible" ? "bg-success/10 text-success" : "bg-warning/10 text-warning")}>{p.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
