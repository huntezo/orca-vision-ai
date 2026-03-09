import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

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

  // ─── Status labels ───
  "completed": { en: "completed", ar: "مكتمل" },
  "processing": { en: "processing", ar: "قيد المعالجة" },
  "queued": { en: "queued", ar: "في الانتظار" },
  "active": { en: "Active", ar: "نشط" },
  "review": { en: "Review", ar: "مراجعة" },
  "all": { en: "All", ar: "الكل" },
  "draft": { en: "Draft", ar: "مسودة" },
  "final": { en: "Final", ar: "نهائي" },
  "archived": { en: "Archived", ar: "مؤرشف" },
  "open": { en: "Open", ar: "مفتوح" },
  "resolved": { en: "Resolved", ar: "تم الحل" },
  "closed": { en: "Closed", ar: "مغلق" },
  "approved": { en: "Approved", ar: "موافق عليه" },
  "pending": { en: "Pending", ar: "معلق" },
  "rejected": { en: "Rejected", ar: "مرفوض" },
  "running": { en: "Running", ar: "قيد التشغيل" },
  "failed": { en: "Failed", ar: "فشل" },
  "mitigated": { en: "Mitigated", ar: "تم التخفيف" },
  "investigating": { en: "Investigating", ar: "قيد التحقيق" },

  // ─── Appointments ───
  "appointments_title": { en: "Appointments", ar: "المواعيد" },
  "new_appointment": { en: "New Appointment", ar: "موعد جديد" },
  "edit_appointment": { en: "Edit Appointment", ar: "تعديل الموعد" },
  "appointment_details": { en: "Appointment Details", ar: "تفاصيل الموعد" },
  "upcoming": { en: "Upcoming", ar: "القادمة" },
  "week": { en: "week", ar: "أسبوع" },
  "day": { en: "day", ar: "يوم" },
  "list": { en: "list", ar: "قائمة" },
  "duration": { en: "Duration", ar: "المدة" },
  "edit": { en: "Edit", ar: "تعديل" },
  "save": { en: "Save", ar: "حفظ" },
  "close": { en: "Close", ar: "إغلاق" },

  // ─── Reports ───
  "reports_title": { en: "Reports", ar: "التقارير" },
  "reports_subtitle": { en: "AI-generated clinical reports", ar: "التقارير السريرية المولدة بالذكاء الاصطناعي" },
  "generate_report": { en: "Generate Report", ar: "إنشاء تقرير" },
  "search_reports": { en: "Search reports...", ar: "البحث عن التقارير..." },
  "report_id": { en: "Report ID", ar: "رقم التقرير" },
  "model": { en: "Model", ar: "النموذج" },
  "date": { en: "Date", ar: "التاريخ" },
  "template": { en: "Template", ar: "القالب" },
  "view": { en: "View", ar: "عرض" },
  "download": { en: "Download", ar: "تحميل" },
  "print": { en: "Print", ar: "طباعة" },
  "archive": { en: "Archive", ar: "أرشفة" },
  "no_reports_found": { en: "No reports match your filters.", ar: "لا توجد تقارير مطابقة لعوامل التصفية." },
  "all_templates": { en: "All Templates", ar: "كل القوالب" },
  "simple": { en: "Simple", ar: "بسيط" },
  "full": { en: "Full", ar: "كامل" },
  "report_summary": { en: "Report Summary", ar: "ملخص التقرير" },

  // ─── Viewer ───
  "viewer_title": { en: "Radiology Viewer", ar: "عارض الأشعة" },
  "select": { en: "Select", ar: "تحديد" },
  "annotate": { en: "Annotate", ar: "تعليق" },
  "shapes": { en: "Shapes", ar: "أشكال" },
  "measure": { en: "Measure", ar: "قياس" },
  "text": { en: "Text", ar: "نص" },
  "measurements": { en: "Measurements", ar: "القياسات" },
  "annotations": { en: "Annotations", ar: "التعليقات" },
  "landmarks": { en: "Landmarks", ar: "العلامات" },
  "series": { en: "Series", ar: "السلاسل" },
  "drop_image_here": { en: "Drop image here or click to upload", ar: "أسقط الصورة هنا أو انقر للتحميل" },

  // ─── AI Analysis ───
  "ai_analysis_title": { en: "AI Analysis", ar: "تحليل الذكاء الاصطناعي" },
  "ai_analysis_subtitle": { en: "Run AI-powered cephalometric and radiographic analysis", ar: "تشغيل تحليل قياسات الرأس والتحليل الإشعاعي بالذكاء الاصطناعي" },
  "upload_image": { en: "Upload Image", ar: "تحميل صورة" },
  "analysis_config": { en: "Analysis Configuration", ar: "إعدادات التحليل" },
  "analysis_status": { en: "Analysis Status", ar: "حالة التحليل" },
  "run_ai_analysis": { en: "Run AI Analysis", ar: "تشغيل تحليل الذكاء الاصطناعي" },
  "analysis_complete": { en: "Analysis Complete", ar: "اكتمل التحليل" },
  "new_analysis": { en: "New Analysis", ar: "تحليل جديد" },
  "export_pdf": { en: "Export PDF", ar: "تصدير PDF" },
  "save_to_patient": { en: "Save to Patient", ar: "حفظ للمريض" },
  "ceph_measurements": { en: "Cephalometric Measurements", ar: "قياسات الرأس" },
  "detected_landmarks": { en: "Detected Landmarks", ar: "العلامات المكتشفة" },
  "clinical_notes": { en: "Clinical Notes", ar: "ملاحظات سريرية" },
  "doctor_notes": { en: "Doctor Notes", ar: "ملاحظات الطبيب" },
  "pipeline": { en: "Pipeline", ar: "المسار" },
  "lateral_ceph": { en: "Lateral Cephalometric", ar: "تحليل رأسي جانبي" },
  "frontal_ceph": { en: "Frontal Cephalometric", ar: "تحليل رأسي أمامي" },
  "dental_panoramic": { en: "Dental Panoramic", ar: "بانورامي أسنان" },
  "cbct_analysis": { en: "CBCT Analysis", ar: "تحليل CBCT" },
  "summary": { en: "Summary", ar: "الملخص" },
  "recommendations": { en: "Recommendations", ar: "التوصيات" },
  "reference": { en: "Reference", ar: "المرجع" },
  "confidence": { en: "Confidence", ar: "الثقة" },
  "normal": { en: "Normal", ar: "طبيعي" },

  // ─── 3D Visualization ───
  "visualization_3d_title": { en: "3D Visualization", ar: "التصور ثلاثي الأبعاد" },
  "visualization_3d_subtitle": { en: "Interactive craniofacial landmark visualization", ar: "تصور تفاعلي لعلامات الوجه القحفية" },
  "loading_3d": { en: "Loading 3D model...", ar: "جاري تحميل النموذج ثلاثي الأبعاد..." },
  "rotate_zoom_pan": { en: "Click and drag to rotate. Scroll to zoom. Right-click to pan.", ar: "انقر واسحب للتدوير. مرر للتكبير. انقر بالزر الأيمن للتحريك." },

  // ─── Research ───
  "research_lab": { en: "Research Lab", ar: "مختبر البحث" },
  "research_subtitle": { en: "Dataset management, model training, and experiment tracking", ar: "إدارة البيانات وتدريب النماذج وتتبع التجارب" },
  "datasets": { en: "Datasets", ar: "مجموعات البيانات" },
  "total_images": { en: "Total Images", ar: "إجمالي الصور" },
  "training_jobs": { en: "Training Jobs", ar: "مهام التدريب" },
  "best_accuracy": { en: "Best Accuracy", ar: "أفضل دقة" },
  "upload_dataset": { en: "Upload Dataset", ar: "رفع مجموعة بيانات" },
  "new_training_job": { en: "New Training Job", ar: "مهمة تدريب جديدة" },
  "labeled": { en: "Labeled", ar: "مسمى" },
  "version": { en: "Version", ar: "الإصدار" },
  "job_id": { en: "Job ID", ar: "رقم المهمة" },
  "epochs": { en: "Epochs", ar: "الحقب" },
  "accuracy": { en: "Accuracy", ar: "الدقة" },
  "loss": { en: "Loss", ar: "الخسارة" },
  "gpu": { en: "GPU", ar: "GPU" },
  "dataset_name": { en: "Dataset Name", ar: "اسم مجموعة البيانات" },
  "label_coverage": { en: "Label Coverage", ar: "تغطية التسمية" },
  "total_datasets": { en: "Total Datasets", ar: "إجمالي مجموعات البيانات" },
  "labeled_images": { en: "Labeled Images", ar: "الصور المسماة" },
  "search_datasets": { en: "Search datasets...", ar: "البحث في مجموعات البيانات..." },
  "size": { en: "Size", ar: "الحجم" },
  "description": { en: "Description", ar: "الوصف" },
  "created": { en: "Created", ar: "أنشئ في" },
  "label_progress": { en: "Label Progress", ar: "تقدم التسمية" },
  "no_datasets_found": { en: "No datasets found matching your search.", ar: "لم يتم العثور على بيانات مطابقة." },

  // ─── Research Training ───
  "training_title": { en: "Training Jobs", ar: "مهام التدريب" },
  "training_subtitle": { en: "Model training pipeline management", ar: "إدارة خط أنابيب تدريب النماذج" },
  "training_curve": { en: "Training Curve", ar: "منحنى التدريب" },
  "clear_filter": { en: "Clear filter", ar: "مسح التصفية" },
  "no_training_jobs": { en: "No training jobs found.", ar: "لم يتم العثور على مهام تدريب." },
  "optimizer": { en: "Optimizer", ar: "المُحسّن" },
  "learning_rate": { en: "Learning Rate", ar: "معدل التعلم" },
  "batch_size": { en: "Batch Size", ar: "حجم الدفعة" },
  "stop": { en: "Stop", ar: "إيقاف" },
  "retry": { en: "Retry", ar: "إعادة المحاولة" },
  "export_logs": { en: "Export Logs", ar: "تصدير السجلات" },

  // ─── Research Models ───
  "models_title": { en: "Models", ar: "النماذج" },
  "models_subtitle": { en: "AI model registry and deployment management", ar: "سجل نماذج الذكاء الاصطناعي وإدارة النشر" },
  "register_model": { en: "Register Model", ar: "تسجيل نموذج" },
  "total_models": { en: "Total Models", ar: "إجمالي النماذج" },
  "in_production": { en: "In Production", ar: "في الإنتاج" },
  "experimental": { en: "Experimental", ar: "تجريبي" },
  "search_models": { en: "Search models...", ar: "البحث في النماذج..." },
  "deployed_to": { en: "Deployed To", ar: "منشور في" },
  "not_deployed": { en: "Not deployed", ar: "غير منشور" },
  "last_updated": { en: "Last Updated", ar: "آخر تحديث" },
  "framework": { en: "Framework", ar: "إطار العمل" },
  "input_shape": { en: "Input Shape", ar: "شكل الإدخال" },
  "trained_on": { en: "Trained On", ar: "مدرب على" },
  "production": { en: "Production", ar: "إنتاج" },
  "staging": { en: "Staging", ar: "تجهيز" },

  // ─── Research Experiments ───
  "experiments_title": { en: "Experiments", ar: "التجارب" },
  "experiments_subtitle": { en: "Track and compare model experiments", ar: "تتبع ومقارنة تجارب النماذج" },
  "new_experiment": { en: "New Experiment", ar: "تجربة جديدة" },
  "search_experiments": { en: "Search experiments...", ar: "البحث في التجارب..." },
  "hypothesis": { en: "Hypothesis", ar: "الفرضية" },
  "compare": { en: "Compare", ar: "مقارنة" },
  "no_experiments_found": { en: "No experiments found.", ar: "لم يتم العثور على تجارب." },
  "landmark_accuracy_comparison": { en: "Landmark Accuracy Comparison", ar: "مقارنة دقة العلامات" },

  // ─── Validation Datasets ───
  "validation_datasets_title": { en: "Validation Datasets", ar: "مجموعات بيانات التحقق" },
  "validation_datasets_subtitle": { en: "Manage clinical validation datasets, gold standards, and benchmark data", ar: "إدارة مجموعات بيانات التحقق السريري والمعايير الذهبية وبيانات المقارنة" },
  "new_dataset": { en: "New Dataset", ar: "مجموعة بيانات جديدة" },
  "total": { en: "Total", ar: "الإجمالي" },
  "in_review": { en: "In Review", ar: "قيد المراجعة" },
  "search_validation": { en: "Search datasets...", ar: "البحث في مجموعات البيانات..." },
  "frozen": { en: "Frozen", ar: "مجمد" },
  "freeze": { en: "Freeze", ar: "تجميد" },
  "unfreeze": { en: "Unfreeze", ar: "إلغاء التجميد" },
  "restore": { en: "Restore", ar: "استعادة" },
  "cases": { en: "Cases", ar: "حالات" },
  "reviewers": { en: "Reviewers", ar: "المراجعون" },
  "modality": { en: "Modality", ar: "الطريقة" },
  "annotation_type": { en: "Annotation Type", ar: "نوع التعليق" },
  "no_datasets": { en: "No datasets found.", ar: "لم يتم العثور على مجموعات بيانات." },
  "delete_dataset": { en: "Delete Dataset", ar: "حذف مجموعة البيانات" },

  // ─── Validation Evaluations ───
  "evaluations_title": { en: "AI Accuracy Evaluations", ar: "تقييمات دقة الذكاء الاصطناعي" },
  "evaluations_subtitle": { en: "Model performance benchmarks, comparisons, and metric analysis", ar: "مقاييس أداء النماذج والمقارنات وتحليل المقاييس" },
  "new_evaluation": { en: "New Evaluation", ar: "تقييم جديد" },
  "evaluation_runs": { en: "Evaluation Runs", ar: "عمليات التقييم" },
  "no_evaluations": { en: "No evaluations yet. Create one to get started.", ar: "لا توجد تقييمات بعد. أنشئ واحدة للبدء." },
  "select_evaluation": { en: "Select an evaluation run to view details", ar: "حدد عملية تقييم لعرض التفاصيل" },
  "export": { en: "Export", ar: "تصدير" },
  "start_evaluation": { en: "Start Evaluation", ar: "بدء التقييم" },
  "evaluation_name": { en: "Evaluation Name", ar: "اسم التقييم" },
  "model_version": { en: "Model Version", ar: "إصدار النموذج" },
  "provider": { en: "Provider", ar: "المزود" },
  "landmark_error_dist": { en: "Landmark Error Distribution (mm)", ar: "توزيع خطأ العلامات (مم)" },
  "diagnosis_confusion_matrix": { en: "Diagnosis Confusion Matrix", ar: "مصفوفة ارتباك التشخيص" },

  // ─── Validation Failures ───
  "failures_title": { en: "Failure Case Review", ar: "مراجعة حالات الفشل" },
  "failures_subtitle": { en: "Triage AI failures, assign root causes, and route to retraining", ar: "فرز حالات فشل الذكاء الاصطناعي وتحديد الأسباب الجذرية والتوجيه لإعادة التدريب" },
  "critical": { en: "Critical", ar: "حرج" },
  "search_cases": { en: "Search cases...", ar: "البحث في الحالات..." },
  "no_cases_found": { en: "No cases found.", ar: "لم يتم العثور على حالات." },
  "select_failure": { en: "Select a failure case", ar: "حدد حالة فشل" },
  "expected_gold": { en: "Expected (Gold Standard)", ar: "المتوقع (المعيار الذهبي)" },
  "actual_ai": { en: "Actual (AI Output)", ar: "الفعلي (مخرج الذكاء الاصطناعي)" },
  "root_cause": { en: "Root Cause", ar: "السبب الجذري" },
  "reviewer_notes": { en: "Reviewer Notes", ar: "ملاحظات المراجع" },
  "action_taken": { en: "Action Taken", ar: "الإجراء المتخذ" },
  "assign_reviewer": { en: "Assign Reviewer", ar: "تعيين مراجع" },
  "mark_resolved": { en: "Mark Resolved", ar: "تحديد كمحلول" },
  "send_to_retrain": { en: "Send to Retrain", ar: "إرسال لإعادة التدريب" },
  "retrain": { en: "Retrain", ar: "إعادة التدريب" },

  // ─── Regulatory Evidence ───
  "evidence_title": { en: "Regulatory Evidence", ar: "الأدلة التنظيمية" },
  "evidence_subtitle": { en: "FDA / CE evidence repository — validation reports, test data, and compliance documents", ar: "مستودع أدلة FDA / CE — تقارير التحقق وبيانات الاختبار ووثائق الامتثال" },
  "add_evidence": { en: "Add Evidence", ar: "إضافة دليل" },
  "no_evidence": { en: "No evidence items found.", ar: "لم يتم العثور على عناصر أدلة." },
  "search_evidence": { en: "Search evidence...", ar: "البحث في الأدلة..." },
  "title": { en: "Title", ar: "العنوان" },
  "category": { en: "Category", ar: "الفئة" },
  "owner": { en: "Owner", ar: "المالك" },
  "files": { en: "Files", ar: "ملفات" },
  "clinical_validation": { en: "Clinical Validation", ar: "التحقق السريري" },
  "training_evidence": { en: "Training Evidence", ar: "أدلة التدريب" },
  "benchmark_report": { en: "Benchmark Report", ar: "تقرير المقارنة" },
  "security_compliance": { en: "Security & Compliance", ar: "الأمان والامتثال" },
  "risk_management_cat": { en: "Risk Management", ar: "إدارة المخاطر" },
  "release_notes": { en: "Release Notes", ar: "ملاحظات الإصدار" },
  "post_market_monitoring": { en: "Post-Market Monitoring", ar: "مراقبة ما بعد التسويق" },
  "pending_review": { en: "Pending Review", ar: "بانتظار المراجعة" },

  // ─── Regulatory Claims ───
  "claims_title": { en: "Claims Management", ar: "إدارة المطالبات" },
  "claims_subtitle": { en: "Product claims, intended-use statements, and evidence linkage", ar: "مطالبات المنتج وبيانات الاستخدام المقصود وربط الأدلة" },
  "new_claim": { en: "New Claim", ar: "مطالبة جديدة" },
  "unsupported": { en: "unsupported", ar: "غير مدعوم" },
  "evidence_gap": { en: "Evidence Gap Detected", ar: "تم اكتشاف فجوة في الأدلة" },
  "no_evidence_linked": { en: "No Evidence", ar: "بدون أدلة" },
  "no_claims": { en: "No claims found.", ar: "لم يتم العثور على مطالبات." },
  "claim_statement": { en: "Claim Statement", ar: "بيان المطالبة" },
  "intended_use": { en: "Intended Use", ar: "الاستخدام المقصود" },
  "module": { en: "Module", ar: "الوحدة" },
  "region": { en: "Region", ar: "المنطقة" },
  "linked_evidence": { en: "Linked Evidence", ar: "الأدلة المرتبطة" },
  "create": { en: "Create", ar: "إنشاء" },

  // ─── Regulatory Risk ───
  "risk_title": { en: "Risk Management", ar: "إدارة المخاطر" },
  "risk_subtitle": { en: "ISO 14971-aligned hazard analysis, risk matrix, and mitigation tracking", ar: "تحليل المخاطر المتوافق مع ISO 14971 ومصفوفة المخاطر وتتبع التخفيف" },
  "add_risk": { en: "Add Risk", ar: "إضافة خطر" },
  "risk_matrix": { en: "Risk Matrix (Severity × Probability)", ar: "مصفوفة المخاطر (الشدة × الاحتمال)" },
  "risk_register": { en: "Risk Register", ar: "سجل المخاطر" },
  "no_risks": { en: "No risk items yet.", ar: "لا توجد عناصر مخاطر بعد." },
  "hazard": { en: "Hazard", ar: "الخطر" },
  "severity": { en: "Severity", ar: "الشدة" },
  "probability": { en: "Probability", ar: "الاحتمال" },
  "mitigation": { en: "Mitigation", ar: "التخفيف" },
  "residual_risk": { en: "Residual Risk", ar: "المخاطر المتبقية" },
  "risk_score": { en: "Risk Score", ar: "درجة الخطر" },
  "feature": { en: "Feature", ar: "الميزة" },
  "linked_feature": { en: "Linked Feature", ar: "الميزة المرتبطة" },
  "mark_mitigated": { en: "Mark Mitigated", ar: "تحديد كمخفف" },

  // ─── Change Control ───
  "change_control_title": { en: "Change Control", ar: "التحكم بالتغيير" },
  "change_control_subtitle": { en: "Regulated AI release governance — version tracking, approval workflow, and rollback", ar: "حوكمة إصدار الذكاء الاصطناعي المنظم — تتبع الإصدارات وسير عمل الموافقة والتراجع" },
  "new_release_record": { en: "New Release Record", ar: "سجل إصدار جديد" },
  "no_records": { en: "No change control records yet.", ar: "لا توجد سجلات تحكم بالتغيير بعد." },
  "software_version": { en: "Software Version", ar: "إصدار البرنامج" },
  "release": { en: "Release", ar: "إصدار" },
  "rollback": { en: "Rollback", ar: "تراجع" },
  "rollback_available": { en: "Rollback available", ar: "التراجع متاح" },
  "approve": { en: "Approve", ar: "موافقة" },
  "risk_impact": { en: "Risk Impact", ar: "تأثير المخاطر" },
  "approved_by": { en: "Approved By", ar: "موافق عليه بواسطة" },
  "validation_accuracy": { en: "Validation Accuracy", ar: "دقة التحقق" },
  "pending_approval": { en: "Pending Approval", ar: "بانتظار الموافقة" },
  "released": { en: "Released", ar: "تم الإصدار" },
  "rolled_back": { en: "Rolled Back", ar: "تم التراجع" },

  // ─── Post-Market ───
  "post_market_title": { en: "Post-Market Monitoring", ar: "مراقبة ما بعد التسويق" },
  "post_market_subtitle": { en: "Real-world performance tracking, complaint management, and drift detection", ar: "تتبع الأداء الفعلي وإدارة الشكاوى واكتشاف الانحراف" },
  "report_event": { en: "Report Event", ar: "الإبلاغ عن حدث" },
  "active_events": { en: "Active Events", ar: "أحداث نشطة" },
  "current_mpe": { en: "Current MPE (drift)", ar: "MPE الحالي (انحراف)" },
  "total_complaints": { en: "Total Complaints", ar: "إجمالي الشكاوى" },
  "failure_rate": { en: "Failure rate (30d)", ar: "معدل الفشل (30 يوم)" },
  "provider_uptime": { en: "Provider uptime (30d)", ar: "وقت تشغيل المزود (30 يوم)" },
  "performance_drift": { en: "Performance Drift", ar: "انحراف الأداء" },
  "model_performance_drift": { en: "Model Performance Drift", ar: "انحراف أداء النموذج" },
  "post_market_events": { en: "Post-Market Events", ar: "أحداث ما بعد التسويق" },
  "no_events": { en: "No events found.", ar: "لم يتم العثور على أحداث." },
  "event_type": { en: "Event Type", ar: "نوع الحدث" },
  "source": { en: "Source", ar: "المصدر" },
  "resolution": { en: "Resolution", ar: "الحل" },
  "investigate": { en: "Investigate", ar: "تحقيق" },
  "resolve": { en: "Resolve", ar: "حل" },
  "submit": { en: "Submit", ar: "إرسال" },
  "doctor_correction": { en: "Doctor Correction", ar: "تصحيح الطبيب" },
  "complaint": { en: "Complaint", ar: "شكوى" },
  "provider_instability": { en: "Provider Instability", ar: "عدم استقرار المزود" },
  "version_issue": { en: "Version Issue", ar: "مشكلة إصدار" },

  // ─── Advanced Reports ───
  "adv_reports_subtitle": { en: "clinical reports", ar: "تقارير سريرية" },
  "cephalometric_report": { en: "Cephalometric Report", ar: "تقرير قياسات الرأس" },
  "facial_analysis_report": { en: "Facial Analysis Report", ar: "تقرير تحليل الوجه" },
  "occlusogram_report": { en: "Occlusogram Report", ar: "تقرير الإطباق" },
  "treatment_summary_report": { en: "Treatment Summary", ar: "ملخص العلاج" },
  "case_presentation_report": { en: "Case Presentation", ar: "عرض الحالة" },
  "all_types": { en: "All", ar: "الكل" },
  "report_restored": { en: "Report restored", ar: "تم استعادة التقرير" },
  "report_archived": { en: "Report archived", ar: "تم أرشفة التقرير" },
  "report_deleted": { en: "Report deleted", ar: "تم حذف التقرير" },
  "report_downloaded": { en: "Report downloaded", ar: "تم تحميل التقرير" },
  "report_generated": { en: "Report generated", ar: "تم إنشاء التقرير" },
  "measurements_table": { en: "Measurements table", ar: "جدول القياسات" },
  "skeletal_dental_analysis": { en: "Skeletal/dental/soft tissue analysis", ar: "تحليل هيكلي/سني/أنسجة رخوة" },
  "diagnosis_summary": { en: "Diagnosis summary", ar: "ملخص التشخيص" },
  "ai_model_version": { en: "AI model version", ar: "إصدار نموذج الذكاء الاصطناعي" },
  "disclaimer": { en: "Disclaimer", ar: "إخلاء المسؤولية" },
  "patient_demographics": { en: "Patient demographics", ar: "بيانات المريض الديموغرافية" },
  "clinical_photos": { en: "Clinical photos", ar: "صور سريرية" },
  "radiographic_findings": { en: "Radiographic findings", ar: "النتائج الإشعاعية" },
  "treatment_plan": { en: "Treatment plan", ar: "خطة العلاج" },
  "prognosis": { en: "Prognosis", ar: "التشخيص المستقبلي" },
  "problem_list": { en: "Problem list", ar: "قائمة المشاكل" },
  "treatment_objectives": { en: "Treatment objectives", ar: "أهداف العلاج" },
  "mechanics_plan": { en: "Mechanics plan", ar: "خطة الميكانيكا" },
  "expected_outcomes": { en: "Expected outcomes", ar: "النتائج المتوقعة" },
  "timeline": { en: "Timeline", ar: "الجدول الزمني" },
  "notes": { en: "Notes", ar: "ملاحظات" },
  "patient_name_required": { en: "Patient name is required", ar: "اسم المريض مطلوب" },
  "report_type": { en: "Report Type", ar: "نوع التقرير" },

  // ─── Analysis ───
  "ready": { en: "Ready", ar: "جاهز" },
  "uploading_image": { en: "Uploading image...", ar: "جاري رفع الصورة..." },
  "queued_for_analysis": { en: "Queued for analysis...", ar: "في انتظار التحليل..." },
  "ai_analyzing": { en: "AI analyzing image...", ar: "الذكاء الاصطناعي يحلل الصورة..." },
  "analysis_failed": { en: "Analysis failed", ar: "فشل التحليل" },
  "image_upload_step": { en: "Image Upload", ar: "رفع الصورة" },
  "pre_processing": { en: "Pre-processing", ar: "المعالجة المسبقة" },
  "ai_inference": { en: "AI Inference", ar: "استدلال الذكاء الاصطناعي" },
  "post_processing": { en: "Post-processing", ar: "المعالجة اللاحقة" },
  "report_generation": { en: "Report Generation", ar: "إنشاء التقرير" },
  "report_exported": { en: "Report exported", ar: "تم تصدير التقرير" },
  "saved_to_patient": { en: "Saved to patient record", ar: "تم الحفظ في سجل المريض" },
  "notes_saved": { en: "Notes saved", ar: "تم حفظ الملاحظات" },
  "notes_empty": { en: "Notes are empty", ar: "الملاحظات فارغة" },
  "no_image_uploaded": { en: "No image uploaded", ar: "لم يتم رفع صورة" },
  "upload_first": { en: "Please upload an image first.", ar: "يرجى رفع صورة أولاً." },
  "save_notes": { en: "Save Notes", ar: "حفظ الملاحظات" },
  "ai_summary": { en: "AI Summary", ar: "ملخص الذكاء الاصطناعي" },
  "add_clinical_context": { en: "Add clinical context for the AI analysis...", ar: "أضف السياق السريري لتحليل الذكاء الاصطناعي..." },
  "add_interpretation": { en: "Add your clinical interpretation and notes...", ar: "أضف تفسيرك السريري وملاحظاتك..." },

  // ─── Viewer (key labels) ───
  "pan": { en: "Pan", ar: "تحريك" },
  "point_marker": { en: "Point Marker", ar: "علامة نقطة" },
  "line": { en: "Line", ar: "خط" },
  "arrow": { en: "Arrow", ar: "سهم" },
  "freehand": { en: "Freehand", ar: "رسم حر" },
  "circle_ellipse": { en: "Circle / Ellipse", ar: "دائرة / قطع ناقص" },
  "rectangle": { en: "Rectangle", ar: "مستطيل" },
  "distance": { en: "Distance", ar: "مسافة" },
  "angle": { en: "Angle", ar: "زاوية" },
  "text_label": { en: "Text Label", ar: "تسمية نصية" },
  "ai_detection": { en: "AI Detection", ar: "كشف الذكاء الاصطناعي" },
  "info": { en: "Info", ar: "معلومات" },

  // ─── Common ───
  "search": { en: "Search", ar: "بحث" },
  "add": { en: "Add", ar: "إضافة" },
  "remove": { en: "Remove", ar: "إزالة" },
  "id": { en: "ID", ar: "الرقم" },
  "no_description": { en: "No description", ar: "بدون وصف" },
  "loading": { en: "Loading...", ar: "جاري التحميل..." },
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
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem("app_lang") as Language) || "en";
  });
  const [userId, setUserId] = useState<string | null>(null);
  const isInitialLoad = useRef(true);

  const isRTL = language === "ar";

  // Listen for auth state and load language from profile
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);

      // Reset on logout so next login reloads from profile
      if (!uid) {
        isInitialLoad.current = true;
        return;
      }

      if (isInitialLoad.current) {
        const { data } = await supabase
          .from("profiles")
          .select("language")
          .eq("user_id", uid)
          .single();
        
        if (data?.language && (data.language === "en" || data.language === "ar")) {
          setLanguageState(data.language as Language);
        }
        isInitialLoad.current = false;
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Sync language to localStorage and document
  useEffect(() => {
    localStorage.setItem("app_lang", language);
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language, isRTL]);

  // Persist language to database when it changes (after initial load)
  const setLanguage = useCallback(async (lang: Language) => {
    setLanguageState(lang);
    
    if (userId) {
      await supabase
        .from("profiles")
        .update({ language: lang })
        .eq("user_id", userId);
    }
  }, [userId]);

  const t = useCallback((key: string): string => {
    return translations[key]?.[language] || translations[key]?.en || key;
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "en" ? "ar" : "en");
  }, [language, setLanguage]);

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
