import { useState } from "react";
import {
  useTenants, usePlans, useCreateTenant, useUpdateTenant,
  useTenantMembers, useTenantInvites,
  useAddTenantMember, useUpdateTenantMember, useRemoveTenantMember,
  useCreateTenantInvite, useCancelTenantInvite,
  type Tenant,
} from "@/hooks/use-tenants";
import { UpgradeRequestsList } from "@/components/admin/UpgradeRequestsList";
  useTenants, usePlans, useCreateTenant, useUpdateTenant,
  useTenantMembers, useTenantInvites,
  useAddTenantMember, useUpdateTenantMember, useRemoveTenantMember,
  useCreateTenantInvite, useCancelTenantInvite,
  type Tenant,
} from "@/hooks/use-tenants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Building2, Plus, Search, CreditCard, Shield, BarChart3, Users, UserPlus, Mail, Trash2, Crown, X, Sparkles } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const FEATURE_KEYS = [
  { key: "analysis_modules", label: "Analysis Modules", desc: "Cephalometric, Moyers, Bolton analysis" },
  { key: "simulation_3d", label: "3D Simulation", desc: "Treatment simulation workspace" },
  { key: "ai_features", label: "AI Features", desc: "AI-powered landmark detection & analysis" },
  { key: "research_validation", label: "Research & Validation", desc: "Datasets, training, model validation" },
];

const MEMBER_ROLES = ["owner", "admin", "member"];

