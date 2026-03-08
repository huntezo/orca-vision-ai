import { useState, useMemo } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { SAMPLE_CASES } from "@/lib/case-data";
import { generateSampleMeasurements, buildMeasurementResults, generateDiagnosis, generateTreatmentSuggestions } from "@/lib/ceph-engine";
import { generateRuleBasedPlans, STRATEGY_CATEGORIES, generatePatientSummary, type GeneratedPlan, type TreatmentWarning, type ExtractionComparison } from "@/lib/treatment-engine";
import { useTreatmentPlans, useGenerateTreatmentPlans, useApproveTreatmentPlan, useSaveTemplate, useTrackTreatmentEvent } from "@/hooks/use-treatment-plans";
import { useTreatmentI18n } from "@/hooks/use-treatment-i18n";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Brain, Sparkles, AlertTriangle, CheckCircle, XCircle, Clock,
  ChevronRight, ChevronDown, ChevronLeft, FileText, Download, Shield,
  Lightbulb, ArrowLeftRight, List, Wrench, BookOpen,
  Edit2, ThumbsUp, ThumbsDown, Bookmark,
  Info, Zap, Target, Timer, RotateCcw, Languages
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// ─── Reusable Components ───

function SuitabilityScore({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const color = pct >= 80 ? "text-success" : pct >= 60 ? "text-warning" : "text-destructive";
  return (
    <div className="flex items-center gap-2">
      <div className={cn("text-lg font-bold", color)}>{pct}%</div>
      <Progress value={pct} className="h-2 w-24" />
    </div>
  );
}

function ComplexityBadge({ complexity, t }: { complexity: string; t: (k: string) => string }) {
  const styles: Record<string, string> = {
    simple: "bg-success/10 text-success border-success/20",
    moderate: "bg-warning/10 text-warning border-warning/20",
    complex: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    very_complex: "bg-destructive/10 text-destructive border-destructive/20",
  };
  return <Badge variant="outline" className={cn("text-xs capitalize", styles[complexity])}>{t(complexity)}</Badge>;
}

function RiskFlagBadge({ flag }: { flag: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-destructive bg-destructive/5 px-2 py-1 rounded">
      <AlertTriangle className="h-3 w-3 shrink-0" />
      <span>{flag}</span>
    </div>
  );
}

function WarningCard({ warning }: { warning: TreatmentWarning }) {
  const icon = warning.severity === "critical" ? <AlertTriangle className="h-4 w-4 text-destructive" /> :
    warning.severity === "warning" ? <AlertTriangle className="h-4 w-4 text-warning" /> :
      <Info className="h-4 w-4 text-primary" />;
  const bg = warning.severity === "critical" ? "border-destructive/30 bg-destructive/5" :
    warning.severity === "warning" ? "border-warning/30 bg-warning/5" : "border-primary/30 bg-primary/5";
  return (
    <div className={cn("flex items-start gap-3 rounded-lg border p-3", bg)}>
      {icon}
      <div>
        <p className="text-sm font-medium text-foreground capitalize">{warning.type.replace(/_/g, " ")}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{warning.message}</p>
      </div>
    </div>
  );
}

// ─── Plan Card ───

function TreatmentPlanCard({ plan, onApprove, onReject, onEdit, onSaveTemplate, expanded, onToggle, t, isRTL }: {
  plan: GeneratedPlan;
  onApprove?: () => void;
  onReject?: () => void;
  onEdit?: () => void;
  onSaveTemplate?: () => void;
  expanded: boolean;
  onToggle: () => void;
  t: (k: string) => string;
  isRTL: boolean;
}) {
  const cat = STRATEGY_CATEGORIES[plan.strategy_category] || { label: plan.strategy_category, icon: "📋" };
  const Chevron = isRTL ? ChevronLeft : ChevronRight;

  return (
    <Card className={cn("transition-all", expanded && "ring-1 ring-primary/30")}>
      <CardHeader className="pb-3 cursor-pointer" onClick={onToggle}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{cat.icon}</span>
            <div>
              <CardTitle className="text-base">{plan.name}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-xs">{cat.label}</Badge>
                <ComplexityBadge complexity={plan.complexity} t={t} />
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Timer className="h-3 w-3" />{plan.estimated_duration_months}{isRTL ? " شهر" : "mo"}
                </span>
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <SuitabilityScore score={plan.suitability_score} />
            {expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <Chevron className="h-4 w-4 text-muted-foreground" />}
          </div>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-4 pt-0">
          <p className="text-sm text-muted-foreground">{plan.summary}</p>

          {/* Pros & Cons */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-success flex items-center gap-1"><ThumbsUp className="h-3 w-3" /> {t("pros")}</p>
              {plan.pros.map((p, i) => <p key={i} className="text-xs text-muted-foreground">• {p}</p>)}
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-destructive flex items-center gap-1"><ThumbsDown className="h-3 w-3" /> {t("cons")}</p>
              {plan.cons.map((c, i) => <p key={i} className="text-xs text-muted-foreground">• {c}</p>)}
            </div>
          </div>

          {/* Predicted Outcomes */}
          <div className="rounded-lg border border-border p-3 bg-muted/30">
            <p className="text-xs font-semibold mb-2 flex items-center gap-1"><Target className="h-3 w-3 text-primary" /> {t("predicted_outcomes")}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {plan.predicted_outcomes.overjet != null && <div><span className="text-muted-foreground">{t("overjet")}:</span> <strong>{plan.predicted_outcomes.overjet}mm</strong></div>}
              {plan.predicted_outcomes.overbite != null && <div><span className="text-muted-foreground">{t("overbite")}:</span> <strong>{plan.predicted_outcomes.overbite}mm</strong></div>}
              {plan.predicted_outcomes.profile_change && <div><span className="text-muted-foreground">{t("profile")}:</span> <strong>{plan.predicted_outcomes.profile_change}</strong></div>}
              {plan.predicted_outcomes.incisor_inclination_change && <div><span className="text-muted-foreground">{t("incisors")}:</span> <strong>{plan.predicted_outcomes.incisor_inclination_change}</strong></div>}
              {plan.predicted_outcomes.crowding_resolution && <div><span className="text-muted-foreground">{t("crowding")}:</span> <strong>{plan.predicted_outcomes.crowding_resolution}</strong></div>}
              {plan.predicted_outcomes.skeletal_effect && <div><span className="text-muted-foreground">{t("skeletal")}:</span> <strong>{plan.predicted_outcomes.skeletal_effect}</strong></div>}
            </div>
          </div>

          {/* Stages Timeline */}
          <div>
            <p className="text-xs font-semibold mb-2 flex items-center gap-1"><List className="h-3 w-3 text-primary" /> {t("treatment_stages")}</p>
            <div className={cn("relative space-y-3", isRTL ? "pr-4" : "pl-4")}>
              {plan.stages.map((stage, i) => (
                <div key={i} className="relative">
                  <div className={cn("absolute top-1 h-2.5 w-2.5 rounded-full bg-primary border-2 border-background", isRTL ? "-right-4" : "-left-4")} />
                  {i < plan.stages.length - 1 && <div className={cn("absolute top-3 w-px h-full bg-border", isRTL ? "-right-[10px]" : "-left-[10px]")} />}
                  <div className="rounded-lg border border-border p-2.5 bg-background">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{stage.title}</p>
                      {stage.duration_months > 0 && <Badge variant="outline" className="text-xs">{stage.duration_months}{isRTL ? " شهر" : "mo"}</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{stage.objective}</p>
                    {stage.linked_mechanics.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {stage.linked_mechanics.map((m, j) => <Badge key={j} variant="secondary" className="text-[10px]">{m}</Badge>)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Appliances */}
          {plan.recommended_appliances.length > 0 && (
            <div>
              <p className="text-xs font-semibold mb-2 flex items-center gap-1"><Wrench className="h-3 w-3 text-primary" /> {t("recommended_appliances")}</p>
              <div className="grid gap-2">
                {plan.recommended_appliances.map((a, i) => (
                  <div key={i} className="rounded-lg border border-border p-2.5 text-xs">
                    <p className="font-medium">{a.name}</p>
                    <p className="text-muted-foreground">{a.purpose}</p>
                    {a.limitations && <p className="text-destructive/80 mt-0.5">⚠️ {a.limitations}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Risk Flags */}
          {plan.risk_flags.length > 0 && (
            <div className="space-y-1">
              {plan.risk_flags.map((flag, i) => <RiskFlagBadge key={i} flag={flag} />)}
            </div>
          )}

          {/* Why This Plan? */}
          <details className="group">
            <summary className="text-xs font-semibold cursor-pointer flex items-center gap-1 text-primary">
              <Lightbulb className="h-3 w-3" /> {t("why_this_plan")}
            </summary>
            <div className="mt-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs space-y-2">
              <p><strong>{t("reason")}:</strong> {plan.explanation.why_suggested}</p>
              {plan.explanation.key_measurements.length > 0 && (
                <p><strong>{t("key_measurements")}:</strong> {plan.explanation.key_measurements.join(" | ")}</p>
              )}
              {plan.explanation.diagnosis_basis.length > 0 && (
                <p><strong>{t("based_on")}:</strong> {plan.explanation.diagnosis_basis.filter(Boolean).join("; ")}</p>
              )}
              {plan.explanation.assumptions.length > 0 && (
                <p><strong>{t("assumptions")}:</strong> {plan.explanation.assumptions.join("; ")}</p>
              )}
            </div>
          </details>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2 border-t border-border">
            {onApprove && <Button size="sm" className="gap-1" onClick={onApprove}><CheckCircle className="h-3.5 w-3.5" /> {t("approve")}</Button>}
            {onReject && <Button size="sm" variant="outline" className="gap-1 text-destructive" onClick={onReject}><XCircle className="h-3.5 w-3.5" /> {t("reject")}</Button>}
            {onEdit && <Button size="sm" variant="ghost" className="gap-1" onClick={onEdit}><Edit2 className="h-3.5 w-3.5" /> {t("edit")}</Button>}
            {onSaveTemplate && <Button size="sm" variant="ghost" className={cn("gap-1", isRTL ? "mr-auto" : "ml-auto")} onClick={onSaveTemplate}><Bookmark className="h-3.5 w-3.5" /> {t("save_as_template")}</Button>}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

// ─── Extraction Comparison Table ───

function ExtractionComparisonView({ comparison, t }: { comparison: ExtractionComparison; t: (k: string) => string }) {
  const keys = [
    "overjet_impact", "overbite_impact", "incisor_inclination", "profile_improvement",
    "lip_position_effect", "crowding_relief", "arch_space_effect", "treatment_time", "complexity", "risk_level",
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <ArrowLeftRight className="h-4 w-4 text-primary" />
          {t("extraction_vs_non_extraction")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="grid grid-cols-3 bg-muted/50 text-xs font-semibold p-2.5">
            <div>{t("factor")}</div>
            <div className="text-center">{t("extraction")}</div>
            <div className="text-center">{t("non_extraction")}</div>
          </div>
          {keys.map(key => (
            <div key={key} className="grid grid-cols-3 text-xs p-2.5 border-t border-border hover:bg-muted/20 transition-colors">
              <div className="font-medium text-foreground">{t(key)}</div>
              <div className="text-center text-muted-foreground">{comparison.extraction[key] || "—"}</div>
              <div className="text-center text-muted-foreground">{comparison.non_extraction[key] || "—"}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Page ───

export default function TreatmentAssistantPage() {
  const { id: caseId } = useParams<{ id: string }>();
  const location = useLocation();
  const caseData = SAMPLE_CASES.find(c => c.id === caseId) || SAMPLE_CASES[0];
  const { language, t, isRTL, toggleLanguage } = useTreatmentI18n();

  const [mode, setMode] = useState<"rule_based" | "ai_assisted" | "hybrid">("hybrid");
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const [doctorNotes, setDoctorNotes] = useState("");
  const [summaryLang, setSummaryLang] = useState<"en" | "ar">("en");
  const [preferences, setPreferences] = useState({
    prefer_non_extraction: false,
    avoid_surgery: false,
    appliance_preference: "any",
  });

  // Generate measurements and diagnosis
  const rawMeasurements = useMemo(() => generateSampleMeasurements(), []);
  const measurements = useMemo(() => buildMeasurementResults(rawMeasurements), [rawMeasurements]);
  const findings = useMemo(() => generateDiagnosis(measurements), [measurements]);
  const suggestions = useMemo(() => generateTreatmentSuggestions(findings), [findings]);

  // Rule-based preview
  const ruleResult = useMemo(() =>
    generateRuleBasedPlans({ measurements: rawMeasurements, findings, suggestions, patient: { age: caseData.age, gender: caseData.gender, chiefComplaint: caseData.chiefComplaint } }),
    [rawMeasurements, findings, suggestions, caseData]
  );

  // Persisted plans
  const { data: savedPlans = [] } = useTreatmentPlans(caseId || "");
  const generatePlans = useGenerateTreatmentPlans();
  const approvePlan = useApproveTreatmentPlan();
  const saveTemplate = useSaveTemplate();
  const trackEvent = useTrackTreatmentEvent();

  const [currentPlans, setCurrentPlans] = useState<GeneratedPlan[]>([]);
  const [currentWarnings, setCurrentWarnings] = useState<TreatmentWarning[]>([]);
  const [currentComparison, setCurrentComparison] = useState<ExtractionComparison | undefined>();
  const [generating, setGenerating] = useState(false);

  const plans = currentPlans.length > 0 ? currentPlans : ruleResult.plans;
  const warnings = currentWarnings.length > 0 ? currentWarnings : ruleResult.warnings;
  const comparison = currentComparison || ruleResult.extraction_comparison;

  const handleGenerate = async () => {
    setGenerating(true);
    trackEvent.mutate({ eventType: "plan_generated", metadata: { mode } });
    try {
      const result = await generatePlans.mutateAsync({
        mode,
        caseId: caseId || "CASE-1001",
        patient: { age: caseData.age, gender: caseData.gender, chiefComplaint: caseData.chiefComplaint },
        measurements: rawMeasurements,
        findings,
        suggestions,
        doctorPreferences: preferences,
      });
      setCurrentPlans(result.plans);
      setCurrentWarnings(result.warnings);
      setCurrentComparison(result.extraction_comparison);
      toast.success(`${isRTL ? "تم إنشاء" : "Generated"} ${result.plans.length} ${isRTL ? "خطط علاجية" : "treatment plans"} (${result.mode})`);
    } catch {
      toast.error(isRTL ? "فشل في إنشاء الخطط" : "Failed to generate plans");
    }
    setGenerating(false);
  };

  const subRoute = location.pathname.split("/").pop();
  const initialTab = subRoute === "compare" ? "compare" : subRoute === "scenarios" ? "scenarios" : subRoute === "report" ? "report" : "plans";
  const [activeTab, setActiveTab] = useState(initialTab);

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className={cn("space-y-6", isRTL && "font-sans")}>
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Link to={`/app/cases/${caseId}`} className="hover:text-foreground transition-colors">{isRTL ? `حالة ${caseId}` : `Case ${caseId}`}</Link>
            {isRTL ? <ChevronLeft className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            <span className="text-foreground font-medium">{t("treatment_assistant")}</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            {t("treatment_assistant")}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {caseData.patientName} · {caseData.age}{isRTL ? "س" : "y"} {caseData.gender} · {caseData.chiefComplaint}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={toggleLanguage}>
            <Languages className="h-3.5 w-3.5" />
            {language === "en" ? "العربية" : "English"}
          </Button>
          <Badge variant="outline" className="text-xs gap-1">
            <Shield className="h-3 w-3" /> {t("clinical_decision_support_only")}
          </Badge>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 flex items-start gap-3">
        <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-foreground">{t("clinical_decision_support_tool")}</p>
          <p className="text-xs text-muted-foreground">{t("clinical_disclaimer")}</p>
        </div>
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{t("mode")}:</span>
              <Select value={mode} onValueChange={(v: any) => setMode(v)}>
                <SelectTrigger className="w-48 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rule_based">{t("rule_based")}</SelectItem>
                  <SelectItem value="ai_assisted">{t("ai_assisted")}</SelectItem>
                  <SelectItem value="hybrid">{t("hybrid")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator orientation="vertical" className="h-6" />

            <div className="flex items-center gap-2">
              <Switch checked={preferences.prefer_non_extraction} onCheckedChange={v => setPreferences(p => ({ ...p, prefer_non_extraction: v }))} />
              <span className="text-xs text-muted-foreground">{t("prefer_non_extraction")}</span>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={preferences.avoid_surgery} onCheckedChange={v => setPreferences(p => ({ ...p, avoid_surgery: v }))} />
              <span className="text-xs text-muted-foreground">{t("avoid_surgery")}</span>
            </div>

            <Button onClick={handleGenerate} disabled={generating} className={cn("gap-2", isRTL ? "mr-auto" : "ml-auto")}>
              {generating ? <RotateCcw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {generating ? t("generating") : t("generate_plans")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="space-y-2">
          {warnings.map((w, i) => <WarningCard key={i} warning={w} />)}
        </div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="plans" className="gap-1"><Brain className="h-3.5 w-3.5" /> {t("plans")} ({plans.length})</TabsTrigger>
          <TabsTrigger value="compare" className="gap-1"><ArrowLeftRight className="h-3.5 w-3.5" /> {t("compare")}</TabsTrigger>
          <TabsTrigger value="scenarios" className="gap-1"><List className="h-3.5 w-3.5" /> {t("saved")} ({savedPlans.length})</TabsTrigger>
          <TabsTrigger value="report" className="gap-1"><FileText className="h-3.5 w-3.5" /> {t("report")}</TabsTrigger>
        </TabsList>

        {/* Plans Tab */}
        <TabsContent value="plans" className="space-y-4">
          {plans.map(plan => (
            <TreatmentPlanCard
              key={plan.plan_id}
              plan={plan}
              expanded={expandedPlan === plan.plan_id}
              onToggle={() => setExpandedPlan(expandedPlan === plan.plan_id ? null : plan.plan_id)}
              t={t}
              isRTL={isRTL}
              onApprove={() => {
                toast.success(isRTL ? `تمت الموافقة على "${plan.name}"` : `Plan "${plan.name}" approved`);
                trackEvent.mutate({ eventType: "plan_approved", metadata: { plan_name: plan.name } });
              }}
              onReject={() => {
                toast.info(isRTL ? `تم رفض "${plan.name}"` : `Plan "${plan.name}" rejected`);
                trackEvent.mutate({ eventType: "plan_rejected", metadata: { plan_name: plan.name } });
              }}
              onEdit={() => toast.info(isRTL ? "فتح محرر الخطة..." : "Opening plan editor...")}
              onSaveTemplate={() => {
                saveTemplate.mutate({
                  name: plan.name,
                  description: plan.summary,
                  scope: "personal",
                  strategy_category: plan.strategy_category,
                  template_data: plan,
                });
              }}
            />
          ))}
        </TabsContent>

        {/* Compare Tab */}
        <TabsContent value="compare" className="space-y-4">
          {comparison && <ExtractionComparisonView comparison={comparison} t={t} />}

          {plans.length >= 2 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("plan_comparison")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border overflow-hidden">
                  <div className="grid text-xs font-semibold p-2.5 bg-muted/50" style={{ gridTemplateColumns: `120px repeat(${Math.min(plans.length, 4)}, 1fr)` }}>
                    <div>{t("metric")}</div>
                    {plans.slice(0, 4).map(p => <div key={p.plan_id} className="text-center truncate">{p.name}</div>)}
                  </div>
                  {(["suitability_score", "estimated_duration_months", "complexity"] as const).map(key => (
                    <div key={key} className="grid text-xs p-2.5 border-t border-border" style={{ gridTemplateColumns: `120px repeat(${Math.min(plans.length, 4)}, 1fr)` }}>
                      <div className="font-medium">{t(key)}</div>
                      {plans.slice(0, 4).map(p => (
                        <div key={p.plan_id} className="text-center text-muted-foreground">
                          {key === "suitability_score" ? `${Math.round((p as any)[key] * 100)}%` : key === "complexity" ? t((p as any)[key]) : (p as any)[key]}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Saved Plans Tab */}
        <TabsContent value="scenarios" className="space-y-4">
          {savedPlans.length === 0 ? (
            <Card className="flex flex-col items-center justify-center h-48">
              <BookOpen className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">{t("no_saved_plans")}</p>
            </Card>
          ) : (
            savedPlans.map((p: any) => (
              <Card key={p.id} className={cn("transition-all", p.is_selected && "ring-2 ring-primary/40")}>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{p.plan_name}</p>
                        <Badge variant={p.status === "approved" ? "default" : "secondary"} className="text-xs capitalize">{p.status}</Badge>
                        {p.is_selected && <Badge className="text-xs bg-primary/10 text-primary">{t("selected")}</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{p.summary?.slice(0, 120)}…</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(p.created_at).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><Zap className="h-3 w-3" />{p.mode}</span>
                        {p.suitability_score && <span className="flex items-center gap-1"><Target className="h-3 w-3" />{Math.round(p.suitability_score * 100)}%</span>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {p.status !== "approved" && (
                        <Button size="sm" onClick={() => approvePlan.mutate({ id: p.id, caseId: caseId || "" })} className="gap-1">
                          <CheckCircle className="h-3.5 w-3.5" /> {t("approve")}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Report Tab */}
        <TabsContent value="report" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                {t("treatment_planning_report")}
              </CardTitle>
              <CardDescription>{t("generate_report_desc")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Summary Language Selector */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">{t("summary_language")}:</span>
                <Select value={summaryLang} onValueChange={(v: any) => setSummaryLang(v)}>
                  <SelectTrigger className="w-36 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">{t("english")}</SelectItem>
                    <SelectItem value="ar">{t("arabic")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Patient Summary Preview */}
              {plans.length > 0 && (
                <div className={cn("rounded-lg border border-border p-4 bg-muted/30", summaryLang === "ar" && "text-right")} dir={summaryLang === "ar" ? "rtl" : "ltr"}>
                  <h3 className="text-sm font-semibold mb-2">{t("patient_summary_preview")}</h3>
                  <div className="prose prose-sm max-w-none text-xs text-muted-foreground whitespace-pre-line">
                    {generatePatientSummary(plans[0], { age: caseData.age, chiefComplaint: caseData.chiefComplaint }, summaryLang)}
                  </div>
                </div>
              )}

              <Separator />

              <div className="space-y-2">
                <label className="text-sm font-medium">{t("doctor_notes")}</label>
                <Textarea
                  value={doctorNotes}
                  onChange={e => setDoctorNotes(e.target.value)}
                  placeholder={t("doctor_notes_placeholder")}
                  rows={4}
                />
              </div>

              <div className="flex gap-2">
                <Button className="gap-2" onClick={() => toast.success(isRTL ? "تم إنشاء التقرير — جارٍ التحميل…" : "Report generated — download starting…")}>
                  <Download className="h-4 w-4" /> {t("download_full_report")}
                </Button>
                <Button variant="outline" className="gap-2" onClick={() => toast.success(isRTL ? "تم تصدير ملخص المريض" : "Patient summary exported")}>
                  <FileText className="h-4 w-4" /> {t("export_patient_summary")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
