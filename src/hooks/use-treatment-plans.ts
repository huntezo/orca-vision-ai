import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { generateRuleBasedPlans, type GeneratedPlan, type TreatmentPlanningResult, type TreatmentWarning } from "@/lib/treatment-engine";
import type { DiagnosticFinding, TreatmentSuggestion } from "@/lib/ceph-engine";
import { toast } from "sonner";

// ─── Persist Plans ───

export function useTreatmentPlans(caseId: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["treatment_plans", caseId, user?.id],
    enabled: !!user?.id && !!caseId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("treatment_plans" as any)
        .select("*")
        .eq("case_id", caseId)
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as any[];
    },
  });
}

export function useSaveTreatmentPlan() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (plan: any) => {
      if (!user?.id) { toast.info("Demo mode — plan not saved"); return; }
      const { error } = await supabase.from("treatment_plans" as any).insert({ ...plan, user_id: user!.id });
      if (error) throw error;
    },
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: ["treatment_plans", v.case_id] });
      toast.success("Treatment plan saved");
    },
    onError: () => toast.error("Failed to save treatment plan"),
  });
}

export function useUpdateTreatmentPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: any) => {
      const { error } = await supabase.from("treatment_plans" as any).update(updates).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["treatment_plans"] });
      toast.success("Plan updated");
    },
  });
}

export function useApproveTreatmentPlan() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, caseId }: { id: string; caseId: string }) => {
      if (!user?.id) { toast.info("Demo mode — approval not saved"); return; }
      await supabase.from("treatment_plans" as any).update({ is_selected: false }).eq("case_id", caseId).eq("user_id", user!.id);
      // Approve and select
      const { error } = await supabase.from("treatment_plans" as any).update({
        status: "approved",
        is_selected: true,
        approved_at: new Date().toISOString(),
        approved_by: user!.id,
      }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["treatment_plans"] });
      toast.success("Treatment plan approved and selected");
    },
  });
}

// ─── Generate Plans ───

interface GeneratePlansInput {
  mode: "rule_based" | "ai_assisted" | "hybrid";
  caseId: string;
  patient: { age: number; gender: string; chiefComplaint: string };
  measurements: Record<string, number>;
  findings: DiagnosticFinding[];
  suggestions: TreatmentSuggestion[];
  doctorPreferences?: Record<string, any>;
}

