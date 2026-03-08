import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import { Download, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const dailyUsage = [
  { day: "Mon", analyses: 45, reports: 12, logins: 28 },
  { day: "Tue", analyses: 62, reports: 18, logins: 35 },
  { day: "Wed", analyses: 58, reports: 15, logins: 32 },
  { day: "Thu", analyses: 71, reports: 22, logins: 40 },
  { day: "Fri", analyses: 55, reports: 14, logins: 30 },
  { day: "Sat", analyses: 28, reports: 5, logins: 12 },
  { day: "Sun", analyses: 15, reports: 3, logins: 8 },
];

const monthlyTrend = [
  { month: "Oct", users: 280, analyses: 8400 },
  { month: "Nov", users: 295, analyses: 9200 },
  { month: "Dec", users: 310, analyses: 10100 },
  { month: "Jan", users: 320, analyses: 10800 },
  { month: "Feb", users: 335, analyses: 11600 },
  { month: "Mar", users: 342, analyses: 12847 },
];

const analysisTypes = [
  { name: "Lateral Ceph", value: 48, color: "hsl(210 100% 40%)" },
  { name: "Dental Pan", value: 25, color: "hsl(195 90% 40%)" },
  { name: "CBCT", value: 15, color: "hsl(142 71% 35%)" },
  { name: "Frontal Ceph", value: 12, color: "hsl(45 93% 47%)" },
];

const topUsers = [
  { name: "Dr. Ahmad Hassan", analyses: 842, dept: "Orthodontics" },
  { name: "Dr. Sarah Mitchell", analyses: 634, dept: "Orthodontics" },
  { name: "Dr. James Chen", analyses: 421, dept: "Oral Surgery" },
  { name: "Dr. Maria Garcia", analyses: 387, dept: "Periodontics" },
  { name: "Fatima Al-Said", analyses: 312, dept: "Radiology" },
];

type DateRange = "7d" | "30d" | "90d" | "1y";

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState<DateRange>("30d");

  const handleExport = () => {
    const content = [
      "ORCA Platform Analytics Report",
      `Date Range: ${dateRange}`,
      `Generated: ${new Date().toISOString()}`,
      "",
      "=== Summary ===",
      "Total Analyses: 12,847",
      "Active Users: 342",
      "Reports Generated: 892",
      "Avg Processing Time: 1.28s",
      "",
      "=== Daily Usage ===",
      dailyUsage.map(d => `${d.day}: ${d.analyses} analyses, ${d.reports} reports`).join("\n"),
      "",
      "=== Top Users ===",
      topUsers.map((u, i) => `${i + 1}. ${u.name} (${u.dept}) — ${u.analyses} analyses`).join("\n"),
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics_report_${dateRange}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Analytics report exported");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Platform Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">Usage metrics and performance insights</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-input overflow-hidden">
            {(["7d", "30d", "90d", "1y"] as DateRange[]).map(r => (
              <button key={r} onClick={() => { setDateRange(r); toast.success(`Showing ${r} data`); }} className={cn("px-3 py-2 text-xs font-medium transition-colors", dateRange === r ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground")}>
                {r}
              </button>
            ))}
          </div>
          <button onClick={handleExport} className="flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
            <Download className="h-4 w-4" /> Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">12,847</p>
          <p className="text-xs text-muted-foreground">Total Analyses</p>
          <p className="text-xs text-success mt-1">+10.7% vs last month</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">342</p>
          <p className="text-xs text-muted-foreground">Active Users</p>
          <p className="text-xs text-success mt-1">+2.1% vs last month</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">892</p>
          <p className="text-xs text-muted-foreground">Reports Generated</p>
          <p className="text-xs text-success mt-1">+8.4% vs last month</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">1.28s</p>
          <p className="text-xs text-muted-foreground">Avg Processing Time</p>
          <p className="text-xs text-success mt-1">-15% vs last month</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Daily Activity</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={dailyUsage}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="analyses" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Analyses" />
              <Bar dataKey="reports" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} name="Reports" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Monthly Growth</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="analyses" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.1)" name="Analyses" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Analysis Types</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={analysisTypes} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>
                {analysisTypes.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1.5">
            {analysisTypes.map((t) => (
              <div key={t.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.color }} />
                  <span className="text-foreground">{t.name}</span>
                </div>
                <span className="text-muted-foreground">{t.value}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Top Users by Analyses</h3>
          <div className="space-y-3">
            {topUsers.map((u, i) => (
              <div key={u.name} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{i + 1}</span>
                  <div>
                    <p className="text-sm font-medium text-foreground">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.dept}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-foreground">{u.analyses}</p>
                  <p className="text-xs text-muted-foreground">analyses</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
