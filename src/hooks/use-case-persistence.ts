/**
 * Hooks for persisting clinical data to Lovable Cloud
 */
import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface ToothData {
  tooth: string;
  width: number;
  edited: boolean;
}

interface ArchAnalysis {
  archPerimeter: number;
  requiredSpace: number;
  discrepancy: number;
  irregularityIndex: number;
  classification: string;
}

interface FacialMeasurement {
  name: string;
  value: number;
  unit: string;
  category: string;
  edited: boolean;
}

export function useSaveToothMeasurements() {
  const { user } = useAuth();

  return useCallback(async (
    caseId: string,
    upperTeeth: ToothData[],
    lowerTeeth: ToothData[],
    upperAnalysis: ArchAnalysis,
    lowerAnalysis: ArchAnalysis,
  ) => {
    if (!user) { toast.error("Sign in to save measurements"); return; }

    // Check if case exists, create if not
    let { data: existingCase } = await supabase
      .from("cases")
      .select("id")
      .eq("case_code", caseId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!existingCase) {
      const { data: newCase, error: caseErr } = await supabase
        .from("cases")
        .insert({ user_id: user.id, case_code: caseId, patient_name: "Sarah Johnson", patient_id: "P-1001" })
        .select("id")
        .single();
      if (caseErr) { toast.error("Failed to create case"); return; }
      existingCase = newCase;
    }

    const dbCaseId = existingCase!.id;

    // Delete old measurements for this case
    await supabase.from("tooth_measurements").delete().eq("case_id", dbCaseId).eq("user_id", user.id);

    // Insert new measurements
    const rows = [
      ...upperTeeth.map(t => ({
        case_id: dbCaseId, user_id: user.id, arch: "upper" as const, tooth_number: t.tooth,
        width: t.width, edited: t.edited, ...upperAnalysis,
        arch_perimeter: upperAnalysis.archPerimeter, required_space: upperAnalysis.requiredSpace,
        irregularity_index: upperAnalysis.irregularityIndex,
      })),
      ...lowerTeeth.map(t => ({
        case_id: dbCaseId, user_id: user.id, arch: "lower" as const, tooth_number: t.tooth,
        width: t.width, edited: t.edited,
        arch_perimeter: lowerAnalysis.archPerimeter, required_space: lowerAnalysis.requiredSpace,
        discrepancy: lowerAnalysis.discrepancy, irregularity_index: lowerAnalysis.irregularityIndex,
        classification: lowerAnalysis.classification,
      })),
    ];

    const { error } = await supabase.from("tooth_measurements").insert(rows);
    if (error) { toast.error("Failed to save tooth measurements"); console.error(error); }
    else toast.success("Tooth measurements saved to cloud");
  }, [user]);
}

export function useSaveFacialMeasurements() {
  const { user } = useAuth();

  return useCallback(async (caseId: string, measurements: FacialMeasurement[]) => {
    if (!user) { toast.error("Sign in to save measurements"); return; }

    let { data: existingCase } = await supabase
      .from("cases")
      .select("id")
      .eq("case_code", caseId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!existingCase) {
      const { data: newCase, error: caseErr } = await supabase
        .from("cases")
        .insert({ user_id: user.id, case_code: caseId, patient_name: "Sarah Johnson", patient_id: "P-1001" })
        .select("id")
        .single();
      if (caseErr) { toast.error("Failed to create case"); return; }
      existingCase = newCase;
    }

    const dbCaseId = existingCase!.id;

    await supabase.from("facial_measurements").delete().eq("case_id", dbCaseId).eq("user_id", user.id);

    const rows = measurements.map(m => ({
      case_id: dbCaseId, user_id: user.id,
      measurement_name: m.name, value: m.value, unit: m.unit, category: m.category, edited: m.edited,
    }));

    const { error } = await supabase.from("facial_measurements").insert(rows);
    if (error) { toast.error("Failed to save facial measurements"); console.error(error); }
    else toast.success("Facial measurements saved to cloud");
  }, [user]);
}

export function useSaveReport() {
  const { user } = useAuth();

  return useCallback(async (
    caseId: string,
    reportType: "occlusogram" | "facial" | "cephalometric",
    title: string,
    metadata?: Record<string, unknown>,
  ) => {
    if (!user) return;

    let { data: existingCase } = await supabase
      .from("cases")
      .select("id")
      .eq("case_code", caseId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!existingCase) return;

    await supabase.from("reports").insert([{
      case_id: existingCase.id,
      user_id: user.id,
      report_type: reportType,
      title,
      metadata: (metadata || {}) as any,
    }]);
  }, [user]);
}