export default function TenantsPage() {
  const { data: tenants = [], isLoading } = useTenants();
  const { data: plans = [] } = usePlans();
  const createTenant = useCreateTenant();
  const updateTenant = useUpdateTenant();
  const [search, setSearch] = useState("");
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newTenant, setNewTenant] = useState({ name: "", slug: "", contact_email: "", plan_id: "", country: "" });

  // Member management
  const { data: members = [] } = useTenantMembers(selectedTenant?.id || null);
  const { data: invites = [] } = useTenantInvites(selectedTenant?.id || null);
  const addMember = useAddTenantMember();
  const updateMember = useUpdateTenantMember();
  const removeMember = useRemoveTenantMember();
  const createInvite = useCreateTenantInvite();
  const cancelInvite = useCancelTenantInvite();

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");

  const filtered = tenants.filter(
    (t) => t.name.toLowerCase().includes(search.toLowerCase()) || t.slug.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = () => {
    if (!newTenant.name || !newTenant.slug) {
      toast({ title: "Name and slug are required", variant: "destructive" });
      return;
    }
    createTenant.mutate(
      { ...newTenant, plan_id: newTenant.plan_id || undefined },
      { onSuccess: () => { setShowCreate(false); setNewTenant({ name: "", slug: "", contact_email: "", plan_id: "", country: "" }); } }
    );
  };

  const handleFeatureToggle = (tenant: Tenant, featureKey: string, enabled: boolean) => {
    const newFeatures = { ...tenant.custom_features, [featureKey]: enabled };
    updateTenant.mutate({ id: tenant.id, custom_features: newFeatures as any });
    setSelectedTenant({ ...tenant, custom_features: newFeatures });
  };

  const handlePlanChange = (tenant: Tenant, planId: string) => {
    updateTenant.mutate({ id: tenant.id, plan_id: planId });
    setSelectedTenant({ ...tenant, plan_id: planId, plan: plans.find((p) => p.id === planId) || null });
  };

  const handleStatusChange = (tenant: Tenant, status: string) => {
    updateTenant.mutate({ id: tenant.id, status });
    setSelectedTenant({ ...tenant, status });
  };

  const handleLimitChange = (tenant: Tenant, key: string, value: number) => {
    const newLimits = { ...tenant.custom_limits, [key]: value };
    updateTenant.mutate({ id: tenant.id, custom_limits: newLimits as any });
    setSelectedTenant({ ...tenant, custom_limits: newLimits });
  };

  const getEffectiveFeature = (tenant: Tenant, key: string): boolean => {
    if (tenant.custom_features[key] !== undefined) return tenant.custom_features[key];
    return tenant.plan?.features_enabled?.[key] ?? false;
  };

  const getEffectiveLimit = (tenant: Tenant, key: string, planDefault: number): number => {
    if (tenant.custom_limits[key] !== undefined) return tenant.custom_limits[key];
    return planDefault;
  };

  const handleInvite = () => {
    if (!inviteEmail || !selectedTenant) return;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail)) {
      toast({ title: "Invalid email address", variant: "destructive" });
      return;
    }
    createInvite.mutate(
      { tenant_id: selectedTenant.id, email: inviteEmail, role: inviteRole },
      { onSuccess: () => { setInviteEmail(""); setInviteRole("member"); } }
    );
  };

  const maxUsers = selectedTenant
    ? getEffectiveLimit(selectedTenant, "max_users", selectedTenant.plan?.max_users ?? 999)
    : 999;
  const currentSeats = members.length;
  const seatsRemaining = maxUsers - currentSeats;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tenant Management</h1>
          <p className="text-sm text-muted-foreground">Add companies, assign plans, configure features & limits</p>
        </div>
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" /> Add Company
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add New Company</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Company Name</Label><Input value={newTenant.name} onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-") })} placeholder="Acme Dental" /></div>
                <div><Label className="text-xs">Slug</Label><Input value={newTenant.slug} onChange={(e) => setNewTenant({ ...newTenant, slug: e.target.value })} placeholder="acme-dental" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Contact Email</Label><Input value={newTenant.contact_email} onChange={(e) => setNewTenant({ ...newTenant, contact_email: e.target.value })} placeholder="admin@acme.com" /></div>
                <div><Label className="text-xs">Country</Label><Input value={newTenant.country} onChange={(e) => setNewTenant({ ...newTenant, country: e.target.value })} placeholder="US" /></div>
              </div>
              <div>
                <Label className="text-xs">Subscription Plan</Label>
                <Select value={newTenant.plan_id} onValueChange={(v) => setNewTenant({ ...newTenant, plan_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select plan" /></SelectTrigger>
                  <SelectContent>
                    {plans.map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.display_name} — ${p.monthly_price_usd}/mo</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleCreate} disabled={createTenant.isPending} className="w-full">
                {createTenant.isPending ? "Creating..." : "Create Company"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-8" placeholder="Search tenants..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tenant List */}
        <div className="lg:col-span-1 space-y-2">
          {isLoading ? (
            <p className="text-sm text-muted-foreground p-4">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground p-4 text-center">No tenants found</p>
          ) : (
            filtered.map((t) => (
              <Card
                key={t.id}
                className={`cursor-pointer transition-colors hover:bg-accent/50 ${selectedTenant?.id === t.id ? "ring-2 ring-primary" : ""}`}
                onClick={() => setSelectedTenant(t)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{t.name}</p>
                        <p className="text-[10px] text-muted-foreground">{t.slug}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={t.status === "active" ? "default" : t.status === "suspended" ? "destructive" : "secondary"} className="text-[9px]">
                        {t.status}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">{t.plan?.display_name || "No plan"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-2">
          {selectedTenant ? (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Building2 className="h-5 w-5" /> {selectedTenant.name}
                  </CardTitle>
                  <Select value={selectedTenant.status} onValueChange={(v) => handleStatusChange(selectedTenant, v)}>
                    <SelectTrigger className="w-[120px] h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                      <SelectItem value="trial">Trial</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="plan" className="space-y-4">
                  <TabsList className="grid grid-cols-5 h-8">
                    <TabsTrigger value="plan" className="text-xs gap-1"><CreditCard className="h-3 w-3" /> Plan</TabsTrigger>
                    <TabsTrigger value="features" className="text-xs gap-1"><Shield className="h-3 w-3" /> Features</TabsTrigger>
                    <TabsTrigger value="limits" className="text-xs gap-1"><BarChart3 className="h-3 w-3" /> Limits</TabsTrigger>
                    <TabsTrigger value="members" className="text-xs gap-1"><Users className="h-3 w-3" /> Members</TabsTrigger>
                    <TabsTrigger value="requests" className="text-xs gap-1"><Sparkles className="h-3 w-3" /> Requests</TabsTrigger>
                  </TabsList>

                  {/* Plan Tab */}
                  <TabsContent value="plan" className="space-y-4">
                    <div>
                      <Label className="text-xs font-semibold">Subscription Plan</Label>
                      <Select value={selectedTenant.plan_id || ""} onValueChange={(v) => handlePlanChange(selectedTenant, v)}>
                        <SelectTrigger className="mt-1"><SelectValue placeholder="Select plan" /></SelectTrigger>
                        <SelectContent>
                          {plans.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.display_name} — ${p.monthly_price_usd}/mo ({p.max_cases_per_month} cases, {p.max_ai_analyses_per_month} AI, {p.max_users} users)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {selectedTenant.plan && (
                      <div className="rounded-lg border border-border p-3 space-y-2 bg-muted/30">
                        <p className="text-xs font-semibold">{selectedTenant.plan.display_name} Plan Details</p>
                        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                          <span>Cases/month: <strong className="text-foreground">{selectedTenant.plan.max_cases_per_month}</strong></span>
                          <span>AI analyses/month: <strong className="text-foreground">{selectedTenant.plan.max_ai_analyses_per_month}</strong></span>
                          <span>Storage: <strong className="text-foreground">{selectedTenant.plan.max_storage_mb} MB</strong></span>
                          <span>Max users: <strong className="text-foreground">{selectedTenant.plan.max_users}</strong></span>
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Subscription Start</Label>
                        <Input type="date" value={selectedTenant.subscription_start || ""} onChange={(e) => { updateTenant.mutate({ id: selectedTenant.id, subscription_start: e.target.value }); setSelectedTenant({ ...selectedTenant, subscription_start: e.target.value }); }} />
                      </div>
                      <div>
                        <Label className="text-xs">Subscription End</Label>
                        <Input type="date" value={selectedTenant.subscription_end || ""} onChange={(e) => { updateTenant.mutate({ id: selectedTenant.id, subscription_end: e.target.value }); setSelectedTenant({ ...selectedTenant, subscription_end: e.target.value }); }} />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs">Notes</Label>
                      <Textarea value={selectedTenant.notes || ""} onChange={(e) => setSelectedTenant({ ...selectedTenant, notes: e.target.value })} onBlur={() => updateTenant.mutate({ id: selectedTenant.id, notes: selectedTenant.notes })} placeholder="Internal notes about this tenant..." rows={3} />
                    </div>
                  </TabsContent>

                  {/* Features Tab */}
                  <TabsContent value="features" className="space-y-3">
                    <p className="text-xs text-muted-foreground">Toggle features on/off for this company. Overrides are shown with a custom badge.</p>
                    {FEATURE_KEYS.map((f) => {
                      const planDefault = selectedTenant.plan?.features_enabled?.[f.key] ?? false;
                      const hasOverride = selectedTenant.custom_features[f.key] !== undefined;
                      const effective = getEffectiveFeature(selectedTenant, f.key);
                      return (
                        <div key={f.key} className="flex items-center justify-between p-3 rounded-lg border border-border">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium">{f.label}</p>
                              {hasOverride && <Badge variant="outline" className="text-[8px] h-4">Custom</Badge>}
                            </div>
                            <p className="text-[10px] text-muted-foreground">{f.desc}</p>
                            {!hasOverride && <p className="text-[9px] text-muted-foreground mt-0.5">Inherited from {selectedTenant.plan?.display_name || "plan"}: {planDefault ? "ON" : "OFF"}</p>}
                          </div>
                          <Switch checked={effective} onCheckedChange={(v) => handleFeatureToggle(selectedTenant, f.key, v)} />
                        </div>
                      );
                    })}
                  </TabsContent>

                  {/* Limits Tab */}
                  <TabsContent value="limits" className="space-y-4">
                    <p className="text-xs text-muted-foreground">Override plan limits for this company. Leave empty to use plan defaults.</p>
                    {[
                      { key: "max_cases_per_month", label: "Cases per Month", planKey: "max_cases_per_month" as const },
                      { key: "max_ai_analyses_per_month", label: "AI Analyses per Month", planKey: "max_ai_analyses_per_month" as const },
                      { key: "max_storage_mb", label: "Storage (MB)", planKey: "max_storage_mb" as const },
                      { key: "max_users", label: "Max Users", planKey: "max_users" as const },
                    ].map((l) => {
                      const planDefault = selectedTenant.plan?.[l.planKey] ?? 0;
                      const effective = getEffectiveLimit(selectedTenant, l.key, planDefault);
                      return (
                        <div key={l.key} className="flex items-center gap-4">
                          <div className="flex-1">
                            <Label className="text-xs">{l.label}</Label>
                            <p className="text-[10px] text-muted-foreground">Plan default: {planDefault}</p>
                          </div>
                          <Input
                            type="number"
                            className="w-24 h-8 text-sm"
                            value={selectedTenant.custom_limits[l.key] ?? ""}
                            placeholder={String(planDefault)}
                            onChange={(e) => {
                              const val = e.target.value ? parseInt(e.target.value) : undefined;
                              if (val !== undefined) handleLimitChange(selectedTenant, l.key, val);
                            }}
                          />
                          <span className="text-xs text-muted-foreground w-16">Eff: {effective}</span>
                        </div>
                      );
                    })}
                  </TabsContent>

                  {/* Members Tab */}
                  <TabsContent value="members" className="space-y-4">
                    {/* Seat Usage */}
                    <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/30">
                      <div>
                        <p className="text-sm font-medium">Seat Usage</p>
                        <p className="text-xs text-muted-foreground">{currentSeats} of {maxUsers} seats used</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-32 h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${Math.min((currentSeats / maxUsers) * 100, 100)}%` }}
                          />
                        </div>
                        <Badge variant={seatsRemaining > 0 ? "secondary" : "destructive"} className="text-[10px]">
                          {seatsRemaining > 0 ? `${seatsRemaining} remaining` : "Full"}
                        </Badge>
                      </div>
                    </div>

                    {/* Invite Form */}
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <Label className="text-xs">Invite by Email</Label>
                        <div className="flex gap-2 mt-1">
                          <Input
                            type="email"
                            placeholder="user@example.com"
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleInvite()}
                          />
                          <Select value={inviteRole} onValueChange={setInviteRole}>
                            <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {MEMBER_ROLES.map((r) => (
                                <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={handleInvite}
                        disabled={!inviteEmail || createInvite.isPending || seatsRemaining <= 0}
                        className="gap-1"
                      >
                        <UserPlus className="h-3.5 w-3.5" /> Invite
                      </Button>
                    </div>

                    <Separator />

                    {/* Current Members */}
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        Members ({members.length})
                      </p>
                      {members.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-6">No members yet. Invite someone to get started.</p>
                      ) : (
                        <div className="space-y-2">
                          {members.map((m) => {
                            const name = m.profile?.full_name || m.user_id.slice(0, 8);
                            const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
                            return (
                              <div key={m.id} className="flex items-center justify-between p-2.5 rounded-lg border border-border">
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="text-[10px] bg-primary/10 text-primary">{initials}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <p className="text-sm font-medium">{name}</p>
                                      {m.is_owner && <Crown className="h-3 w-3 text-amber-500" />}
                                    </div>
                                    <p className="text-[10px] text-muted-foreground">{m.user_id.slice(0, 8)}...</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Select
                                    value={m.role}
                                    onValueChange={(v) => updateMember.mutate({ id: m.id, tenant_id: selectedTenant.id, role: v })}
                                  >
                                    <SelectTrigger className="w-[100px] h-7 text-[11px]"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                      {MEMBER_ROLES.map((r) => (
                                        <SelectItem key={r} value={r} className="capitalize text-xs">{r}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                    onClick={() => removeMember.mutate({ id: m.id, tenant_id: selectedTenant.id })}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Pending Invites */}
                    {invites.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                          Pending Invitations ({invites.filter((i) => i.status === "pending").length})
                        </p>
                        <div className="space-y-2">
                          {invites.filter((i) => i.status === "pending").map((inv) => (
                            <div key={inv.id} className="flex items-center justify-between p-2.5 rounded-lg border border-dashed border-border">
                              <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                                  <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                                </div>
                                <div>
                                  <p className="text-sm">{inv.email}</p>
                                  <p className="text-[10px] text-muted-foreground capitalize">
                                    Invited as {inv.role} · {new Date(inv.created_at).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                onClick={() => cancelInvite.mutate({ id: inv.id, tenant_id: selectedTenant.id })}
                              >
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  {/* Requests Tab */}
                  <TabsContent value="requests">
                    <UpgradeRequestsList tenantId={selectedTenant.id} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          ) : (
            <Card className="flex items-center justify-center h-64">
              <p className="text-muted-foreground text-sm">Select a tenant to manage</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
