import { useState, useMemo } from "react";
import { useTenants, useTenantUsage } from "@/hooks/use-tenants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, Legend,
} from "recharts";
import { BarChart3, HardDrive, BrainCircuit, FolderOpen, TrendingUp } from "lucide-react";
import { format, parseISO } from "date-fns";

const COLORS = [
  "hsl(210 100% 45%)",
  "hsl(142 71% 40%)",
  "hsl(45 93% 47%)",
  "hsl(330 80% 50%)",
  "hsl(195 90% 40%)",
  "hsl(270 60% 55%)",
];

export default function UsageAnalyticsPage() {
  const { data: tenants = [] } = useTenants();
  const [selectedTenantId, setSelectedTenantId] = useState<string>("all");

  const activeTenants = tenants.filter((t) => t.status === "active");

  // Fetch usage for selected tenant (or first tenant for single view)
  const singleTenantId = selectedTenantId !== "all" ? selectedTenantId : null;
  const { data: singleUsage = [] } = useTenantUsage(singleTenantId);

  // For "all" view, we aggregate from all tenants — fetch each
  const tenantIds = activeTenants.map((t) => t.id);

  // We'll use individual hooks for up to 10 tenants for the overview
  const t0 = useTenantUsage(selectedTenantId === "all" && tenantIds[0] ? tenantIds[0] : null);
  const t1 = useTenantUsage(selectedTenantId === "all" && tenantIds[1] ? tenantIds[1] : null);
  const t2 = useTenantUsage(selectedTenantId === "all" && tenantIds[2] ? tenantIds[2] : null);
  const t3 = useTenantUsage(selectedTenantId === "all" && tenantIds[3] ? tenantIds[3] : null);
  const t4 = useTenantUsage(selectedTenantId === "all" && tenantIds[4] ? tenantIds[4] : null);
  const t5 = useTenantUsage(selectedTenantId === "all" && tenantIds[5] ? tenantIds[5] : null);

  const allUsageByTenant = useMemo(() => {
    const map: Record<string, typeof singleUsage> = {};
    const sources = [t0, t1, t2, t3, t4, t5];
    tenantIds.slice(0, 6).forEach((id, i) => {
      if (sources[i]?.data) map[id] = sources[i].data!;
    });
    return map;
  }, [t0.data, t1.data, t2.data, t3.data, t4.data, t5.data, tenantIds]);

  // Usage data to display
  const usageData = selectedTenantId === "all"
    ? Object.values(allUsageByTenant).flat()
    : singleUsage;

  // Summary stats
  const totalCases = usageData.reduce((s, u) => s + u.cases_used, 0);
  const totalAI = usageData.reduce((s, u) => s + u.ai_analyses_used, 0);
  const totalStorage = usageData.reduce((s, u) => s + u.storage_used_mb, 0);

  // Monthly trend data (aggregate by period_start month)
  const monthlyTrend = useMemo(() => {
    const map: Record<string, { month: string; cases: number; ai: number; storage: number }> = {};
    usageData.forEach((u) => {
      const key = u.period_start.slice(0, 7); // YYYY-MM
      if (!map[key]) {
        map[key] = { month: key, cases: 0, ai: 0, storage: 0 };
      }
      map[key].cases += u.cases_used;
      map[key].ai += u.ai_analyses_used;
      map[key].storage += u.storage_used_mb;
    });
    return Object.values(map).sort((a, b) => a.month.localeCompare(b.month)).map((m) => ({
      ...m,
      label: format(parseISO(m.month + "-01"), "MMM yyyy"),
      storage: Math.round(m.storage),
    }));
  }, [usageData]);

  // Per-tenant breakdown for pie chart
  const tenantBreakdown = useMemo(() => {
    if (selectedTenantId !== "all") return [];
    return activeTenants.slice(0, 6).map((t, i) => {
      const usage = allUsageByTenant[t.id] || [];
      const total = usage.reduce((s, u) => s + u.cases_used + u.ai_analyses_used, 0);
      return { name: t.name, value: total, color: COLORS[i % COLORS.length] };
    }).filter((t) => t.value > 0);
  }, [selectedTenantId, activeTenants, allUsageByTenant]);

  const stats = [
    { label: "Total Cases Processed", value: totalCases.toLocaleString(), icon: FolderOpen, color: "text-primary" },
    { label: "AI Analyses Run", value: totalAI.toLocaleString(), icon: BrainCircuit, color: "text-emerald-500" },
    { label: "Storage Used", value: `${(totalStorage / 1024).toFixed(1)} GB`, icon: HardDrive, color: "text-amber-500" },
    { label: "Active Tenants", value: activeTenants.length, icon: TrendingUp, color: "text-blue-500" },
  ];

  const tooltipStyle = {
    background: "hsl(var(--card))",
    border: "1px solid hsl(var(--border))",
    borderRadius: 8,
    fontSize: 12,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Usage Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor tenant resource consumption and trends
          </p>
        </div>
        <Select value={selectedTenantId} onValueChange={setSelectedTenantId}>
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Filter by tenant" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tenants</SelectItem>
            {tenants.map((t) => (
              <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Cases & AI */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4" /> Monthly Cases & AI Analyses
            </CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyTrend.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-16">No usage data yet. Data appears once tenants start processing cases.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Bar dataKey="cases" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Cases" />
                  <Bar dataKey="ai" fill="hsl(142 71% 40%)" radius={[4, 4, 0, 0]} name="AI Analyses" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Storage Over Time */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <HardDrive className="h-4 w-4" /> Storage Consumption (MB)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyTrend.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-16">No storage data available yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="storage" stroke="hsl(45 93% 47%)" fill="hsl(45 93% 47% / 0.15)" name="Storage (MB)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tenant Breakdown Pie */}
      {selectedTenantId === "all" && tenantBreakdown.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Usage by Tenant</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-8">
              <ResponsiveContainer width="50%" height={240}>
                <PieChart>
                  <Pie data={tenantBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="value" paddingAngle={3}>
                    {tenantBreakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 flex-1">
                {tenantBreakdown.map((t) => (
                  <div key={t.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: t.color }} />
                      <span className="text-foreground">{t.name}</span>
                    </div>
                    <span className="font-medium text-foreground">{t.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Per-tenant table */}
      {selectedTenantId !== "all" && singleUsage.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Period Detail</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="text-left py-2 font-medium">Period</th>
                    <th className="text-right py-2 font-medium">Cases</th>
                    <th className="text-right py-2 font-medium">AI Analyses</th>
                    <th className="text-right py-2 font-medium">Storage (MB)</th>
                  </tr>
                </thead>
                <tbody>
                  {singleUsage.map((u) => (
                    <tr key={u.id} className="border-b border-border last:border-0">
                      <td className="py-2">{format(parseISO(u.period_start), "MMM yyyy")}</td>
                      <td className="py-2 text-right">{u.cases_used}</td>
                      <td className="py-2 text-right">{u.ai_analyses_used}</td>
                      <td className="py-2 text-right">{Math.round(u.storage_used_mb)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
