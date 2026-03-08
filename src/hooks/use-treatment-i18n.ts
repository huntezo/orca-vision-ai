import { useState, useCallback, useEffect } from "react";

export type Language = "en" | "ar";

const translations: Record<string, Record<Language, string>> = {
  // Header
  "treatment_assistant": { en: "AI Treatment Planning Assistant", ar: "مساعد تخطيط العلاج بالذكاء الاصطناعي" },
  "clinical_decision_support_only": { en: "Clinical Decision Support Only", ar: "دعم القرار السريري فقط" },
  "clinical_decision_support_tool": { en: "Clinical Decision Support Tool", ar: "أداة دعم القرار السريري" },
  "clinical_disclaimer": {
    en: "This assistant provides suggestions based on clinical data and AI analysis. All treatment decisions must be reviewed, modified, and approved by a licensed orthodontist. This is not an autonomous diagnostic or treatment tool.",
    ar: "يقدم هذا المساعد اقتراحات بناءً على البيانات السريرية وتحليل الذكاء الاصطناعي. يجب مراجعة جميع قرارات العلاج وتعديلها والموافقة عليها من قبل أخصائي تقويم أسنان مرخص. هذه ليست أداة تشخيص أو علاج مستقلة."
  },

  // Controls
  "mode": { en: "Mode", ar: "الوضع" },
  "rule_based": { en: "📐 Rule-Based", ar: "📐 قائم على القواعد" },
  "ai_assisted": { en: "🤖 AI-Assisted", ar: "🤖 بمساعدة الذكاء الاصطناعي" },
  "hybrid": { en: "⚡ Hybrid (Recommended)", ar: "⚡ هجين (موصى به)" },
  "prefer_non_extraction": { en: "Prefer non-extraction", ar: "تفضيل عدم القلع" },
  "avoid_surgery": { en: "Avoid surgery", ar: "تجنب الجراحة" },
  "generate_plans": { en: "Generate Plans", ar: "إنشاء الخطط" },
  "generating": { en: "Generating…", ar: "جارٍ الإنشاء…" },

  // Tabs
  "plans": { en: "Plans", ar: "الخطط" },
  "compare": { en: "Compare", ar: "مقارنة" },
  "saved": { en: "Saved", ar: "المحفوظة" },
  "report": { en: "التقرير", ar: "التقرير" },

  // Plan Card
  "pros": { en: "Pros", ar: "المزايا" },
  "cons": { en: "Cons", ar: "العيوب" },
  "predicted_outcomes": { en: "Predicted Outcomes", ar: "النتائج المتوقعة" },
  "treatment_stages": { en: "Treatment Stages", ar: "مراحل العلاج" },
  "recommended_appliances": { en: "Recommended Appliances", ar: "الأجهزة الموصى بها" },
  "why_this_plan": { en: "Why this plan?", ar: "لماذا هذه الخطة؟" },
  "approve": { en: "Approve", ar: "موافقة" },
  "reject": { en: "Reject", ar: "رفض" },
  "edit": { en: "Edit", ar: "تعديل" },
  "save_as_template": { en: "Save as Template", ar: "حفظ كقالب" },

  // Outcomes
  "overjet": { en: "Overjet", ar: "البروز الأفقي" },
  "overbite": { en: "Overbite", ar: "التغطية العمودية" },
  "profile": { en: "Profile", ar: "الملف الجانبي" },
  "incisors": { en: "Incisors", ar: "القواطع" },
  "crowding": { en: "Crowding", ar: "الازدحام" },
  "skeletal": { en: "Skeletal", ar: "هيكلي" },

  // Explanation
  "reason": { en: "Reason", ar: "السبب" },
  "key_measurements": { en: "Key measurements", ar: "القياسات الرئيسية" },
  "based_on": { en: "Based on", ar: "بناءً على" },
  "assumptions": { en: "Assumptions", ar: "الافتراضات" },

  // Comparison
  "extraction_vs_non_extraction": { en: "Extraction vs Non-Extraction Comparison", ar: "مقارنة القلع مقابل عدم القلع" },
  "factor": { en: "Factor", ar: "العامل" },
  "extraction": { en: "Extraction", ar: "القلع" },
  "non_extraction": { en: "Non-Extraction", ar: "عدم القلع" },
  "plan_comparison": { en: "Plan Comparison", ar: "مقارنة الخطط" },
  "metric": { en: "Metric", ar: "المقياس" },
  "suitability_score": { en: "Suitability Score", ar: "درجة الملاءمة" },
  "estimated_duration_months": { en: "Estimated Duration Months", ar: "المدة المقدرة (أشهر)" },
  "complexity": { en: "Complexity", ar: "التعقيد" },

  // Comparison table keys
  "overjet_impact": { en: "Overjet Impact", ar: "تأثير البروز الأفقي" },
  "overbite_impact": { en: "Overbite Impact", ar: "تأثير التغطية العمودية" },
  "incisor_inclination": { en: "Incisor Inclination", ar: "ميلان القواطع" },
  "profile_improvement": { en: "Profile Improvement", ar: "تحسين الملف الجانبي" },
  "lip_position_effect": { en: "Lip Position Effect", ar: "تأثير موضع الشفاه" },
  "crowding_relief": { en: "Crowding Relief", ar: "تخفيف الازدحام" },
  "arch_space_effect": { en: "Arch Space", ar: "مساحة القوس" },
  "treatment_time": { en: "Treatment Time", ar: "مدة العلاج" },
  "risk_level": { en: "Risk Level", ar: "مستوى الخطر" },

  // Saved
  "no_saved_plans": { en: "No saved plans yet. Generate and save plans to see them here.", ar: "لا توجد خطط محفوظة بعد. قم بإنشاء وحفظ الخطط لرؤيتها هنا." },
  "selected": { en: "Selected", ar: "مختارة" },

  // Report
  "treatment_planning_report": { en: "Treatment Planning Report", ar: "تقرير تخطيط العلاج" },
  "generate_report_desc": { en: "Generate a comprehensive treatment planning report for this case", ar: "إنشاء تقرير شامل لتخطيط العلاج لهذه الحالة" },
  "patient_summary_preview": { en: "Patient-Friendly Summary Preview", ar: "معاينة الملخص الموجه للمريض" },
  "doctor_notes": { en: "Doctor Notes", ar: "ملاحظات الطبيب" },
  "doctor_notes_placeholder": { en: "Add any notes for the report…", ar: "أضف أي ملاحظات للتقرير…" },
  "download_full_report": { en: "Download Full Report (PDF)", ar: "تحميل التقرير الكامل (PDF)" },
  "export_patient_summary": { en: "Export Patient Summary", ar: "تصدير ملخص المريض" },
  "summary_language": { en: "Summary Language", ar: "لغة الملخص" },
  "english": { en: "English", ar: "الإنجليزية" },
  "arabic": { en: "Arabic", ar: "العربية" },

  // Complexity
  "simple": { en: "Simple", ar: "بسيط" },
  "moderate": { en: "Moderate", ar: "متوسط" },
  "complex": { en: "Complex", ar: "معقد" },
  "very_complex": { en: "Very Complex", ar: "معقد جداً" },
};

export function useTreatmentI18n() {
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem("treatment_lang") as Language) || "en";
  });

  const isRTL = language === "ar";

  useEffect(() => {
    localStorage.setItem("treatment_lang", language);
  }, [language]);

  const t = useCallback((key: string): string => {
    return translations[key]?.[language] || translations[key]?.en || key;
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => prev === "en" ? "ar" : "en");
  }, []);

  return { language, setLanguage, isRTL, t, toggleLanguage };
}