export function useGenerateTreatmentPlans() {
  const savePlan = useSaveTreatmentPlan();

  return useMutation({
    mutationFn: async (input: GeneratePlansInput): Promise<TreatmentPlanningResult> => {
      const { mode, caseId, patient, measurements, findings, suggestions, doctorPreferences } = input;

      // Rule-based
      const ruleResult = generateRuleBasedPlans({ measurements, findings, suggestions, patient });

      if (mode === "rule_based") {
        // Save all rule-based plans
        for (const plan of ruleResult.plans) {
          await savePlan.mutateAsync({
            case_id: caseId,
            plan_name: plan.name,
            plan_type: "rule_based",
            mode: "rule_based",
            strategy_category: plan.strategy_category,
            suitability_score: plan.suitability_score,
            summary: plan.summary,
            pros: plan.pros,
            cons: plan.cons,
            contraindications: plan.contraindications,
            estimated_duration_months: plan.estimated_duration_months,
            complexity: plan.complexity,
            predicted_outcomes: plan.predicted_outcomes,
            stages: plan.stages,
            recommended_appliances: plan.recommended_appliances,
            risk_flags: plan.risk_flags,
            warnings: ruleResult.warnings,
            explanation: plan.explanation,
            diagnosis_input: { findings },
            measurements_input: measurements,
            doctor_preferences: doctorPreferences || {},
          });
        }
        return ruleResult;
      }

      // AI-assisted or hybrid
      if (mode === "ai_assisted" || mode === "hybrid") {
        try {
          const { data, error } = await supabase.functions.invoke("treatment-planner", {
            body: {
              patient,
              diagnosis: {
                skeletal: findings.filter(f => f.category === "skeletal").map(f => f.finding).join("; "),
                dental: findings.filter(f => f.category === "dental").map(f => f.finding).join("; "),
                soft_tissue: findings.filter(f => f.category === "soft_tissue").map(f => f.finding).join("; "),
                problem_list: findings.filter(f => f.severity !== "normal").map(f => f.finding),
              },
              measurements,
              doctor_preferences: doctorPreferences || {},
              mode,
            },
          });

          if (error) throw error;

          if (data?.plans) {
            // Save AI plans
            for (const plan of data.plans) {
              await savePlan.mutateAsync({
                case_id: caseId,
                plan_name: plan.name,
                plan_type: "ai_assisted",
                mode,
                strategy_category: plan.strategy_category,
                suitability_score: plan.suitability_score,
                summary: plan.summary,
                pros: plan.pros,
                cons: plan.cons,
                contraindications: plan.contraindications || [],
                estimated_duration_months: plan.estimated_duration_months,
                complexity: plan.complexity,
                predicted_outcomes: plan.predicted_outcomes,
                stages: plan.stages,
                recommended_appliances: plan.recommended_appliances || [],
                risk_flags: plan.risk_flags || [],
                warnings: data.warnings || [],
                explanation: plan.explanation || {},
                ai_response: data,
                ai_provider: data.provider,
                ai_model: data.model_name,
                ai_model_version: data.model_version,
                ai_processing_time_ms: data.processing_time_ms,
                diagnosis_input: { findings },
                measurements_input: measurements,
                doctor_preferences: doctorPreferences || {},
              });
            }

            const aiResult: TreatmentPlanningResult = {
              plans: data.plans,
              warnings: data.warnings || [],
              extraction_comparison: data.extraction_comparison,
              mode: "ai_assisted",
            };

            // In hybrid mode, merge with rule-based
            if (mode === "hybrid") {
              return {
                ...aiResult,
                plans: [...aiResult.plans, ...ruleResult.plans],
                warnings: [...(aiResult.warnings || []), ...ruleResult.warnings],
                extraction_comparison: aiResult.extraction_comparison || ruleResult.extraction_comparison,
                mode: "hybrid",
              };
            }
            return aiResult;
          }
        } catch (e: any) {
          console.error("AI treatment planning failed:", e);
          toast.error("AI planning failed — falling back to rule-based");
          // Fallback to rule-based
          for (const plan of ruleResult.plans) {
            await savePlan.mutateAsync({
              case_id: caseId,
              plan_name: plan.name,
              plan_type: "rule_based",
              mode: "rule_based",
              strategy_category: plan.strategy_category,
              suitability_score: plan.suitability_score,
              summary: plan.summary,
              pros: plan.pros,
              cons: plan.cons,
              estimated_duration_months: plan.estimated_duration_months,
              complexity: plan.complexity,
              predicted_outcomes: plan.predicted_outcomes,
              stages: plan.stages,
              recommended_appliances: plan.recommended_appliances,
              risk_flags: plan.risk_flags,
              warnings: ruleResult.warnings,
              explanation: plan.explanation,
              diagnosis_input: { findings },
              measurements_input: measurements,
            });
          }
          return ruleResult;
        }
      }

      return ruleResult;
    },
  });
}

// ─── Templates ───

export function useTreatmentTemplates() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["treatment_templates", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("treatment_templates" as any)
        .select("*")
        .order("usage_count", { ascending: false });
      if (error) throw error;
      return data as any[];
    },
  });
}

export function useSaveTemplate() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (template: any) => {
      if (!user?.id) { toast.info("Demo mode — template not saved"); return; }
      const { error } = await supabase.from("treatment_templates" as any).insert({ ...template, user_id: user!.id });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["treatment_templates"] });
      toast.success("Template saved");
    },
  });
}

// ─── Analytics ───

export function useTrackTreatmentEvent() {
  const { user } = useAuth();
  return useMutation({
    mutationFn: async ({ eventType, planId, metadata }: { eventType: string; planId?: string; metadata?: Record<string, any> }) => {
      if (!user?.id) return;
      await supabase.from("treatment_analytics" as any).insert({
        user_id: user!.id,
        event_type: eventType,
        plan_id: planId || null,
        metadata: metadata || {},
      });
    },
  });
}

export function useTreatmentAnalytics() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["treatment_analytics", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("treatment_analytics" as any)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data as any[];
    },
  });
}
