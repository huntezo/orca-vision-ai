import { usePlans, useUpdatePlan, useTenants } from "@/hooks/use-tenants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { CreditCard, Check, X } from "lucide-react";
import { useState } from "react";

const FEATURE_LABELS: Record<string, string> = {
  analysis_modules: "Analysis Modules",
  simulation_3d: "3D Simulation",
  ai_features: "AI Features",
  research_validation: "Research & Validation",
};

export default function PlansPage() {
  const { data: plans = [], isLoading } = usePlans();
  const { data: tenants = [] } = useTenants();
  const updatePlan = useUpdatePlan();
  const [editingId, setEditingId] = useState<string | null>(null);

  if (isLoading) return <div className="p-6 text-muted-foreground">Loading plans...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Subscription Plans</h1>
        <p className="text-sm text-muted-foreground">Configure plan tiers, pricing, limits, and included features</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const tenantCount = tenants.filter((t) => t.plan_id === plan.id).length;
          const isEditing = editingId === plan.id;
          return (
            <Card key={plan.id} className={`relative ${plan.tier === 2 ? "ring-2 ring-primary" : ""}`}>
              {plan.tier === 2 && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="text-[10px]">Most Popular</Badge>
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{plan.display_name}</CardTitle>
                  <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setEditingId(isEditing ? null : plan.id)}>
                    {isEditing ? "Done" : "Edit"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">{plan.description}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Price */}
                <div className="flex items-baseline gap-1">
                  {isEditing ? (
                    <div className="flex items-center gap-1">
                      <span className="text-lg">$</span>
                      <Input
                        type="number"
                        className="w-20 h-8 text-lg font-bold"
                        defaultValue={plan.monthly_price_usd}
                        onBlur={(e) => updatePlan.mutate({ id: plan.id, monthly_price_usd: parseFloat(e.target.value) })}
                      />
                      <span className="text-sm text-muted-foreground">/mo</span>
                    </div>
                  ) : (
                    <>
                      <span className="text-3xl font-bold">${plan.monthly_price_usd}</span>
                      <span className="text-sm text-muted-foreground">/mo</span>
                    </>
                  )}
                </div>

                <Badge variant="secondary" className="text-[10px]">
                  {tenantCount} tenant{tenantCount !== 1 ? "s" : ""}
                </Badge>

                <Separator />

                {/* Limits */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Limits</p>
                  {[
                    { key: "max_cases_per_month" as const, label: "Cases/month" },
                    { key: "max_ai_analyses_per_month" as const, label: "AI analyses/month" },
                    { key: "max_storage_mb" as const, label: "Storage (MB)" },
                    { key: "max_users" as const, label: "Users" },
                  ].map((l) => (
                    <div key={l.key} className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{l.label}</span>
                      {isEditing ? (
                        <Input
                          type="number"
                          className="w-20 h-6 text-xs text-right"
                          defaultValue={plan[l.key]}
                          onBlur={(e) => updatePlan.mutate({ id: plan.id, [l.key]: parseInt(e.target.value) })}
                        />
                      ) : (
                        <span className="text-xs font-medium">{plan[l.key]}</span>
                      )}
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Features */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Features</p>
                  {Object.entries(FEATURE_LABELS).map(([key, label]) => {
                    const enabled = plan.features_enabled?.[key] ?? false;
                    return (
                      <div key={key} className="flex items-center justify-between">
                        <span className="text-xs">{label}</span>
                        {isEditing ? (
                          <Switch
                            checked={enabled}
                            onCheckedChange={(v) => {
                              const newFeatures = { ...plan.features_enabled, [key]: v };
                              updatePlan.mutate({ id: plan.id, features_enabled: newFeatures as any });
                            }}
                          />
                        ) : enabled ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground/30" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
