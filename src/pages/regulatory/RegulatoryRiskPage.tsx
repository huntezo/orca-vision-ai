import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  AlertTriangle, Plus, Shield, CheckCircle, Link2, Eye, X
} from "lucide-react";
import { toast } from "sonner";

interface RiskItem {
  id: string; hazard: string; severity: "negligible" | "minor" | "serious" | "critical";
  probability: "improbable" | "remote" | "occasional" | "probable" | "frequent";
  mitigation: string; residualRisk: string; linkedFeature: string;
  linkedTests: number; linkedFailures: number; status: "open" | "mitigated" | "accepted";
}

const INITIAL_RISKS: RiskItem[] = [
  { id: "r-001", hazard: "Incorrect cephalometric landmark placement", severity: "serious", probability: "occasional", mitigation: "Confidence threshold + mandatory clinician review before finalizing", residualRisk: "Minor — rare misplacement within 2mm tolerance", linkedFeature: "AI Analysis", linkedTests: 3, linkedFailures: 2, status: "mitigated" },
  { id: "r-002", hazard: "Incorrect angular measurement displayed", severity: "serious", probability: "remote", mitigation: "Measurement derived from validated landmarks; automated range checks flag outliers", residualRisk: "Negligible after landmark validation", linkedFeature: "Cephalometric Analysis", linkedTests: 2, linkedFailures: 1, status: "mitigated" },
  { id: "r-003", hazard: "Failed report generation with incomplete data", severity: "minor", probability: "occasional", mitigation: "Data completeness check before report generation; error notification to user", residualRisk: "Negligible — user cannot generate incomplete report", linkedFeature: "Reports", linkedTests: 1, linkedFailures: 0, status: "mitigated" },
  { id: "r-004", hazard: "Wrong diagnosis summary in AI output", severity: "critical", probability: "remote", mitigation: "Diagnosis is advisory only; labeled 'Clinical Decision Support' with disclaimer; requires clinician sign-off", residualRisk: "Minor — clearly labeled as non-diagnostic", linkedFeature: "AI Analysis", linkedTests: 4, linkedFailures: 1, status: "mitigated" },
  { id: "r-005", hazard: "Provider routing failure causing no AI response", severity: "minor", probability: "remote", mitigation: "Provider health checks + automatic fallback routing + timeout alerts", residualRisk: "Negligible with fallback active", linkedFeature: "AI Providers", linkedTests: 2, linkedFailures: 1, status: "mitigated" },
  { id: "r-006", hazard: "Unreviewed AI output shown as final clinical result", severity: "critical", probability: "improbable", mitigation: "All AI outputs marked 'Pending Review'; require explicit clinician approval before status changes to 'Finalized'", residualRisk: "Negligible — architectural control", linkedFeature: "Case Workspace", linkedTests: 1, linkedFailures: 0, status: "mitigated" },
  { id: "r-007", hazard: "CBCT segmentation error in implant planning zone", severity: "critical", probability: "occasional", mitigation: "Under development — validation dataset required before feature release", residualRisk: "Not yet assessed", linkedFeature: "3D Visualization", linkedTests: 0, linkedFailures: 0, status: "open" },
];

const severityLevels = ["negligible", "minor", "serious", "critical"] as const;
const probabilityLevels = ["improbable", "remote", "occasional", "probable", "frequent"] as const;

const riskScore: Record<string, Record<string, number>> = {
  negligible: { improbable: 1, remote: 1, occasional: 2, probable: 2, frequent: 3 },
  minor: { improbable: 1, remote: 2, occasional: 3, probable: 3, frequent: 4 },
  serious: { improbable: 2, remote: 3, occasional: 4, probable: 5, frequent: 5 },
  critical: { improbable: 3, remote: 4, occasional: 5, probable: 5, frequent: 5 },
};

const riskColor = (score: number) => {
  if (score <= 1) return "bg-success/20 text-success";
  if (score <= 2) return "bg-success/10 text-success";
  if (score === 3) return "bg-warning/20 text-warning";
  if (score === 4) return "bg-destructive/15 text-destructive";
  return "bg-destructive/25 text-destructive font-bold";
};

