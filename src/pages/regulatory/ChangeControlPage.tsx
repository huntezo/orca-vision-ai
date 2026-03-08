import { cn } from "@/lib/utils";
import {
  GitBranch, CheckCircle, Clock, AlertTriangle, RotateCcw,
  FileText, Shield, Database, Calendar, Plus
} from "lucide-react";

interface ChangeRecord {
  id: string;
  softwareVersion: string;
  modelVersion?: string;
  datasetVersion?: string;
  releaseNotes: string;
  validationAccuracy?: number;
  riskImpact: string;
  approvedBy?: string;
  status: "pending" | "approved" | "released" | "rolled_back";
  rollbackAvailable: boolean;
  createdAt: string;
  approvedAt?: string;
}

const MOCK_RECORDS: ChangeRecord[] = [
  { id: "cr-001", softwareVersion: "v3.2.0", modelVersion: "CephNet v3.2", datasetVersion: "Ceph Benchmark v3", releaseNotes: "Major landmark detection accuracy improvement. Added Porion artifact handling. Reduced mean point error from 1.45mm to 1.12mm.", validationAccuracy: 94.2, riskImpact: "Low — no new hazards introduced. Improved existing mitigation for R-001 (landmark misplacement).", approvedBy: "Dr. Hassan (Regulatory Manager)", status: "released", rollbackAvailable: true, createdAt: "2026-03-01", approvedAt: "2026-03-03" },
  { id: "cr-002", softwareVersion: "v3.1.5", modelVersion: "PanoNet v1.4", datasetVersion: "OPG Validation v2", releaseNotes: "Panoramic pathology detection model update. Improved sensitivity for periapical lesions.", validationAccuracy: 88.7, riskImpact: "Medium — new diagnostic claim for panoramic pathology requires updated risk analysis.", approvedBy: "Dr. Kim (QA Manager)", status: "released", rollbackAvailable: true, createdAt: "2026-02-15", approvedAt: "2026-02-20" },
  { id: "cr-003", softwareVersion: "v3.3.0-rc1", modelVersion: "CephNet v3.3-beta", datasetVersion: "Ceph Benchmark v3", releaseNotes: "Release candidate for next major version. Includes PA analysis module and improved tracing algorithm.", validationAccuracy: 95.1, riskImpact: "Pending full risk assessment — new PA module introduces additional classification risks.", status: "pending", rollbackAvailable: false, createdAt: "2026-03-07" },
  { id: "cr-004", softwareVersion: "v3.0.2", modelVersion: "FacialNet v1.9", releaseNotes: "Hotfix for facial landmark confidence calibration. Resolved confidence mismatch issues in edge cases.", validationAccuracy: 91.3, riskImpact: "Low — calibration-only change.", approvedBy: "Dr. Patel (Validation Manager)", status: "released", rollbackAvailable: false, createdAt: "2025-12-10", approvedAt: "2025-12-12" },
  { id: "cr-005", softwareVersion: "v2.9.0", modelVersion: "CephNet v3.0", datasetVersion: "Ceph Benchmark v2", releaseNotes: "Legacy release — rolled back due to increased error rate on Gonion detection in specific scanner types.", validationAccuracy: 89.5, riskImpact: "High — Gonion error rate exceeded tolerance threshold.", status: "rolled_back", rollbackAvailable: false, createdAt: "2025-08-01", approvedAt: "2025-08-05" },
];

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  pending: { label: "Pending Approval", color: "text-warning bg-warning/10", icon: Clock },
  approved: { label: "Approved", color: "text-success bg-success/10", icon: CheckCircle },
  released: { label: "Released", color: "text-primary bg-primary/10", icon: GitBranch },
  rolled_back: { label: "Rolled Back", color: "text-destructive bg-destructive/10", icon: RotateCcw },
};

export default function ChangeControlPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Change Control</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Regulated AI release governance — version tracking, approval workflow, and rollback</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground">
          <Plus className="h-4 w-4" /> New Release Record
        </button>
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        {MOCK_RECORDS.map((rec, i) => {
          const st = statusConfig[rec.status];
          return (
            <div key={rec.id} className="relative">
              {/* Timeline line */}
              {i < MOCK_RECORDS.length - 1 && (
                <div className="absolute left-5 top-12 bottom-0 w-px bg-border -translate-x-1/2" />
              )}
              <div className="flex items-start gap-4">
                {/* Timeline dot */}
                <div className={cn("shrink-0 rounded-full p-2 border-2 border-background z-10", st.color)}>
                  <st.icon className="h-4 w-4" />
                </div>
                
                <div className="flex-1 stat-card">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold font-mono text-foreground">{rec.softwareVersion}</h3>
                      <span className={cn("flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-medium", st.color)}>
                        <st.icon className="h-2.5 w-2.5" /> {st.label}
                      </span>
                      {rec.rollbackAvailable && rec.status === "released" && (
                        <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[9px] font-medium text-muted-foreground">
                          <RotateCcw className="h-2.5 w-2.5" /> Rollback available
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> {rec.createdAt}</span>
                  </div>

                  <p className="text-xs text-foreground mb-3">{rec.releaseNotes}</p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                    {rec.modelVersion && (
                      <div className="rounded-lg border border-border p-2">
                        <p className="text-[9px] text-muted-foreground">Model</p>
                        <p className="text-xs font-semibold text-foreground">{rec.modelVersion}</p>
                      </div>
                    )}
                    {rec.datasetVersion && (
                      <div className="rounded-lg border border-border p-2">
                        <p className="text-[9px] text-muted-foreground">Dataset</p>
                        <p className="text-xs font-semibold text-foreground">{rec.datasetVersion}</p>
                      </div>
                    )}
                    {rec.validationAccuracy !== undefined && (
                      <div className="rounded-lg border border-border p-2">
                        <p className="text-[9px] text-muted-foreground">Validation Accuracy</p>
                        <p className={cn("text-xs font-bold", rec.validationAccuracy > 90 ? "text-success" : "text-warning")}>{rec.validationAccuracy}%</p>
                      </div>
                    )}
                    {rec.approvedBy && (
                      <div className="rounded-lg border border-border p-2">
                        <p className="text-[9px] text-muted-foreground">Approved By</p>
                        <p className="text-xs font-semibold text-foreground">{rec.approvedBy}</p>
                      </div>
                    )}
                  </div>

                  <div className="rounded-lg bg-muted/30 px-3 py-2">
                    <p className="text-[10px] font-semibold text-muted-foreground mb-0.5">Risk Impact</p>
                    <p className="text-xs text-foreground">{rec.riskImpact}</p>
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
