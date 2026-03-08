import { useState } from "react";
import { StatCard } from "@/components/dashboard/StatCard";
import { Shield, Users, Brain, Server, Activity, AlertTriangle, CheckCircle, Clock, Settings, BarChart3, X, Bell, BellOff } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const usageData = [
  { day: "Mon", analyses: 45 }, { day: "Tue", analyses: 62 },
  { day: "Wed", analyses: 58 }, { day: "Thu", analyses: 71 },
  { day: "Fri", analyses: 55 }, { day: "Sat", analyses: 28 },
  { day: "Sun", analyses: 15 },
];

const providerDistribution = [
  { name: "Cloud API", value: 65, color: "hsl(210 100% 40%)" },
  { name: "Local Model", value: 25, color: "hsl(195 90% 40%)" },
  { name: "Edge Node", value: 10, color: "hsl(142 71% 35%)" },
];

const INITIAL_ALERTS = [
  { id: "a1", type: "warning", message: "Edge Node Cairo latency increased to 520ms", time: "15m ago", acknowledged: false },
  { id: "a2", type: "info", message: "Model ceph-net-v2.1 deployed successfully", time: "1h ago", acknowledged: false },
  { id: "a3", type: "error", message: "Research model endpoint unreachable", time: "2h ago", acknowledged: false },
];

const adminLinks = [
  { title: "User Management", desc: "Manage users, roles, and permissions", icon: Users, href: "/admin/users" },
  { title: "AI Providers", desc: "Configure AI endpoints and routing", icon: Server, href: "/admin/providers" },
  { title: "Analytics", desc: "View platform usage analytics", icon: BarChart3, href: "/admin/analytics" },
  { title: "System Settings", desc: "Configure system and deployment", icon: Settings, href: "/admin/system" },
];

export default function AdminPage() {
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);

  const handleDismissAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
    toast.success("Alert dismissed");
  };

  const handleAcknowledgeAlert = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
    toast.success("Alert acknowledged");
  };

  const handleDismissAll = () => {
    setAlerts([]);
    toast.success("All alerts dismissed");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Console</h1>
        <p className="text-sm text-muted-foreground mt-1">Platform administration and monitoring</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Users" value="342" change="+18 this week" changeType="positive" icon={Users} />
        <StatCard title="Total Analyses" value="12,847" change="+1,284 this month" changeType="positive" icon={Brain} />
        <StatCard title="Active Providers" value="3/4" change="1 inactive" changeType="neutral" icon={Server} />
        <StatCard title="System Uptime" value="99.7%" change="Last 30 days" changeType="positive" icon={Activity} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Weekly Analysis Volume</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={usageData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="analyses" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Provider Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={providerDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>
                {providerDistribution.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1.5">
            {providerDistribution.map((p) => (
              <div key={p.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="text-foreground">{p.name}</span>
                </div>
                <span className="text-muted-foreground">{p.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alerts & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">System Alerts</h3>
            {alerts.length > 0 && (
              <button onClick={handleDismissAll} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                Dismiss All
              </button>
            )}
          </div>
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <BellOff className="h-8 w-8 mb-2" />
                <p className="text-sm">No active alerts</p>
              </div>
            ) : (
              alerts.map((alert) => (
                <div key={alert.id} className={`flex items-start gap-3 rounded-lg border border-border p-3 ${alert.acknowledged ? "opacity-60" : ""}`}>
                  {alert.type === "warning" && <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />}
                  {alert.type === "info" && <CheckCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />}
                  {alert.type === "error" && <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />}
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{alert.time}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {!alert.acknowledged && (
                      <button onClick={() => handleAcknowledgeAlert(alert.id)} className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" title="Acknowledge">
                        <Bell className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button onClick={() => handleDismissAlert(alert.id)} className="rounded p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" title="Dismiss">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Quick Actions</h3>
          <div className="space-y-2">
            {adminLinks.map((link) => (
              <Link key={link.href} to={link.href} className="flex items-center gap-3 rounded-lg border border-border p-3 hover:bg-secondary/30 transition-colors">
                <div className="rounded-lg bg-primary/10 p-2">
                  <link.icon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{link.title}</p>
                  <p className="text-xs text-muted-foreground">{link.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
