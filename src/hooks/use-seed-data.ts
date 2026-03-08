import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useSeedData(userId: string | undefined) {
  const seeded = useRef(false);

  useEffect(() => {
    if (!userId || seeded.current) return;
    seeded.current = true;

    (async () => {
      // Check if user already has data in any table
      const { count } = await supabase
        .from("validation_datasets")
        .select("id", { count: "exact", head: true });
      if ((count ?? 0) > 0) return; // Already has data, skip seeding

      const now = new Date().toISOString();

      // 1. Validation Datasets
      const datasets = [
        { name: "Lateral Ceph Landmarks v2.1", modality: "cephalometric", annotation_type: "landmarks", case_count: 124, status: "approved" as const, version: 2, frozen: true, description: "Gold-standard lateral cephalometric dataset with expert-annotated landmarks across diverse demographics.", user_id: userId },
        { name: "PA Ceph Symmetry Set", modality: "cephalometric", annotation_type: "landmarks", case_count: 68, status: "in_review" as const, version: 1, frozen: false, description: "Posteroanterior cephalometric images for transverse symmetry analysis validation.", user_id: userId },
        { name: "Mixed Dentition Panoramic", modality: "panoramic", annotation_type: "segmentation", case_count: 45, status: "draft" as const, version: 1, frozen: false, description: "Panoramic radiographs of mixed dentition patients for tooth segmentation model training.", user_id: userId },
      ];
      await supabase.from("validation_datasets").insert(datasets);

      // 2. Evaluation Runs
      const evals = [
        { name: "Landmark Detection Accuracy v2.1", model_version: "v2.1.0", status: "completed", provider: "ORCA AI Engine", metrics: { accuracy: 96.2, precision: 95.8, recall: 96.5, f1: 96.1, mean_radial_error: 1.12 }, started_at: now, completed_at: now, user_id: userId },
        { name: "Ceph Classification Benchmark", model_version: "v2.0.4", status: "completed", provider: "ORCA AI Engine", metrics: { accuracy: 93.7, precision: 92.1, recall: 94.3, f1: 93.2 }, started_at: now, completed_at: now, user_id: userId },
        { name: "Airway Segmentation Trial", model_version: "v1.8.0", status: "running", provider: "ORCA AI Engine", metrics: {}, started_at: now, user_id: userId },
      ];
      await supabase.from("evaluation_runs").insert(evals);

      // 3. Failure Cases
      const failures = [
        { case_ref: "LC-2024-0087", error_category: "Landmark Misplacement", severity: "high", status: "open", root_cause: "Pogonion confused with Menton in retrognathic profiles", expected_output: { landmark: "Pg", x: 142, y: 385 }, actual_output: { landmark: "Pg", x: 140, y: 398 }, send_to_retrain: true, user_id: userId },
        { case_ref: "LC-2024-0112", error_category: "Classification Error", severity: "medium", status: "resolved", root_cause: "Class II div 2 misclassified as Class I due to minor overjet", action_taken: "Added edge-case training samples", resolved_at: now, send_to_retrain: false, user_id: userId },
        { case_ref: "LC-2024-0156", error_category: "Segmentation Failure", severity: "low", status: "open", root_cause: "Low-contrast image caused airway boundary detection failure", send_to_retrain: true, user_id: userId },
      ];
      await supabase.from("failure_cases").insert(failures);

      // 4. Evidence Items
      const evidence = [
        { title: "Landmark Detection Clinical Validation Report", category: "Clinical Validation", status: "approved" as const, description: "Multi-center clinical validation of AI landmark detection across 500+ lateral cephalograms with sub-2mm mean radial error.", owner: "Dr. Sarah Chen", model_version: "v2.1.0", user_id: userId },
        { title: "Cephalometric Analysis Software Verification", category: "Software Verification", status: "approved" as const, description: "IQ/OQ/PQ verification of cephalometric measurement algorithms against AAOF standards.", owner: "QA Team", user_id: userId },
        { title: "Biocompatibility Assessment — Dental Imaging", category: "Risk Assessment", status: "pending_review" as const, description: "Risk-benefit analysis for AI-assisted radiographic interpretation in orthodontic diagnosis.", owner: "Regulatory Affairs", user_id: userId },
        { title: "Usability Study — Digitization Workflow", category: "Usability", status: "draft" as const, description: "Formative usability study with 12 orthodontists evaluating the landmark digitization interface.", owner: "UX Research", user_id: userId },
      ];
      await supabase.from("evidence_items").insert(evidence);

      // 5. Model Claims
      const claims = [
        { claim_text: "AI landmark detection achieves <2mm mean radial error on lateral cephalograms", intended_use: "Computer-aided detection of anatomical landmarks for orthodontic cephalometric analysis", related_module: "AI Analysis", region_scope: "EU (CE)", status: "approved" as const, linked_evidence_ids: [], user_id: userId },
        { claim_text: "Automated Steiner analysis measurements within ±1° of expert consensus", intended_use: "Decision support for orthodontic treatment planning using standardized cephalometric analyses", related_module: "AI Analysis", region_scope: "EU (CE), US (FDA 510(k))", status: "pending_review" as const, linked_evidence_ids: [], user_id: userId },
        { claim_text: "3D airway volume segmentation for obstructive assessment", intended_use: "Volumetric airway analysis from CBCT data to support diagnosis of airway obstruction", related_module: "3D Visualization", region_scope: "Not filed", status: "draft" as const, linked_evidence_ids: [], user_id: userId },
      ];
      await supabase.from("model_claims").insert(claims);

      // 6. Risk Items
      const risks = [
        { hazard: "Incorrect landmark placement leading to wrong diagnosis", linked_feature: "AI Landmark Detection", mitigation: "Mandatory clinician review overlay with confidence thresholds; flagging landmarks below 85% confidence", probability: "remote" as const, severity: "serious" as const, status: "mitigated", residual_risk: "Acceptable with clinician review", user_id: userId },
        { hazard: "Software crash during treatment planning causing data loss", linked_feature: "Treatment Plan Editor", mitigation: "Auto-save every 30 seconds; recovery from last saved state on restart", probability: "improbable" as const, severity: "minor" as const, status: "mitigated", residual_risk: "Negligible", user_id: userId },
        { hazard: "Radiation dose miscalculation in CBCT viewer", linked_feature: "Radiology Viewer", mitigation: "Read-only DICOM viewer; no dose control capabilities; clear labeling", probability: "improbable" as const, severity: "critical" as const, status: "open", residual_risk: "N/A — feature is view-only", user_id: userId },
      ];
      await supabase.from("risk_items").insert(risks);

      // 7. Change Control Records
      const changes = [
        { software_version: "2.1.0", model_version: "v2.1.0", dataset_version: "LCD-v2.1", status: "approved", release_notes: "Improved landmark detection accuracy; added Bolton analysis module; performance optimizations.", risk_impact: "Low — backward compatible, improved accuracy", validation_accuracy: 96.2, training_date: now, approved_at: now, approved_by: "Dr. Michael Torres", rollback_available: true, user_id: userId },
        { software_version: "2.0.4", model_version: "v2.0.4", dataset_version: "LCD-v2.0", status: "approved", release_notes: "Bug fix for Wits appraisal calculation; updated Downs analysis norms.", risk_impact: "Minimal — measurement correction only", validation_accuracy: 93.7, training_date: now, approved_at: now, approved_by: "Dr. Sarah Chen", rollback_available: true, user_id: userId },
        { software_version: "2.2.0-rc1", status: "pending", release_notes: "New 3D airway segmentation; CBCT superimposition; multi-language support.", risk_impact: "Medium — new clinical feature requires full V&V cycle", rollback_available: false, user_id: userId },
      ];
      await supabase.from("change_control_records").insert(changes);

      // 8. Post-Market Events
      const events = [
        { event_type: "User Complaint", description: "Clinician reported ANB angle measurement differs by 3° from manual tracing on a severe Class III patient", severity: "medium", status: "investigating", source: "Support Ticket #4521", model_version: "v2.0.4", user_id: userId },
        { event_type: "Near Miss", description: "Landmark confidence score displayed as 0% due to UI rendering bug — AI model output was correct", severity: "low", status: "resolved", source: "Internal QA", resolution: "Fixed rendering pipeline; added unit tests for confidence display", resolved_at: now, model_version: "v2.1.0", user_id: userId },
        { event_type: "Trend Alert", description: "5% increase in low-confidence detections on images from a specific scanner model (Planmeca ProMax 3D)", severity: "high", status: "open", source: "Automated Monitoring", model_version: "v2.1.0", user_id: userId },
      ];
      await supabase.from("post_market_events").insert(events);

      console.log("✅ Sample data seeded for new user");
    })();
  }, [userId]);
}
