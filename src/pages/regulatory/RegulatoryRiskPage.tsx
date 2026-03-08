import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  AlertTriangle, Plus, Shield, CheckCircle, Link2, Eye, X, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Tables } from "@/integrations/supabase/types";
import { useLanguage } from "@/contexts/LanguageContext";

type RiskRow = Tables<"risk_items">;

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
  const { t } = useLanguage();
  const { user } = useAuth();
  const [risks, setRisks] = useState<RiskRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewRisk, setViewRisk] = useState<RiskRow | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newHazard, setNewHazard] = useState("");
  const [newSeverity, setNewSeverity] = useState<typeof severityLevels[number]>("minor");
  const [newProbability, setNewProbability] = useState<typeof probabilityLevels[number]>("remote");
  const [newMitigation, setNewMitigation] = useState("");
  const [newFeature, setNewFeature] = useState("AI Analysis");

  useEffect(() => {
    if (!user) return;
    supabase.from("risk_items").select("*").order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) { toast.error("Failed to load risks"); console.error(error); }
        else setRisks(data || []);
        setLoading(false);
      });
  }, [user]);

  const openCount = risks.filter(r => r.status === "open").length;

  const handleNew = async () => {
    if (!newHazard.trim() || !user) { toast.error("Please describe the hazard"); return; }
    const { data, error } = await supabase.from("risk_items").insert({
      hazard: newHazard.trim(),
      severity: newSeverity,
      probability: newProbability,
      mitigation: newMitigation.trim() || "To be defined",
      residual_risk: "Not yet assessed",
      linked_feature: newFeature,
      linked_failure_ids: [],
      linked_test_evidence: [],
      status: "open",
      user_id: user.id,
    }).select().single();
    if (error) { toast.error("Failed to create risk"); console.error(error); return; }
    setRisks(prev => [data, ...prev]);
    setShowNew(false); setNewHazard(""); setNewMitigation("");
    toast.success("Risk item added");
  };

  const handleMitigate = async (risk: RiskRow) => {
    const { error } = await supabase.from("risk_items").update({ status: "mitigated" }).eq("id", risk.id);
    if (error) { toast.error("Failed to update"); return; }
    setRisks(prev => prev.map(r => r.id === risk.id ? { ...r, status: "mitigated" } : r));
    toast.success(`Risk marked as mitigated`);
    setViewRisk(null);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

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
        {risks.length === 0 && <div className="stat-card text-center py-12"><p className="text-sm text-muted-foreground">No risk items yet.</p></div>}
        {risks.map(risk => {
          const score = riskScore[risk.severity]?.[risk.probability] || 1;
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
                    <div><p className="text-[10px] font-semibold text-muted-foreground">Mitigation</p><p className="text-foreground">{risk.mitigation || "N/A"}</p></div>
                    <div><p className="text-[10px] font-semibold text-muted-foreground">Residual Risk</p><p className="text-foreground">{risk.residual_risk || "N/A"}</p></div>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                    <span className="capitalize">Sev: {risk.severity} • Prob: {risk.probability}</span><span>•</span>
                    <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> {risk.linked_feature || "N/A"}</span>
                    {(risk.linked_test_evidence?.length || 0) > 0 && <><span>•</span><span>{risk.linked_test_evidence?.length} test{(risk.linked_test_evidence?.length || 0) > 1 ? "s" : ""}</span></>}
                    {(risk.linked_failure_ids?.length || 0) > 0 && <><span>•</span><span className="text-warning">{risk.linked_failure_ids?.length} failure{(risk.linked_failure_ids?.length || 0) > 1 ? "s" : ""}</span></>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {viewRisk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewRisk(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{viewRisk.hazard}</h2>
              <button onClick={() => setViewRisk(null)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[{ l: "Severity", v: viewRisk.severity }, { l: "Probability", v: viewRisk.probability }, { l: "Risk Score", v: String(riskScore[viewRisk.severity]?.[viewRisk.probability] || "N/A") }, { l: "Status", v: viewRisk.status }, { l: "Feature", v: viewRisk.linked_feature || "N/A" }, { l: "Tests", v: String(viewRisk.linked_test_evidence?.length || 0) }].map(i => (
                <div key={i.l} className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">{i.l}</p><p className="text-sm font-medium text-foreground capitalize">{i.v}</p></div>
              ))}
            </div>
            <div className="rounded-lg border border-border p-3 mb-3"><p className="text-xs text-muted-foreground">Mitigation</p><p className="text-sm text-foreground mt-1">{viewRisk.mitigation || "N/A"}</p></div>
            <div className="rounded-lg border border-border p-3 mb-4"><p className="text-xs text-muted-foreground">Residual Risk</p><p className="text-sm text-foreground mt-1">{viewRisk.residual_risk || "N/A"}</p></div>
            <div className="flex justify-end gap-2">
              {viewRisk.status === "open" && (
                <button onClick={() => handleMitigate(viewRisk)} className="flex items-center gap-2 rounded-lg border border-success px-4 py-2 text-sm font-medium text-success hover:bg-success/10"><CheckCircle className="h-4 w-4" /> Mark Mitigated</button>
              )}
              <button onClick={() => setViewRisk(null)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Close</button>
            </div>
          </div>
        </div>
      )}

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
