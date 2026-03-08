import { useTenants, usePlans } from "@/hooks/use-tenants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, CreditCard, Users, BarChart3, Activity } from "lucide-react";

export default function SuperAdminDashboard() {
  const { data: tenants = [] } = useTenants();
  const { data: plans = [] } = usePlans();

  const activeTenants = tenants.filter((t) => t.status === "active").length;
  const totalRevenue = tenants.reduce((sum, t) => {
    const plan = plans.find((p) => p.id === t.plan_id);
    return sum + (plan?.monthly_price_usd || 0);
  }, 0);
  const totalUsers = tenants.reduce((sum, t) => {
    const plan = plans.find((p) => p.id === t.plan_id);
    return sum + (plan?.max_users || 0);
  }, 0);

  const stats = [
    { label: "Total Tenants", value: tenants.length, icon: Building2, color: "text-primary" },
    { label: "Active", value: activeTenants, icon: Activity, color: "text-emerald-500" },
    { label: "Monthly Revenue", value: `$${totalRevenue.toLocaleString()}`, icon: CreditCard, color: "text-amber-500" },
    { label: "Total User Seats", value: totalUsers, icon: Users, color: "text-blue-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Super Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">Manage tenants, subscriptions, and platform settings</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{s.label}</p>
                  <p className="text-2xl font-bold mt-1">{s.value}</p>
                </div>
                <s.icon className={`h-8 w-8 ${s.color} opacity-80`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Tenants */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="h-4 w-4" /> Recent Tenants
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {tenants.slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.contact_email || t.slug}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    {t.plan?.display_name || "No Plan"}
                  </Badge>
                  <Badge variant={t.status === "active" ? "default" : "secondary"} className="text-[10px]">
                    {t.status}
                  </Badge>
                </div>
              </div>
            ))}
            {tenants.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No tenants yet. Add your first company.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Plans Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CreditCard className="h-4 w-4" /> Subscription Plans
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((p) => {
              const count = tenants.filter((t) => t.plan_id === p.id).length;
              return (
                <div key={p.id} className="rounded-lg border border-border p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm">{p.display_name}</h3>
                    <span className="text-lg font-bold text-primary">${p.monthly_price_usd}/mo</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{p.description}</p>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground pt-1">
                    <span>{p.max_cases_per_month} cases</span>
                    <span>{p.max_ai_analyses_per_month} AI runs</span>
                    <span>{p.max_users} users</span>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">{count} tenant{count !== 1 ? "s" : ""}</Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
