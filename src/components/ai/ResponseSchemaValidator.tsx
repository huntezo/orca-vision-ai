import { useState } from "react";
import { CheckCircle, XCircle, AlertTriangle, FileJson, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SchemaField {
  path: string;
  expected: string;
  required: boolean;
  status: "pass" | "fail" | "warn" | "pending";
  actual?: string;
}

const schemaDefinition: SchemaField[] = [
  { path: "success", expected: "boolean", required: true, status: "pending" },
  { path: "provider", expected: "string", required: true, status: "pending" },
  { path: "model_name", expected: "string", required: true, status: "pending" },
  { path: "model_version", expected: "string", required: true, status: "pending" },
  { path: "processing_time_ms", expected: "number", required: true, status: "pending" },
  { path: "confidence", expected: "number (0-1)", required: true, status: "pending" },
  { path: "landmarks", expected: "array", required: true, status: "pending" },
  { path: "landmarks[].name", expected: "string", required: true, status: "pending" },
  { path: "landmarks[].x", expected: "number", required: true, status: "pending" },
  { path: "landmarks[].y", expected: "number", required: true, status: "pending" },
  { path: "landmarks[].confidence", expected: "number (0-1)", required: true, status: "pending" },
  { path: "measurements", expected: "array", required: true, status: "pending" },
  { path: "measurements[].name", expected: "string", required: true, status: "pending" },
  { path: "measurements[].value", expected: "number", required: true, status: "pending" },
  { path: "measurements[].unit", expected: "string", required: true, status: "pending" },
  { path: "measurements[].reference", expected: "string", required: false, status: "pending" },
  { path: "summary", expected: "string", required: true, status: "pending" },
  { path: "recommendations", expected: "array<string>", required: false, status: "pending" },
  { path: "raw_output", expected: "object", required: false, status: "pending" },
];

export function ResponseSchemaValidator() {
  const [jsonInput, setJsonInput] = useState("");
  const [results, setResults] = useState<SchemaField[] | null>(null);
  const [validating, setValidating] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const loadSample = () => {
    const sample = JSON.stringify({
      success: true,
      provider: "custom_external_api",
      model_name: "ceph-net-v2",
      model_version: "2.1.0",
      processing_time_ms: 1280,
      confidence: 0.94,
      landmarks: [
        { name: "Sella", x: 123.4, y: 98.1, confidence: 0.97 },
        { name: "Nasion", x: 145.2, y: 77.4, confidence: 0.95 },
      ],
      measurements: [
        { name: "SNA", value: 82.3, unit: "degrees", reference: "82 ± 2" },
        { name: "ANB", value: 3.1, unit: "degrees", reference: "2 ± 2" },
      ],
      summary: "Mild skeletal Class II pattern.",
      recommendations: ["Review mandibular growth."],
      raw_output: {},
    }, null, 2);
    setJsonInput(sample);
  };

  const validate = () => {
    setValidating(true);
    setParseError(null);
    setResults(null);

    setTimeout(() => {
      try {
        const parsed = JSON.parse(jsonInput);
        const newResults = schemaDefinition.map((field) => {
          const copy = { ...field };
          const pathParts = field.path.replace(/\[\]/g, ".0").split(".");
          let current: unknown = parsed;
          for (const part of pathParts) {
            if (current == null || typeof current !== "object") { current = undefined; break; }
            current = (current as Record<string, unknown>)[part];
          }

          if (current === undefined) {
            copy.status = field.required ? "fail" : "warn";
            copy.actual = "missing";
          } else {
            const actualType = Array.isArray(current) ? "array" : typeof current;
            const expectedBase = field.expected.split(" ")[0].replace("array<string>", "array");
            if (actualType === expectedBase || (expectedBase === "array" && Array.isArray(current))) {
              copy.status = "pass";
              copy.actual = actualType;
            } else {
              copy.status = "fail";
              copy.actual = actualType;
            }
          }
          return copy;
        });
        setResults(newResults);
      } catch (e) {
        setParseError(e instanceof Error ? e.message : "Invalid JSON");
      }
      setValidating(false);
    }, 800);
  };

  const passCount = results?.filter((r) => r.status === "pass").length ?? 0;
  const failCount = results?.filter((r) => r.status === "fail").length ?? 0;
  const warnCount = results?.filter((r) => r.status === "warn").length ?? 0;

  return (
    <div className="stat-card space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileJson className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Response Schema Validator</h3>
        </div>
        <button onClick={loadSample} className="text-xs font-medium text-primary hover:underline">Load sample</button>
      </div>
      <p className="text-xs text-muted-foreground">Paste an AI provider JSON response to validate it against the ORCA expected schema.</p>

      <textarea
        value={jsonInput}
        onChange={(e) => setJsonInput(e.target.value)}
        className="w-full rounded-lg border border-input bg-background px-4 py-3 text-xs font-mono placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        rows={10}
        placeholder='{\n  "success": true,\n  "landmarks": [...],\n  ...\n}'
      />

      {parseError && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-2.5 text-xs text-destructive font-medium">
          <XCircle className="h-3.5 w-3.5 shrink-0" /> JSON Parse Error: {parseError}
        </div>
      )}

      <button
        onClick={validate}
        disabled={!jsonInput.trim() || validating}
        className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {validating ? <><Loader2 className="h-4 w-4 animate-spin" /> Validating...</> : <><FileJson className="h-4 w-4" /> Validate Schema</>}
      </button>

      {results && (
        <>
          <div className="flex items-center gap-4 rounded-lg bg-secondary/50 px-4 py-3">
            <span className="flex items-center gap-1.5 text-xs font-medium text-success"><CheckCircle className="h-3.5 w-3.5" /> {passCount} passed</span>
            {warnCount > 0 && <span className="flex items-center gap-1.5 text-xs font-medium text-warning"><AlertTriangle className="h-3.5 w-3.5" /> {warnCount} optional missing</span>}
            {failCount > 0 && <span className="flex items-center gap-1.5 text-xs font-medium text-destructive"><XCircle className="h-3.5 w-3.5" /> {failCount} failed</span>}
          </div>

          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-secondary/30 border-b border-border">
                  <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Field Path</th>
                  <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Expected</th>
                  <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Actual</th>
                  <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Required</th>
                  <th className="px-4 py-2.5 text-center text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i} className="border-b border-border last:border-0 hover:bg-secondary/20">
                    <td className="px-4 py-2 text-xs font-mono text-foreground">{r.path}</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">{r.expected}</td>
                    <td className="px-4 py-2 text-xs font-mono text-muted-foreground">{r.actual ?? "—"}</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">{r.required ? "Yes" : "No"}</td>
                    <td className="px-4 py-2 text-center">
                      {r.status === "pass" && <CheckCircle className="h-3.5 w-3.5 text-success mx-auto" />}
                      {r.status === "fail" && <XCircle className="h-3.5 w-3.5 text-destructive mx-auto" />}
                      {r.status === "warn" && <AlertTriangle className="h-3.5 w-3.5 text-warning mx-auto" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
