import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  FileCheck, Plus, CheckCircle, Clock, AlertTriangle, XCircle,
  Link2, Shield, Globe, Eye, X, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Tables } from "@/integrations/supabase/types";
import { useLanguage } from "@/contexts/LanguageContext";

type ClaimRow = Tables<"model_claims">;
type ClaimStatus = "draft" | "pending_review" | "approved" | "rejected";

const statusConfig: Record<ClaimStatus, { label: string; color: string; icon: typeof CheckCircle }> = {
  draft: { label: "Draft", color: "text-muted-foreground bg-muted/50", icon: FileCheck },
  pending_review: { label: "Pending Review", color: "text-warning bg-warning/10", icon: Clock },
  approved: { label: "Approved", color: "text-success bg-success/10", icon: CheckCircle },
  rejected: { label: "Rejected", color: "text-destructive bg-destructive/10", icon: XCircle },
};

export default function RegulatoryClaimsPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [claims, setClaims] = useState<ClaimRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [viewClaim, setViewClaim] = useState<ClaimRow | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newClaim, setNewClaim] = useState("");
  const [newUse, setNewUse] = useState("");
  const [newModule, setNewModule] = useState("AI Analysis");
  const [newRegion, setNewRegion] = useState("EU (CE)");

  useEffect(() => {
    if (!user) return;
    supabase.from("model_claims").select("*").order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) { toast.error("Failed to load claims"); console.error(error); }
        else setClaims(data || []);
        setLoading(false);
      });
  }, [user]);

  const hasGap = (c: ClaimRow) => !c.linked_evidence_ids || c.linked_evidence_ids.length === 0;
  const gapCount = claims.filter(c => hasGap(c)).length;
  const filtered = filterStatus === "all" ? claims : claims.filter(c => c.status === filterStatus);

  const handleNew = async () => {
    if (!newClaim.trim() || !user) { toast.error("Please enter a claim"); return; }
    const { data, error } = await supabase.from("model_claims").insert({
      claim_text: newClaim.trim(),
      intended_use: newUse.trim() || "To be defined",
      related_module: newModule,
      region_scope: newRegion,
      linked_evidence_ids: [],
      status: "draft" as const,
      user_id: user.id,
    }).select().single();
    if (error) { toast.error("Failed to create claim"); console.error(error); return; }
    setClaims(prev => [data, ...prev]);
    setShowNew(false); setNewClaim(""); setNewUse("");
    toast.success("New claim created");
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Claims Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Product claims, intended-use statements, and evidence linkage</p>
        </div>
        <div className="flex items-center gap-3">
          {gapCount > 0 && (<span className="flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive"><AlertTriangle className="h-3.5 w-3.5" /> {gapCount} unsupported</span>)}
          <button onClick={() => setShowNew(true)} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"><Plus className="h-4 w-4" /> New Claim</button>
        </div>
      </div>

      {gapCount > 0 && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div><h4 className="text-sm font-semibold text-destructive">Evidence Gap Detected</h4><p className="text-xs text-muted-foreground mt-0.5">{gapCount} claim{gapCount > 1 ? "s have" : " has"} no linked evidence.</p></div>
        </div>
      )}

      <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-0.5 w-fit">
        {["all", "approved", "pending_review", "draft"].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors capitalize",
              filterStatus === s ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            {s === "all" ? `All (${claims.length})` : s === "pending_review" ? "Pending" : s}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="stat-card text-center py-12"><p className="text-sm text-muted-foreground">No claims found.</p></div>
        ) : filtered.map(claim => {
          const st = statusConfig[claim.status as ClaimStatus] || statusConfig.draft;
          const gap = hasGap(claim);
          return (
            <div key={claim.id} className={cn("stat-card hover:shadow-md transition-shadow", gap && "border-destructive/20")}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="text-sm font-semibold text-foreground">{claim.claim_text}</h3>
                    <span className={cn("flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-medium", st.color)}><st.icon className="h-2.5 w-2.5" /> {st.label}</span>
                    {gap && (<span className="flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-[9px] font-medium text-destructive"><AlertTriangle className="h-2.5 w-2.5" /> No Evidence</span>)}
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{claim.intended_use || "N/A"}</p>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> {claim.related_module || "N/A"}</span><span>•</span>
                    <span className="flex items-center gap-1"><Globe className="h-3 w-3" /> {claim.region_scope || "N/A"}</span>
                    {(claim.linked_evidence_ids?.length || 0) > 0 && (<><span>•</span><span className="flex items-center gap-1"><Link2 className="h-3 w-3" /> {claim.linked_evidence_ids?.length} evidence item{(claim.linked_evidence_ids?.length || 0) > 1 ? "s" : ""}</span></>)}
                  </div>
                </div>
                <button onClick={() => setViewClaim(claim)} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary shrink-0"><Eye className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          );
        })}
      </div>

      {viewClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewClaim(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{viewClaim.claim_text}</h2>
              <button onClick={() => setViewClaim(null)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[{ l: "Module", v: viewClaim.related_module || "N/A" }, { l: "Region", v: viewClaim.region_scope || "N/A" }, { l: "Status", v: viewClaim.status }, { l: "Created", v: new Date(viewClaim.created_at).toLocaleDateString() }].map(i => (
                <div key={i.l} className="rounded-lg border border-border p-3"><p className="text-xs text-muted-foreground">{i.l}</p><p className="text-sm font-medium text-foreground capitalize">{i.v}</p></div>
              ))}
            </div>
            <div className="rounded-lg border border-border p-3 mb-3"><p className="text-xs text-muted-foreground">Intended Use</p><p className="text-sm text-foreground mt-1">{viewClaim.intended_use || "N/A"}</p></div>
            <div className="rounded-lg border border-border p-3 mb-4">
              <p className="text-xs text-muted-foreground">Linked Evidence</p>
              {(viewClaim.linked_evidence_ids?.length || 0) > 0 ? (
                <div className="flex flex-wrap gap-1 mt-1">{viewClaim.linked_evidence_ids?.map(ev => <span key={ev} className="rounded-md bg-secondary px-2 py-0.5 text-xs">{ev}</span>)}</div>
              ) : <p className="text-xs text-destructive mt-1">No evidence linked</p>}
            </div>
            <div className="flex justify-end"><button onClick={() => setViewClaim(null)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Close</button></div>
          </div>
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowNew(false)}>
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">New Claim</h2>
              <button onClick={() => setShowNew(false)} className="rounded p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-foreground mb-1">Claim Statement</label><textarea value={newClaim} onChange={e => setNewClaim(e.target.value)} placeholder="Product claim text..." className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none h-20" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1">Intended Use</label><input type="text" value={newUse} onChange={e => setNewUse(e.target.value)} placeholder="Intended use statement" className="w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium text-foreground mb-1">Module</label><select value={newModule} onChange={e => setNewModule(e.target.value)} className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">{["AI Analysis", "Reports", "Radiology Viewer", "3D Visualization", "Case Workspace"].map(m => <option key={m}>{m}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-foreground mb-1">Region</label><select value={newRegion} onChange={e => setNewRegion(e.target.value)} className="w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">{["EU (CE)", "US (FDA 510(k))", "EU (CE), US (FDA 510(k))", "Global", "Not filed"].map(r => <option key={r}>{r}</option>)}</select></div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowNew(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
              <button onClick={handleNew} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
