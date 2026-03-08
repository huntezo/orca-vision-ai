import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type FeatureKey = "analysis_modules" | "simulation_3d" | "ai_features" | "research_validation";

export const FEATURE_META: Record<FeatureKey, { label: string; description: string }> = {
  analysis_modules: { label: "Analysis Modules", description: "Cephalometric, Moyers and Bolton analysis tools" },
  simulation_3d: { label: "3D Simulation", description: "Treatment simulation workspace with 3D visualization" },
  ai_features: { label: "AI Features", description: "AI-powered landmark detection and analysis" },
  research_validation: { label: "Research & Validation", description: "Datasets, training, model validation pipelines" },
};

interface TenantFeatures {
  features: Record<FeatureKey, boolean>;
  tenantName: string | null;
  planName: string | null;
  tenantId: string | null;
  loading: boolean;
}

export function useFeatureGate(): TenantFeatures {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["tenant_features", user?.id],
    enabled: !!user?.id,
    staleTime: 60_000,
    queryFn: async () => {
      // Get the user's tenant membership
      const { data: membership } = await supabase
        .from("tenant_members")
        .select("tenant_id")
        .eq("user_id", user!.id)
        .limit(1)
        .maybeSingle();

      if (!membership) return null;

      // Get tenant with plan
      const { data: tenant } = await supabase
        .from("tenants")
        .select("*, subscription_plans(*)")
        .eq("id", membership.tenant_id)
        .single();

      if (!tenant) return null;

      const plan = (tenant as any).subscription_plans;
      const planFeatures: Record<string, boolean> = plan?.features_enabled ?? {};
      const customFeatures: Record<string, boolean> = (tenant.custom_features as any) ?? {};

      // Effective: custom overrides plan defaults
      const effective: Record<string, boolean> = {};
      for (const key of Object.keys(FEATURE_META)) {
        if (customFeatures[key] !== undefined) {
          effective[key] = customFeatures[key];
        } else {
          effective[key] = planFeatures[key] ?? false;
        }
      }

      return {
        features: effective as Record<FeatureKey, boolean>,
        tenantName: tenant.name,
        tenantId: membership.tenant_id,
        planName: plan?.display_name ?? null,
      };
    },
  });

  // If no tenant found, all features enabled (ungated users / super admins)
  const allEnabled = Object.fromEntries(
    Object.keys(FEATURE_META).map((k) => [k, true])
  ) as Record<FeatureKey, boolean>;

  return {
    features: data?.features ?? allEnabled,
    tenantName: data?.tenantName ?? null,
    tenantId: data?.tenantId ?? null,
    planName: data?.planName ?? null,
    loading: isLoading,
  };
}

export function useIsFeatureEnabled(feature: FeatureKey): boolean {
  const { features } = useFeatureGate();
  return features[feature];
}
