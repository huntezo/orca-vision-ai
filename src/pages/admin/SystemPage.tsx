import { Settings, Database, Server, Shield, Globe, Clock, HardDrive, RefreshCw, Save } from "lucide-react";
import { cn } from "@/lib/utils";

const systemInfo = [
  { label: "Platform Version", value: "ORCA v2.4.1" },
  { label: "API Version", value: "v2.1.0" },
  { label: "Database", value: "PostgreSQL 16.2" },
  { label: "Storage Used", value: "847 GB / 2 TB" },
  { label: "Uptime", value: "45 days, 12 hours" },
  { label: "Last Backup", value: "2026-03-07 03:00 UTC" },
];

const configSections = [
  {
    title: "General Settings",
    icon: Settings,
    fields: [
      { label: "Institution Name", value: "ORCA Dental Clinic", type: "text" },
      { label: "Default Language", value: "English", type: "select", options: ["English", "Arabic", "French", "Spanish"] },
      { label: "Timezone", value: "UTC+3", type: "select", options: ["UTC", "UTC+1", "UTC+2", "UTC+3", "UTC+4"] },
      { label: "Session Timeout (min)", value: "30", type: "number" },
    ],
  },
  {
    title: "Security",
    icon: Shield,
    fields: [
      { label: "Two-Factor Authentication", value: "enabled", type: "toggle" },
      { label: "Password Min Length", value: "12", type: "number" },
      { label: "Max Login Attempts", value: "5", type: "number" },
      { label: "API Rate Limit (req/min)", value: "100", type: "number" },
    ],
  },
  {
    title: "Storage & Backup",
    icon: HardDrive,
    fields: [
      { label: "Auto Backup", value: "enabled", type: "toggle" },
      { label: "Backup Frequency", value: "Daily", type: "select", options: ["Hourly", "Daily", "Weekly"] },
      { label: "Retention Period (days)", value: "90", type: "number" },
      { label: "DICOM Storage Path", value: "/data/dicom", type: "text" },
    ],
  },
];

export default function SystemPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">System Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Platform configuration and maintenance</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Save className="h-4 w-4" /> Save Changes
        </button>
      </div>

      {/* System Info */}
      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-4">System Information</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {systemInfo.map((info) => (
            <div key={info.label}>
              <p className="text-xs text-muted-foreground">{info.label}</p>
              <p className="text-sm font-medium text-foreground mt-0.5">{info.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Config Sections */}
      {configSections.map((section) => (
        <div key={section.title} className="stat-card">
          <div className="flex items-center gap-2 mb-4">
            <section.icon className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">{section.title}</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {section.fields.map((field) => (
              <div key={field.label}>
                <label className="text-sm font-medium text-foreground">{field.label}</label>
                {field.type === "text" && (
                  <input type="text" defaultValue={field.value}
                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                )}
                {field.type === "number" && (
                  <input type="number" defaultValue={field.value}
                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                )}
                {field.type === "select" && (
                  <select defaultValue={field.value}
                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {field.options?.map((opt) => <option key={opt}>{opt}</option>)}
                  </select>
                )}
                {field.type === "toggle" && (
                  <div className="mt-2">
                    <button className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                      field.value === "enabled" ? "bg-primary" : "bg-muted"
                    )}>
                      <span className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                        field.value === "enabled" ? "translate-x-6" : "translate-x-1"
                      )} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Maintenance */}
      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-4">Maintenance Actions</h3>
        <div className="flex flex-wrap gap-3">
          <button className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
            <Database className="h-4 w-4" /> Run Backup Now
          </button>
          <button className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
            <RefreshCw className="h-4 w-4" /> Clear Cache
          </button>
          <button className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
            <Server className="h-4 w-4" /> Restart Services
          </button>
          <button className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
            <Globe className="h-4 w-4" /> Check Updates
          </button>
        </div>
      </div>
    </div>
  );
}