export default function RegulatoryRiskPage() {
  const [risks, setRisks] = useState(INITIAL_RISKS);
  const [viewRisk, setViewRisk] = useState<RiskItem | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newHazard, setNewHazard] = useState("");
  const [newSeverity, setNewSeverity] = useState<typeof severityLevels[number]>("minor");
  const [newProbability, setNewProbability] = useState<typeof probabilityLevels[number]>("remote");
  const [newMitigation, setNewMitigation] = useState("");
  const [newFeature, setNewFeature] = useState("AI Analysis");

  const openCount = risks.filter(r => r.status === "open").length;

  const handleNew = () => {
    if (!newHazard.trim()) { toast.error("Please describe the hazard"); return; }
    const item: RiskItem = {
      id: `r-${String(risks.length + 1).padStart(3, "0")}`,
      hazard: newHazard.trim(), severity: newSeverity, probability: newProbability,
      mitigation: newMitigation.trim() || "To be defined", residualRisk: "Not yet assessed",
      linkedFeature: newFeature, linkedTests: 0, linkedFailures: 0, status: "open",
    };
    setRisks(prev => [...prev, item]);
    setShowNew(false); setNewHazard(""); setNewMitigation("");
    toast.success("Risk item added");
  };

  const handleMitigate = (risk: RiskItem) => {
    setRisks(prev => prev.map(r => r.id === risk.id ? { ...r, status: "mitigated" as const } : r));
    toast.success(`${risk.id} marked as mitigated`);
    setViewRisk(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Risk Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">ISO 14971-aligned hazard analysis, risk matrix, and mitigation tracking</p>
        </div>
        <div className="flex items-center gap-3">
          {openCount > 0 && <span className="rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">{openCount} Open</span>}
          <button onClick={() => setShowNew(true)} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"><Plus className="h-4 w-4" /> Add Risk</button>
        </div>
      </div>

      {/* Risk Matrix */}
      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-4">Risk Matrix (Severity × Probability)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead><tr><th className="text-left py-2 px-3 text-muted-foreground font-medium w-24">Severity ↓ / Prob →</th>{probabilityLevels.map(p => <th key={p} className="text-center py-2 px-3 font-medium text-muted-foreground capitalize">{p}</th>)}</tr></thead>
            <tbody>
              {[...severityLevels].reverse().map(s => (
                <tr key={s} className="border-t border-border">
                  <td className="py-2 px-3 font-medium text-foreground capitalize">{s}</td>
                  {probabilityLevels.map(p => {
                    const score = riskScore[s][p];
                    const risksInCell = risks.filter(r => r.severity === s && r.probability === p);
                    return (
                      <td key={p} className={cn("text-center py-3 px-3 cursor-pointer hover:opacity-80", riskColor(score))}
                        onClick={() => { if (risksInCell.length > 0) setViewRisk(risksInCell[0]); }}>
                        <span className="font-mono font-bold text-sm">{score}</span>
                        {risksInCell.length > 0 && (
                          <div className="mt-1 flex items-center justify-center gap-1">
                            {risksInCell.map(r => (<span key={r.id} className="h-2 w-2 rounded-full bg-current opacity-60" title={r.hazard} />))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-4 mt-3 text-[9px] text-muted-foreground">
          <span className="flex items-center gap-1"><span className="h-2 w-6 rounded bg-success/20" /> Low (1-2)</span>
          <span className="flex items-center gap-1"><span className="h-2 w-6 rounded bg-warning/20" /> Medium (3)</span>
          <span className="flex items-center gap-1"><span className="h-2 w-6 rounded bg-destructive/20" /> High (4-5)</span>
          <span className="ml-2">• = risk item in cell</span>
        </div>
      </div>

      {/* Risk Register */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Risk Register</h3>
        {risks.map(risk => {
          const score = riskScore[risk.severity][risk.probability];
          return (
            <div key={risk.id} className={cn("stat-card hover:shadow-md transition-shadow cursor-pointer", risk.status === "open" && "border-destructive/20")}
              onClick={() => setViewRisk(risk)}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold", riskColor(score))}>Risk {score}</span>
                    <h4 className="text-sm font-semibold text-foreground">{risk.hazard}</h4>
                    <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-medium capitalize",
                      risk.status === "mitigated" ? "bg-success/10 text-success" : risk.status === "open" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"
                    )}>{risk.status}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 text-xs">
                    <div><p className="text-[10px] font-semibold text-muted-foreground">Mitigation</p><p className="text-foreground">{risk.mitigation}</p></div>
                    <div><p className="text-[10px] font-semibold text-muted-foreground">Residual Risk</p><p className="text-foreground">{risk.residualRisk}</p></div>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                    <span className="capitalize">Sev: {risk.severity} • Prob: {risk.probability}</span><span>•</span>
                    <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> {risk.linkedFeature}</span>
                    {risk.linkedTests > 0 && <><span>•</span><span>{risk.linkedTests} test{risk.linkedTests > 1 ? "s" : ""}</span></>}
                    {risk.linkedFailures > 0 && <><span>•</span><span className="text-warning">{risk.linkedFailures} failure{risk.linkedFailures > 1 ? "s" : ""}</span></>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* View Modal */}
      {viewRisk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewRisk(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{viewRisk.hazard}</h2>
              <button onClick={() => setViewRisk(null)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[{ l: "Severity", v: viewRisk.severity }, { l: "Probability", v: viewRisk.probability }, { l: "Risk Score", v: String(riskScore[viewRisk.severity][viewRisk.probability]) }, { l: "Status", v: viewRisk.status }, { l: "Feature", v: viewRisk.linkedFeature }, { l: "Tests", v: String(viewRisk.linkedTests) }].map(i => (
                <div key={i.l} className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">{i.l}</p><p className="text-sm font-medium text-foreground capitalize">{i.v}</p></div>
              ))}
            </div>
            <div className="rounded-lg border border-border p-3 mb-3"><p className="text-xs text-muted-foreground">Mitigation</p><p className="text-sm text-foreground mt-1">{viewRisk.mitigation}</p></div>
            <div className="rounded-lg border border-border p-3 mb-4"><p className="text-xs text-muted-foreground">Residual Risk</p><p className="text-sm text-foreground mt-1">{viewRisk.residualRisk}</p></div>
            <div className="flex justify-end gap-2">
              {viewRisk.status === "open" && (
                <button onClick={() => handleMitigate(viewRisk)} className="flex items-center gap-2 rounded-lg border border-success px-4 py-2 text-sm font-medium text-success hover:bg-success/10"><CheckCircle className="h-4 w-4" /> Mark Mitigated</button>
              )}
              <button onClick={() => setViewRisk(null)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* New Risk Modal */}
      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowNew(false)}>
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">Add Risk</h2>
              <button onClick={() => setShowNew(false)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-foreground mb-1">Hazard</label><textarea value={newHazard} onChange={e => setNewHazard(e.target.value)} placeholder="Describe the hazard..." className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none h-20" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium text-foreground mb-1">Severity</label><select value={newSeverity} onChange={e => setNewSeverity(e.target.value as any)} className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm capitalize focus:outline-none focus:ring-2 focus:ring-ring">{severityLevels.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-foreground mb-1">Probability</label><select value={newProbability} onChange={e => setNewProbability(e.target.value as any)} className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm capitalize focus:outline-none focus:ring-2 focus:ring-ring">{probabilityLevels.map(p => <option key={p} value={p}>{p}</option>)}</select></div>
              </div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Mitigation</label><input type="text" value={newMitigation} onChange={e => setNewMitigation(e.target.value)} placeholder="Mitigation strategy" className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Linked Feature</label><select value={newFeature} onChange={e => setNewFeature(e.target.value)} className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">{["AI Analysis", "Reports", "Radiology Viewer", "3D Visualization", "Case Workspace", "AI Providers", "Cephalometric Analysis"].map(f => <option key={f}>{f}</option>)}</select></div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowNew(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
              <button onClick={handleNew} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Add Risk</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
