import { Bell, Search, Globe, ChevronDown, LogOut, User, Settings } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

const notifications = [
  { id: 1, title: "Analysis completed", desc: "Cephalometric analysis for Patient #1042", time: "2m ago", type: "success" as const },
  { id: 2, title: "New appointment", desc: "Dr. Sarah scheduled for tomorrow 10:00 AM", time: "15m ago", type: "info" as const },
  { id: 3, title: "Training job finished", desc: "Model ceph-net-v2.1 training completed", time: "1h ago", type: "success" as const },
  { id: 4, title: "Analysis failed", desc: "Provider timeout for case #2091", time: "2h ago", type: "error" as const },
];

export function Topbar() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const { t, language, toggleLanguage, isRTL } = useLanguage();

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6">
      {/* Search */}
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className={cn("absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground", isRTL ? "right-3" : "left-3")} />
          <input
            type="text"
            placeholder={t("search_placeholder")}
            className={cn(
              "w-full rounded-lg border border-input bg-background py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring",
              isRTL ? "pr-10 pl-4" : "pl-10 pr-4"
            )}
          />
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-3">
        {/* Language toggle */}
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          title={language === "en" ? "التبديل إلى العربية" : "Switch to English"}
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline font-medium">{language === "en" ? "العربية" : "EN"}</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false); }}
            className="relative rounded-lg p-2 text-muted-foreground hover:bg-secondary transition-colors"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />
          </button>

          {showNotifications && (
            <div className={cn("absolute top-12 z-50 w-80 rounded-xl border border-border bg-card shadow-elevated", isRTL ? "left-0" : "right-0")}>
              <div className="flex items-center justify-between border-b border-border p-4">
                <h3 className="text-sm font-semibold text-foreground">{t("notifications")}</h3>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">4 new</span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="flex gap-3 border-b border-border p-4 last:border-0 hover:bg-secondary/50 transition-colors cursor-pointer">
                    <div className={cn(
                      "mt-0.5 h-2 w-2 shrink-0 rounded-full",
                      n.type === "success" && "bg-success",
                      n.type === "info" && "bg-primary",
                      n.type === "error" && "bg-destructive"
                    )} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{n.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{n.desc}</p>
                      <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-border p-3">
                <button className="w-full text-center text-xs font-medium text-primary hover:underline">{t("view_all_notifications")}</button>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => { setShowProfile(!showProfile); setShowNotifications(false); }}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-secondary transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full medical-gradient text-xs font-bold text-primary-foreground">
              DR
            </div>
            <div className={cn("hidden sm:block", isRTL ? "text-right" : "text-left")}>
              <p className="text-sm font-medium text-foreground">Dr. Ahmad</p>
              <p className="text-xs text-muted-foreground">{t("orthodontist")}</p>
            </div>
            <ChevronDown className="h-3 w-3 text-muted-foreground hidden sm:block" />
          </button>

          {showProfile && (
            <div className={cn("absolute top-12 z-50 w-48 rounded-xl border border-border bg-card shadow-elevated", isRTL ? "left-0" : "right-0")}>
              <div className="p-1">
                <Link to="/app/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors">
                  <User className="h-4 w-4" /> {t("profile")}
                </Link>
                <Link to="/app/settings" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors">
                  <Settings className="h-4 w-4" /> {t("settings")}
                </Link>
                <hr className="my-1 border-border" />
                <Link to="/login" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-secondary transition-colors">
                  <LogOut className="h-4 w-4" /> {t("sign_out")}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
