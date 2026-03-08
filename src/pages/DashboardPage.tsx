import { StatCard } from "@/components/dashboard/StatCard";
import { Users, Brain, FileText, Calendar } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { useLanguage } from "@/contexts/LanguageContext";

const analysisData = [
  { month: "Jan", analyses: 120 }, { month: "Feb", analyses: 145 },
  { month: "Mar", analyses: 180 }, { month: "Apr", analyses: 210 },
  { month: "May", analyses: 195 }, { month: "Jun", analyses: 250 },
];

const accuracyData = [
  { day: "Mon", accuracy: 96.2 }, { day: "Tue", accuracy: 97.1 },
  { day: "Wed", accuracy: 95.8 }, { day: "Thu", accuracy: 97.5 },
  { day: "Fri", accuracy: 98.2 }, { day: "Sat", accuracy: 96.9 },
];

const recentCases = [
  { id: "CS-1042", patient: "Sarah Johnson", type: "Lateral Ceph", status: "completed", time: "2m ago" },
  { id: "CS-1041", patient: "Ahmad Hassan", type: "Frontal Ceph", status: "processing", time: "5m ago" },
  { id: "CS-1040", patient: "Maria Garcia", type: "Dental Pan", status: "completed", time: "1h ago" },
  { id: "CS-1039", patient: "James Chen", type: "CBCT", status: "queued", time: "2h ago" },
  { id: "CS-1038", patient: "Fatima Al-Said", type: "Lateral Ceph", status: "completed", time: "3h ago" },
];

const statusStyles: Record<string, string> = {
  completed: "bg-success/10 text-success",
  processing: "bg-warning/10 text-warning",
  queued: "bg-muted text-muted-foreground",
  failed: "bg-destructive/10 text-destructive",
};

export default function DashboardPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("nav_dashboard")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("welcome_back")}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={t("total_patients")} value="1,284" change={`+12% ${t("this_month")}`} changeType="positive" icon={Users} />
        <StatCard title={t("ai_analyses")} value="3,847" change={`+23% ${t("this_month")}`} changeType="positive" icon={Brain} />
        <StatCard title={t("reports_generated")} value="892" change={`+8% ${t("this_month")}`} changeType="positive" icon={FileText} />
        <StatCard title={t("appointments_today")} value="12" change={`3 ${t("remaining")}`} changeType="neutral" icon={Calendar} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">{t("monthly_analyses")}</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={analysisData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="analyses" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">{t("ai_accuracy_trend")}</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={accuracyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis domain={[94, 100]} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="accuracy" stroke="hsl(var(--accent))" strokeWidth={2} dot={{ fill: "hsl(var(--accent))", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Cases */}
      <div className="stat-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground">{t("recent_cases")}</h3>
          <button className="text-xs font-medium text-primary hover:underline">{t("view_all")}</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-3 text-start text-xs font-medium text-muted-foreground">{t("case_id")}</th>
                <th className="pb-3 text-start text-xs font-medium text-muted-foreground">{t("patient")}</th>
                <th className="pb-3 text-start text-xs font-medium text-muted-foreground">{t("type")}</th>
                <th className="pb-3 text-start text-xs font-medium text-muted-foreground">{t("status")}</th>
                <th className="pb-3 text-start text-xs font-medium text-muted-foreground">{t("time")}</th>
              </tr>
            </thead>
            <tbody>
              {recentCases.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                  <td className="py-3 text-sm font-medium text-foreground">{c.id}</td>
                  <td className="py-3 text-sm text-foreground">{c.patient}</td>
                  <td className="py-3 text-sm text-muted-foreground">{c.type}</td>
                  <td className="py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[c.status]}`}>
                      {t(c.status)}
                    </span>
                  </td>
                  <td className="py-3 text-xs text-muted-foreground">{c.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
