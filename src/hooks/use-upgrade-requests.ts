import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { FeatureKey } from "@/hooks/use-feature-gate";

export function useCreateUpgradeRequest() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ featureKey, message, tenantId }: { featureKey: FeatureKey; message?: string; tenantId: string }) => {
      const { error } = await supabase.from("upgrade_requests" as any).insert({
        user_id: user!.id,
        tenant_id: tenantId,
        feature_key: featureKey,
        message: message || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["upgrade_requests"] });
    },
  });
}

export function useMyUpgradeRequests() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["upgrade_requests", "mine", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("upgrade_requests" as any)
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as any[];
    },
  });
}

export function useTenantUpgradeRequests(tenantId?: string) {
  return useQuery({
    queryKey: ["upgrade_requests", "tenant", tenantId],
    enabled: !!tenantId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("upgrade_requests" as any)
        .select("*")
        .eq("tenant_id", tenantId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as any[];
    },
  });
}

export function useReviewUpgradeRequest() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ requestId, status, note }: { requestId: string; status: "approved" | "rejected"; note?: string }) => {
      const { error } = await supabase
        .from("upgrade_requests" as any)
        .update({
          status,
          reviewed_by: user!.id,
          reviewed_at: new Date().toISOString(),
          reviewer_note: note || null,
        })
        .eq("id", requestId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["upgrade_requests"] });
    },
  });
}
