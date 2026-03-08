import { Outlet } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { Topbar } from "./Topbar";
import { useAuth } from "@/contexts/AuthContext";
import { useSeedData } from "@/hooks/use-seed-data";
import { useLanguage } from "@/contexts/LanguageContext";

export function DashboardLayout() {
  const { user } = useAuth();
  const { isRTL } = useLanguage();
  useSeedData(user?.id);
  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="flex h-screen w-full overflow-hidden bg-background">
      <AppSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
