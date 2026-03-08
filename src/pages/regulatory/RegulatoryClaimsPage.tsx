import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  FileCheck, Plus, CheckCircle, Clock, AlertTriangle, XCircle,
  Link2, Shield, Globe, Eye
} from "lucide-react";

interface ModelClaim {
  id: string;
  claimText: string;
  intendedUse: string;
  relatedModule: string;
  regionScope: string;
  linkedEvidence: string[];
  status: "draft" | "pending_review" | "approved" | "rejected";
  reviewerNotes?: string;
  createdAt: string;
  hasGap: boolean;
}

const MOCK_CLAIMS: ModelClaim[] = [
  { id: "cl-001", claimText: "Automated cephalometric landmark detection on lateral radiographs", intendedUse: "Clinical decision support for orthodontic diagnosis", relatedModule: "AI Analysis", regionScope: "EU (CE), US (FDA 510(k))", linkedEvidence: ["CephNet v3.2 Validation Report", "Risk Management File v2.1"], status: "approved", createdAt: "2025-10-01", hasGap: false },
  { id: "cl-002", claimText: "AI-generated cephalometric measurements and angular analysis", intendedUse: "Automated measurement computation from detected landmarks", relatedModule: "AI Analysis", regionScope: "EU (CE), US (FDA 510(k))", linkedEvidence: ["CephNet v3.2 Validation Report", "Performance Benchmark Q1 2026"], status: "approved", createdAt: "2025-10-01", hasGap: false },
  { id: "cl-003", claimText: "Clinical decision support — not intended for autonomous diagnosis", intendedUse: "Advisory output requiring clinician review", relatedModule: "Reports", regionScope: "Global", linkedEvidence: ["Risk Management File v2.1"], status: "approved", createdAt: "2025-10-01", hasGap: false },
  { id: "cl-004", claimText: "Panoramic radiograph pathology detection", intendedUse: "Automated screening aid for dental pathologies on panoramic radiographs", relatedModule: "Radiology Viewer", regionScope: "EU (CE)", linkedEvidence: ["Panoramic Pathology Eval"], status: "pending_review", createdAt: "2026-02-15", hasGap: false },
  { id: "cl-005", claimText: "CBCT volumetric segmentation for implant planning", intendedUse: "3D segmentation of anatomical structures for implant site assessment", relatedModule: "3D Visualization", regionScope: "EU (CE)", linkedEvidence: [], status: "draft", createdAt: "2026-03-01", hasGap: true },
  { id: "cl-006", claimText: "Facial soft-tissue prediction and VTO rendering", intendedUse: "Visual treatment objective simulation based on skeletal changes", relatedModule: "Case Workspace", regionScope: "Not filed", linkedEvidence: [], status: "draft", createdAt: "2026-03-05", hasGap: true },
];

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  draft: { label: "Draft", color: "text-muted-foreground bg-muted/50", icon: FileCheck },
  pending_review: { label: "Pending Review", color: "text-warning bg-warning/10", icon: Clock },
  approved: { label: "Approved", color: "text-success bg-success/10", icon: CheckCircle },
  rejected: { label: "Rejected", color: "text-destructive bg-destructive/10", icon: XCircle },
};

export default function RegulatoryClaimsPage() {
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const gapCount = MOCK_CLAIMS.filter(c => c.hasGap).length;
  const approvedCount = MOCK_CLAIMS.filter(c => c.status === "approved").length;

  const filtered = filterStatus === "all" ? MOCK_CLAIMS : MOCK_CLAIMS.filter(c => c.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Claims Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Product claims, intended-use statements, and evidence linkage</p>
        </div>
        <div className="flex items-center gap-3">
          {gapCount > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">
              <AlertTriangle className="h-3.5 w-3.5" /> {gapCount} unsupported
            </span>
          )}
          <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">
            <Plus className="h-4 w-4" /> New Claim
          </button>
        </div>
      </div>

      {/* Gap Analysis Banner */}
      {gapCount > 0 && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-destructive">Evidence Gap Detected</h4>
            <p className="text-xs text-muted-foreground mt-0.5">{gapCount} claim{gapCount > 1 ? "s have" : " has"} no linked evidence. These claims cannot be submitted for regulatory review until supporting evidence is attached.</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-0.5 w-fit">
        {["all", "approved", "pending_review", "draft"].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors capitalize",
              filterStatus === s ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            {s === "all" ? `All (${MOCK_CLAIMS.length})` : s === "pending_review" ? "Pending" : s}
          </button>
        ))}
      </div>

      {/* Claims List */}
      <div className="space-y-3">
        {filtered.map(claim => {
          const st = statusConfig[claim.status];
          return (
            <div key={claim.id} className={cn("stat-card hover:shadow-md transition-shadow", claim.hasGap && "border-destructive/20")}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-semibold text-foreground">{claim.claimText}</h3>
                    <span className={cn("flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-medium", st.color)}>
                      <st.icon className="h-2.5 w-2.5" /> {st.label}
                    </span>
                    {claim.hasGap && (
                      <span className="flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-[9px] font-medium text-destructive">
                        <AlertTriangle className="h-2.5 w-2.5" /> No Evidence
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{claim.intendedUse}</p>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> {claim.relatedModule}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Globe className="h-3 w-3" /> {claim.regionScope}</span>
                    {claim.linkedEvidence.length > 0 && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Link2 className="h-3 w-3" /> {claim.linkedEvidence.length} evidence item{claim.linkedEvidence.length > 1 ? "s" : ""}</span>
                      </>
                    )}
                  </div>
                  {claim.linkedEvidence.length > 0 && (
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {claim.linkedEvidence.map(ev => (
                        <span key={ev} className="rounded-md bg-secondary/50 px-2 py-0.5 text-[9px] text-muted-foreground">{ev}</span>
                      ))}
                    </div>
                  )}
                </div>
                <button className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-secondary shrink-0"><Eye className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
