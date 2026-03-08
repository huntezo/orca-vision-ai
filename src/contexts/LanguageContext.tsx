import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

export type Language = "en" | "ar";

const translations: Record<string, Record<Language, string>> = {
  // ─── Layout ───
  "search_placeholder": { en: "Search patients, cases, reports...", ar: "البحث عن المرضى، الحالات، التقارير..." },
  "notifications": { en: "Notifications", ar: "الإشعارات" },
  "view_all_notifications": { en: "View all notifications", ar: "عرض جميع الإشعارات" },
  "profile": { en: "Profile", ar: "الملف الشخصي" },
  "settings": { en: "Settings", ar: "الإعدادات" },
  "sign_out": { en: "Sign out", ar: "تسجيل الخروج" },
  "orthodontist": { en: "Orthodontist", ar: "أخصائي تقويم أسنان" },

  // ─── Sidebar Sections ───
  "clinical": { en: "Clinical", ar: "السريري" },
  "research": { en: "Research", ar: "البحث" },
  "validation": { en: "Validation", ar: "التحقق" },
  "regulatory": { en: "Regulatory", ar: "التنظيمي" },
  "administration": { en: "Administration", ar: "الإدارة" },
  "platform": { en: "Platform", ar: "المنصة" },

  // ─── Sidebar Navigation ───
  "nav_dashboard": { en: "Dashboard", ar: "لوحة التحكم" },
  "nav_patients": { en: "Patients", ar: "المرضى" },
  "nav_appointments": { en: "Appointments", ar: "المواعيد" },
  "nav_radiology_viewer": { en: "Radiology Viewer", ar: "عارض الأشعة" },
  "nav_ai_analysis": { en: "AI Analysis", ar: "تحليل الذكاء الاصطناعي" },
  "nav_reports": { en: "Reports", ar: "التقارير" },
  "nav_3d_visualization": { en: "3D Visualization", ar: "التصور ثلاثي الأبعاد" },
  "nav_3d_simulation": { en: "3D Simulation", ar: "المحاكاة ثلاثية الأبعاد" },
  "nav_treatment_assistant": { en: "Treatment Assistant", ar: "مساعد العلاج" },
  "nav_case_workspace": { en: "Case Workspace", ar: "مساحة العمل" },
  "nav_datasets": { en: "Datasets", ar: "مجموعات البيانات" },
  "nav_training": { en: "Training", ar: "التدريب" },
  "nav_models": { en: "Models", ar: "النماذج" },
  "nav_experiments": { en: "Experiments", ar: "التجارب" },
  "nav_evaluations": { en: "Evaluations", ar: "التقييمات" },
  "nav_failures": { en: "Failures", ar: "حالات الفشل" },
  "nav_evidence": { en: "Evidence", ar: "الأدلة" },
  "nav_claims": { en: "Claims", ar: "المطالبات" },
  "nav_risk_management": { en: "Risk Management", ar: "إدارة المخاطر" },
  "nav_change_control": { en: "Change Control", ar: "التحكم بالتغيير" },
  "nav_post_market": { en: "Post-Market", ar: "ما بعد التسويق" },
  "nav_overview": { en: "Overview", ar: "نظرة عامة" },
  "nav_users": { en: "Users", ar: "المستخدمون" },
  "nav_clinic_settings": { en: "Clinic Settings", ar: "إعدادات العيادة" },
  "nav_ai_providers": { en: "AI Providers", ar: "مزودو الذكاء الاصطناعي" },
  "nav_ai_mapping": { en: "AI Mapping", ar: "تعيين الذكاء الاصطناعي" },
  "nav_analytics": { en: "Analytics", ar: "التحليلات" },
  "nav_edge_nodes": { en: "Edge Nodes", ar: "العُقد الطرفية" },
  "nav_simulation": { en: "Simulation", ar: "المحاكاة" },
  "nav_treatment_ai": { en: "Treatment AI", ar: "علاج الذكاء الاصطناعي" },
  "nav_system": { en: "System", ar: "النظام" },
  "nav_super_admin": { en: "Super Admin", ar: "المشرف العام" },
  "upgrade_to_unlock": { en: "Upgrade to unlock", ar: "قم بالترقية لإلغاء القفل" },

  // ─── Dashboard ───
  "welcome_back": { en: "Welcome back, Dr. Ahmad. Here's your clinical overview.", ar: "مرحباً بعودتك، د. أحمد. إليك النظرة السريرية العامة." },
  "total_patients": { en: "Total Patients", ar: "إجمالي المرضى" },
  "ai_analyses": { en: "AI Analyses", ar: "تحليلات الذكاء الاصطناعي" },
  "reports_generated": { en: "Reports Generated", ar: "التقارير المُنشأة" },
  "appointments_today": { en: "Appointments Today", ar: "مواعيد اليوم" },
  "monthly_analyses": { en: "Monthly Analyses", ar: "التحليلات الشهرية" },
  "ai_accuracy_trend": { en: "AI Accuracy Trend", ar: "اتجاه دقة الذكاء الاصطناعي" },
  "recent_cases": { en: "Recent Cases", ar: "الحالات الأخيرة" },
  "view_all": { en: "View all", ar: "عرض الكل" },
  "case_id": { en: "Case ID", ar: "رقم الحالة" },
  "patient": { en: "Patient", ar: "المريض" },
  "type": { en: "Type", ar: "النوع" },
  "status": { en: "Status", ar: "الحالة" },
  "time": { en: "Time", ar: "الوقت" },
  "this_month": { en: "this month", ar: "هذا الشهر" },
  "remaining": { en: "remaining", ar: "متبقي" },

  // ─── Patients ───
  "patients_title": { en: "Patients", ar: "المرضى" },
  "total_patients_count": { en: "total patients", ar: "إجمالي المرضى" },
  "new_patient": { en: "New Patient", ar: "مريض جديد" },
  "search_patients": { en: "Search patients...", ar: "البحث عن المرضى..." },
  "filter": { en: "Filter", ar: "تصفية" },
  "patient_id": { en: "Patient ID", ar: "رقم المريض" },
  "name": { en: "Name", ar: "الاسم" },
  "age": { en: "Age", ar: "العمر" },
  "gender": { en: "Gender", ar: "الجنس" },
  "doctor": { en: "Doctor", ar: "الطبيب" },
  "diagnosis": { en: "Diagnosis", ar: "التشخيص" },
  "images": { en: "Images", ar: "الصور" },
  "actions": { en: "Actions", ar: "الإجراءات" },
  "no_patients_found": { en: "No patients found matching your search.", ar: "لم يتم العثور على مرضى مطابقين لبحثك." },
  "full_name": { en: "Full Name", ar: "الاسم الكامل" },
  "patient_name": { en: "Patient name", ar: "اسم المريض" },
  "edit_patient": { en: "Edit Patient", ar: "تعديل المريض" },
  "add_patient": { en: "Add Patient", ar: "إضافة مريض" },
  "save_changes": { en: "Save Changes", ar: "حفظ التغييرات" },
  "cancel": { en: "Cancel", ar: "إلغاء" },
  "delete_patient": { en: "Delete Patient", ar: "حذف المريض" },
  "delete_confirm": { en: "Are you sure you want to delete", ar: "هل أنت متأكد أنك تريد حذف" },
  "cannot_undone": { en: "This action cannot be undone.", ar: "لا يمكن التراجع عن هذا الإجراء." },
  "delete": { en: "Delete", ar: "حذف" },

  // ─── Admin ───
  "admin_console": { en: "Admin Console", ar: "وحدة تحكم المسؤول" },
  "admin_subtitle": { en: "Platform administration and monitoring", ar: "إدارة المنصة والمراقبة" },
  "active_users": { en: "Active Users", ar: "المستخدمون النشطون" },
  "total_analyses": { en: "Total Analyses", ar: "إجمالي التحليلات" },
  "active_providers": { en: "Active Providers", ar: "مزودو الخدمة النشطون" },
  "system_uptime": { en: "System Uptime", ar: "وقت تشغيل النظام" },
  "weekly_analysis_volume": { en: "Weekly Analysis Volume", ar: "حجم التحليل الأسبوعي" },
  "provider_distribution": { en: "Provider Distribution", ar: "توزيع مزودي الخدمة" },
  "system_alerts": { en: "System Alerts", ar: "تنبيهات النظام" },
  "dismiss_all": { en: "Dismiss All", ar: "تجاهل الكل" },
  "no_active_alerts": { en: "No active alerts", ar: "لا توجد تنبيهات نشطة" },
  "quick_actions": { en: "Quick Actions", ar: "الإجراءات السريعة" },
  "user_management": { en: "User Management", ar: "إدارة المستخدمين" },
  "manage_users_desc": { en: "Manage users, roles, and permissions", ar: "إدارة المستخدمين والأدوار والصلاحيات" },
  "configure_ai_desc": { en: "Configure AI endpoints and routing", ar: "تكوين نقاط نهاية الذكاء الاصطناعي والتوجيه" },
  "view_analytics_desc": { en: "View platform usage analytics", ar: "عرض تحليلات استخدام المنصة" },
  "system_settings_desc": { en: "Configure system and deployment", ar: "تكوين النظام والنشر" },
  "system_settings": { en: "System Settings", ar: "إعدادات النظام" },

  // Status labels
  "completed": { en: "completed", ar: "مكتمل" },
  "processing": { en: "processing", ar: "قيد المعالجة" },
  "queued": { en: "queued", ar: "في الانتظار" },
  "active": { en: "Active", ar: "نشط" },
  "review": { en: "Review", ar: "مراجعة" },
  "all": { en: "All", ar: "الكل" },
};

interface LanguageContextType {
  language: Language;
  isRTL: boolean;
  t: (key: string) => string;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem("app_lang") as Language) || "en";
  });

  const isRTL = language === "ar";

  useEffect(() => {
    localStorage.setItem("app_lang", language);
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language, isRTL]);

  const t = useCallback((key: string): string => {
    return translations[key]?.[language] || translations[key]?.en || key;
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => prev === "en" ? "ar" : "en");
  }, []);

  return (
    <LanguageContext.Provider value={{ language, isRTL, t, toggleLanguage, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
