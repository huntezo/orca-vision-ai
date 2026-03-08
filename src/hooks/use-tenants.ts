import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  address: string | null;
  country: string | null;
  status: string;
  plan_id: string | null;
  subscription_start: string | null;
  subscription_end: string | null;
  custom_limits: Record<string, number>;
  custom_features: Record<string, boolean>;
  notes: string | null;
  created_at: string;
  updated_at: string;
  plan?: SubscriptionPlan | null;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  tier: number;
  max_cases_per_month: number;
  max_ai_analyses_per_month: number;
  max_storage_mb: number;
  max_users: number;
  features_enabled: Record<string, boolean>;
  monthly_price_usd: number;
  is_active: boolean;
}

export interface TenantUsage {
  id: string;
  tenant_id: string;
  period_start: string;
  period_end: string;
  cases_used: number;
  ai_analyses_used: number;
  storage_used_mb: number;
}

export interface TenantMember {
  id: string;
  tenant_id: string;
  user_id: string;
  role: string;
  is_owner: boolean;
  created_at: string;
  profile?: { full_name: string | null; avatar_url: string | null } | null;
  email?: string;
}

export interface TenantInvite {
  id: string;
  tenant_id: string;
  email: string;
  role: string;
  status: string;
  created_at: string;
  expires_at: string;
}

export function usePlans() {
  return useQuery({
    queryKey: ["subscription_plans"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscription_plans")
        .select("*")
        .order("tier");
      if (error) throw error;
      return data as SubscriptionPlan[];
    },
  });
}

export function useTenants() {
  return useQuery({
    queryKey: ["tenants"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tenants")
        .select("*, subscription_plans(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []).map((t: any) => ({
        ...t,
        custom_limits: t.custom_limits || {},
        custom_features: t.custom_features || {},
        plan: t.subscription_plans || null,
      })) as Tenant[];
    },
  });
}

export function useTenantUsage(tenantId: string | null) {
  return useQuery({
    queryKey: ["tenant_usage", tenantId],
    enabled: !!tenantId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tenant_usage")
        .select("*")
        .eq("tenant_id", tenantId!)
        .order("period_start", { ascending: false })
        .limit(12);
      if (error) throw error;
      return data as TenantUsage[];
    },
  });
}

export function useTenantMembers(tenantId: string | null) {
  return useQuery({
    queryKey: ["tenant_members", tenantId],
    enabled: !!tenantId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tenant_members")
        .select("*, profiles!tenant_members_user_id_fkey(full_name, avatar_url)")
        .eq("tenant_id", tenantId!);
      if (error) {
        // Fallback without join if FK doesn't exist
        const { data: fallback, error: err2 } = await supabase
          .from("tenant_members")
          .select("*")
          .eq("tenant_id", tenantId!);
        if (err2) throw err2;
        return (fallback || []) as TenantMember[];
      }
      return (data || []).map((m: any) => ({
        ...m,
        profile: m.profiles || null,
      })) as TenantMember[];
    },
  });
}

export function useTenantInvites(tenantId: string | null) {
  return useQuery({
    queryKey: ["tenant_invites", tenantId],
    enabled: !!tenantId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tenant_invites")
        .select("*")
        .eq("tenant_id", tenantId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as TenantInvite[];
    },
  });
}

export function useAddTenantMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (member: { tenant_id: string; user_id: string; role: string; is_owner?: boolean }) => {
      const { data, error } = await supabase
        .from("tenant_members")
        .insert(member)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["tenant_members", vars.tenant_id] });
      toast({ title: "Member added" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export function useUpdateTenantMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, tenant_id, ...updates }: { id: string; tenant_id: string; role?: string; is_owner?: boolean }) => {
      const { error } = await supabase
        .from("tenant_members")
        .update(updates)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["tenant_members", vars.tenant_id] });
      toast({ title: "Member updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export function useRemoveTenantMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, tenant_id }: { id: string; tenant_id: string }) => {
      const { error } = await supabase
        .from("tenant_members")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["tenant_members", vars.tenant_id] });
      toast({ title: "Member removed" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export function useCreateTenantInvite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (invite: { tenant_id: string; email: string; role: string }) => {
      const { data: { session } } = await supabase.auth.getSession();
      const { data, error } = await supabase
        .from("tenant_invites")
        .insert({ ...invite, invited_by: session?.user?.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["tenant_invites", vars.tenant_id] });
      toast({ title: "Invitation sent", description: `Invited ${vars.email} as ${vars.role}` });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export function useCancelTenantInvite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, tenant_id }: { id: string; tenant_id: string }) => {
      const { error } = await supabase
        .from("tenant_invites")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["tenant_invites", vars.tenant_id] });
      toast({ title: "Invitation cancelled" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export function useCreateTenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (tenant: {
      name: string;
      slug: string;
      contact_email?: string;
      plan_id?: string;
      country?: string;
    }) => {
      const { data: { session } } = await supabase.auth.getSession();
      const { data, error } = await supabase
        .from("tenants")
        .insert({ ...tenant, created_by: session?.user?.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tenants"] });
      toast({ title: "Tenant created" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export function useUpdateTenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Tenant> & { id: string }) => {
      const { error } = await supabase
        .from("tenants")
        .update(updates)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tenants"] });
      toast({ title: "Tenant updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}

export function useUpdatePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<SubscriptionPlan> & { id: string }) => {
      const { error } = await supabase
        .from("subscription_plans")
        .update(updates)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subscription_plans"] });
      toast({ title: "Plan updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });
}
