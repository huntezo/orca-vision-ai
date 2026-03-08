import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  AlertTriangle, Plus, Shield, CheckCircle, Link2, Eye
} from "lucide-react";

interface RiskItem {
  id: string;
  hazard: string;
  severity: "negligible" | "minor" | "serious" | "critical";
  probability: "improbable" | "remote" | "occasional" | "probable" | "frequent";
  mitigation: string;
  residualRisk: string;
  linkedFeature: string;
  linkedTests: number;
  linkedFailures: number;
  status: "open" | "mitigated" | "accepted";
}

const MOCK_RISKS: RiskItem[] = [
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
  const openCount = MOCK_RISKS.filter(r => r.status === "open").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Risk Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">ISO 14971-aligned hazard analysis, risk matrix, and mitigation tracking</p>
        </div>
        <div className="flex items-center gap-3">
          {openCount > 0 && <span className="rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">{openCount} Open</span>}
          <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground"><Plus className="h-4 w-4" /> Add Risk</button>
        </div>
      </div>

      {/* Risk Matrix */}
      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-4">Risk Matrix (Severity × Probability)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="text-left py-2 px-3 text-muted-foreground font-medium w-24">Severity ↓ / Prob →</th>
                {probabilityLevels.map(p => <th key={p} className="text-center py-2 px-3 font-medium text-muted-foreground capitalize">{p}</th>)}
              </tr>
            </thead>
            <tbody>
              {[...severityLevels].reverse().map(s => (
                <tr key={s} className="border-t border-border">
                  <td className="py-2 px-3 font-medium text-foreground capitalize">{s}</td>
                  {probabilityLevels.map(p => {
                    const score = riskScore[s][p];
                    const risksInCell = MOCK_RISKS.filter(r => r.severity === s && r.probability === p);
                    return (
                      <td key={p} className={cn("text-center py-3 px-3", riskColor(score))}>
                        <span className="font-mono font-bold text-sm">{score}</span>
                        {risksInCell.length > 0 && (
                          <div className="mt-1 flex items-center justify-center gap-1">
                            {risksInCell.map(r => (
                              <span key={r.id} className="h-2 w-2 rounded-full bg-current opacity-60" title={r.hazard} />
                            ))}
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
        {MOCK_RISKS.map(risk => {
          const score = riskScore[risk.severity][risk.probability];
          return (
            <div key={risk.id} className={cn("stat-card hover:shadow-md transition-shadow", risk.status === "open" && "border-destructive/20")}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold", riskColor(score))}>Risk {score}</span>
                    <h4 className="text-sm font-semibold text-foreground">{risk.hazard}</h4>
                    <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-medium capitalize",
                      risk.status === "mitigated" ? "bg-success/10 text-success" : risk.status === "open" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"
                    )}>{risk.status}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 text-xs">
                    <div>
                      <p className="text-[10px] font-semibold text-muted-foreground">Mitigation</p>
                      <p className="text-foreground">{risk.mitigation}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-muted-foreground">Residual Risk</p>
                      <p className="text-foreground">{risk.residualRisk}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                    <span className="capitalize">Sev: {risk.severity} • Prob: {risk.probability}</span>
                    <span>•</span>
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
    </div>
  );
}
