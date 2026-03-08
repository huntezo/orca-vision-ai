// Treatment Strategy Engine — Rule-based + AI Hybrid
// Generates structured treatment options from diagnostic data

import type { CephMeasurement, DiagnosticFinding, TreatmentSuggestion } from "./ceph-engine";

// ─── Types ───

export type StrategyCategory =
  | "non_extraction" | "extraction" | "arch_expansion" | "distalization"
  | "functional" | "camouflage" | "growth_modification" | "surgical"
  | "limited" | "retention";

export interface TreatmentStage {
  title: string;
  duration_months: number;
  objective: string;
  linked_mechanics: string[];
  expected_changes: string;
}

export interface ApplianceRecommendation {
  name: string;
  purpose: string;
  when_to_use: string;
  expected_benefit: string;
  limitations: string;
  compatibility: string[];
}

export interface PlanExplanation {
  why_suggested: string;
  key_measurements: string[];
  diagnosis_basis: string[];
  assumptions: string[];
}

export interface TreatmentWarning {
  type: "low_confidence" | "incomplete_records" | "surgical_consult" | "review_carefully" | "simulation_low";
  message: string;
  severity: "info" | "warning" | "critical";
}

export interface ExtractionComparison {
  extraction: Record<string, string>;
  non_extraction: Record<string, string>;
}

export interface GeneratedPlan {
  plan_id: string;
  name: string;
  strategy_category: StrategyCategory;
  suitability_score: number;
  summary: string;
  pros: string[];
  cons: string[];
  contraindications: string[];
  estimated_duration_months: number;
  complexity: "simple" | "moderate" | "complex" | "very_complex";
  predicted_outcomes: {
    overjet?: number;
    overbite?: number;
    profile_change?: string;
    incisor_inclination_change?: string;
    crowding_resolution?: string;
    skeletal_effect?: string;
  };
  stages: TreatmentStage[];
  recommended_appliances: ApplianceRecommendation[];
  risk_flags: string[];
  explanation: PlanExplanation;
}

export interface TreatmentPlanningResult {
  plans: GeneratedPlan[];
  warnings: TreatmentWarning[];
  extraction_comparison?: ExtractionComparison;
  mode: "rule_based" | "ai_assisted" | "hybrid";
}

// ─── Strategy Category Metadata ───

export const STRATEGY_CATEGORIES: Record<StrategyCategory, { label: string; description: string; icon: string }> = {
  non_extraction: { label: "Non-Extraction", description: "Treatment without tooth removal", icon: "🦷" },
  extraction: { label: "Extraction", description: "Treatment with strategic tooth removal", icon: "✂️" },
  arch_expansion: { label: "Arch Expansion", description: "Palatal or arch expansion therapy", icon: "↔️" },
  distalization: { label: "Distalization", description: "Molar distalization approach", icon: "⬅️" },
  functional: { label: "Functional Appliance", description: "Functional orthopedic approach", icon: "🔧" },
  camouflage: { label: "Camouflage", description: "Dental compensation for skeletal discrepancy", icon: "🎭" },
  growth_modification: { label: "Growth Modification", description: "Orthopedic growth guidance", icon: "📈" },
  surgical: { label: "Surgical-Orthodontic", description: "Combined surgical approach", icon: "🏥" },
  limited: { label: "Limited Treatment", description: "Compromise or phased approach", icon: "📋" },
  retention: { label: "Retention Refinement", description: "Refinement and retention focus", icon: "🔒" },
};

// ─── Appliance Database ───

export const APPLIANCE_DATABASE: ApplianceRecommendation[] = [
  { name: "Fixed Appliance (Brackets)", purpose: "Comprehensive tooth movement", when_to_use: "Most malocclusions requiring precise 3D control", expected_benefit: "Full control of tooth position, rotation, torque", limitations: "Esthetic concerns, oral hygiene challenges", compatibility: ["extraction", "non_extraction", "camouflage", "surgical"] },
  { name: "Clear Aligners", purpose: "Sequential tooth movement", when_to_use: "Mild to moderate malocclusions, esthetic preference", expected_benefit: "Removable, esthetic, predictable IPR cases", limitations: "Limited control in complex cases, compliance dependent", compatibility: ["non_extraction", "limited", "retention"] },
  { name: "Temporary Anchorage Devices (TADs)", purpose: "Skeletal anchorage for tooth movement", when_to_use: "Maximum anchorage cases, molar intrusion, distalization", expected_benefit: "Absolute anchorage without patient compliance", limitations: "Surgical placement, possible failure, root proximity risk", compatibility: ["extraction", "distalization", "non_extraction"] },
  { name: "Rapid Maxillary Expander (RME)", purpose: "Palatal expansion", when_to_use: "Maxillary constriction, posterior crossbite, crowding", expected_benefit: "Skeletal expansion of midpalatal suture", limitations: "Age-dependent skeletal effect, possible relapse", compatibility: ["arch_expansion", "non_extraction"] },
  { name: "Headgear (Cervical/High-pull)", purpose: "Maxillary restraint or molar distalization", when_to_use: "Class II correction with maxillary excess", expected_benefit: "Orthopedic restraint of maxillary growth", limitations: "Compliance dependent, esthetic concerns", compatibility: ["growth_modification", "distalization"] },
  { name: "Functional Appliance (Twin Block/Herbst)", purpose: "Mandibular advancement", when_to_use: "Growing Class II patients with mandibular deficiency", expected_benefit: "Stimulate mandibular growth, improve profile", limitations: "Requires growth potential, compliance (removable types)", compatibility: ["functional", "growth_modification"] },
  { name: "Class II/III Elastics", purpose: "Sagittal correction", when_to_use: "Class II or III correction during fixed appliance treatment", expected_benefit: "Sagittal and vertical correction", limitations: "Compliance dependent, unwanted side effects possible", compatibility: ["extraction", "non_extraction", "camouflage"] },
  { name: "Protraction Facemask", purpose: "Maxillary protraction", when_to_use: "Growing Class III patients with maxillary deficiency", expected_benefit: "Forward movement of maxilla", limitations: "Age limited, compliance required, facial effects", compatibility: ["growth_modification"] },
  { name: "Surgical (Le Fort I / BSSO)", purpose: "Orthognathic correction", when_to_use: "Severe skeletal discrepancy in non-growing patients", expected_benefit: "Definitive skeletal correction", limitations: "General anesthesia, recovery period, surgical risks", compatibility: ["surgical"] },
];

// ─── Rule-Based Engine ───

interface RuleInput {
  measurements: Record<string, number>;
  findings: DiagnosticFinding[];
  suggestions: TreatmentSuggestion[];
  patient: { age: number; gender: string; chiefComplaint: string };
}

export function generateRuleBasedPlans(input: RuleInput): TreatmentPlanningResult {
  const { measurements, findings, patient } = input;
  const plans: GeneratedPlan[] = [];
  const warnings: TreatmentWarning[] = [];
  const m = measurements;

  const isGrowing = patient.age < 16;
  const skelClass = m.anb > 4 ? "II" : m.anb < 0 ? "III" : "I";
  const hasDeepBite = (m.overbite ?? 0) > 4;
  const hasOpenBite = (m.overbite ?? 0) < 0;
  const hasIncreasedOverjet = (m.overjet ?? 0) > 4;
  const hasCrowding = (m.combination_factor ?? 160) < 150;
  const isHyperdivergent = (m.fma ?? 25) > 30;
  const isHypodivergent = (m.fma ?? 25) < 20;
  const hasProtrusiveProfile = (m.ul_eplane ?? -4) > -2 || (m.ll_eplane ?? -2) > 0;

  // Non-extraction plan
  const nonExPlan: GeneratedPlan = {
    plan_id: "rule_nonex",
    name: "Non-Extraction with Alignment",
    strategy_category: "non_extraction",
    suitability_score: hasCrowding ? 0.55 : 0.85,
    summary: `Non-extraction approach focusing on alignment and leveling${hasCrowding ? " with IPR or expansion to resolve crowding" : ""}. ${skelClass !== "I" ? `Class ${skelClass} correction via dental compensation.` : "Class I relationship maintained."}`,
    pros: ["Preserves all teeth", "Simpler treatment", "Patient acceptance", "Maintains facial fullness"],
    cons: hasCrowding ? ["May require IPR", "Possible incisor proclination", "Longer finishing"] : ["May not address severe discrepancy"],
    contraindications: hasCrowding && hasProtrusiveProfile ? ["Severe protrusion with crowding — extraction may be preferred"] : [],
    estimated_duration_months: hasCrowding ? 24 : 18,
    complexity: hasCrowding ? "moderate" : "simple",
    predicted_outcomes: {
      overjet: skelClass === "II" ? 3.0 : 2.5,
      overbite: hasDeepBite ? 2.5 : hasOpenBite ? 1.5 : 2.0,
      profile_change: hasProtrusiveProfile ? "Minimal improvement" : "Maintained",
      incisor_inclination_change: hasCrowding ? "Slight proclination" : "Maintained",
      crowding_resolution: hasCrowding ? "Resolved via IPR/expansion" : "N/A",
      skeletal_effect: "None — dental correction only",
    },
    stages: [
      { title: "Diagnostic & Preparation", duration_months: 1, objective: "Records, bonding, initial archwires", linked_mechanics: ["Brackets", "Initial NiTi wires"], expected_changes: "None — setup phase" },
      { title: "Alignment & Leveling", duration_months: 6, objective: "Resolve crowding and level arches", linked_mechanics: ["Sequential NiTi archwires", hasCrowding ? "IPR" : ""].filter(Boolean), expected_changes: "Teeth aligning, crowding resolving" },
      { title: "Correction Phase", duration_months: skelClass !== "I" ? 8 : 4, objective: `${skelClass !== "I" ? `Class ${skelClass} correction` : "Arch coordination"}`, linked_mechanics: skelClass !== "I" ? ["Class II/III elastics", "Rectangular wires"] : ["Coordinated archwires"], expected_changes: "Sagittal and vertical correction" },
      { title: "Finishing & Detailing", duration_months: 4, objective: "Final settling, interdigitation", linked_mechanics: ["Finishing bends", "Settling elastics"], expected_changes: "Ideal occlusion achieved" },
      { title: "Retention", duration_months: 0, objective: "Long-term stability", linked_mechanics: ["Fixed retainers", "Removable retainers"], expected_changes: "Stable result maintained" },
    ],
    recommended_appliances: APPLIANCE_DATABASE.filter(a => a.compatibility.includes("non_extraction")).slice(0, 3),
    risk_flags: [
      ...(hasCrowding && hasProtrusiveProfile ? ["Risk of further incisor proclination"] : []),
      ...(skelClass !== "I" ? ["Dental compensation may not fully correct skeletal discrepancy"] : []),
    ],
    explanation: {
      why_suggested: "Non-extraction approach preserves dentition and is preferred when crowding is mild to moderate",
      key_measurements: [`ANB: ${m.anb}°`, `Overjet: ${m.overjet}mm`, `FMA: ${m.fma}°`],
      diagnosis_basis: findings.map(f => `${f.category}: ${f.finding}`).slice(0, 4),
      assumptions: ["Adequate arch length or IPR can create space", "Patient compliance with elastics if needed"],
    },
  };
  plans.push(nonExPlan);

  // Extraction plan
  if (hasCrowding || hasProtrusiveProfile || skelClass === "II") {
    const exPlan: GeneratedPlan = {
      plan_id: "rule_ex",
      name: skelClass === "II" ? "Extraction with Class II Correction" : "Four Premolar Extraction",
      strategy_category: "extraction",
      suitability_score: hasCrowding && hasProtrusiveProfile ? 0.88 : 0.72,
      summary: `Extraction of ${skelClass === "II" ? "upper first premolars" : "four first premolars"} to relieve crowding, retract incisors, and improve facial profile. ${hasProtrusiveProfile ? "Significant profile improvement expected." : ""}`,
      pros: ["Definitive crowding resolution", "Profile improvement", "Stable result", "Space for incisor retraction"],
      cons: ["Requires extraction", "Longer space closure phase", "Anchorage management critical"],
      contraindications: isHypodivergent ? ["Caution: hypodivergent pattern — extraction may flatten profile excessively"] : [],
      estimated_duration_months: 26,
      complexity: "complex",
      predicted_outcomes: {
        overjet: 2.0,
        overbite: hasDeepBite ? 2.0 : 2.5,
        profile_change: hasProtrusiveProfile ? "Significant improvement — lip retraction" : "Mild flattening",
        incisor_inclination_change: "Retraction and uprighting of incisors",
        crowding_resolution: "Fully resolved",
        skeletal_effect: "None — dental correction only",
      },
      stages: [
        { title: "Diagnostic & Extractions", duration_months: 2, objective: "Records, extractions, initial bonding", linked_mechanics: ["Extraction of premolars", "Brackets"], expected_changes: "Extraction spaces created" },
        { title: "Alignment & Leveling", duration_months: 5, objective: "Align teeth and level arches", linked_mechanics: ["Sequential NiTi archwires"], expected_changes: "Teeth aligning around extraction spaces" },
        { title: "Space Closure", duration_months: 10, objective: "Close extraction spaces with controlled retraction", linked_mechanics: ["Sliding mechanics or loops", "TADs if maximum anchorage"], expected_changes: "Incisors retracting, profile improving" },
        { title: "Finishing & Detailing", duration_months: 5, objective: "Final occlusal adjustments", linked_mechanics: ["Finishing bends", "Elastics"], expected_changes: "Ideal interdigitation" },
        { title: "Retention", duration_months: 0, objective: "Long-term retention protocol", linked_mechanics: ["Bonded retainers", "Essix retainers"], expected_changes: "Stability" },
      ],
      recommended_appliances: APPLIANCE_DATABASE.filter(a => a.compatibility.includes("extraction")).slice(0, 3),
      risk_flags: [
        "Anchorage loss may occur — monitor molar position",
        ...(isHypodivergent ? ["Profile may become too flat — consider partial retraction only"] : []),
      ],
      explanation: {
        why_suggested: `Extraction indicated by ${[hasCrowding && "crowding", hasProtrusiveProfile && "protrusive profile", skelClass === "II" && "Class II relationship"].filter(Boolean).join(", ")}`,
        key_measurements: [`ANB: ${m.anb}°`, `Combination Factor: ${m.combination_factor}`, `U1-E plane: ${m.ul_eplane}mm`],
        diagnosis_basis: findings.filter(f => f.severity !== "normal").map(f => `${f.category}: ${f.finding}`).slice(0, 4),
        assumptions: ["Maximum anchorage achievable with TADs or headgear", "Patient accepts extractions"],
      },
    };
    plans.push(exPlan);
  }

  // Growth modification plan for growing patients
  if (isGrowing && skelClass !== "I") {
    const gmPlan: GeneratedPlan = {
      plan_id: "rule_gm",
      name: skelClass === "II" ? "Growth Modification — Mandibular Advancement" : "Growth Modification — Maxillary Protraction",
      strategy_category: "growth_modification",
      suitability_score: 0.82,
      summary: skelClass === "II"
        ? "Functional appliance therapy to advance mandible and correct Class II skeletal relationship during active growth."
        : "Protraction facemask with RME to advance maxilla in growing Class III patient.",
      pros: ["Addresses skeletal cause", "Takes advantage of growth", "Avoids surgery"],
      cons: ["Compliance dependent", "Requires growth potential", "Long treatment time"],
      contraindications: patient.age > 14 ? ["Growth potential may be limited at this age"] : [],
      estimated_duration_months: 30,
      complexity: "complex",
      predicted_outcomes: {
        overjet: 2.5,
        overbite: 2.0,
        profile_change: "Significant skeletal improvement",
        skeletal_effect: skelClass === "II" ? "Mandibular advancement 3-5mm" : "Maxillary protraction 2-4mm",
      },
      stages: [
        { title: "Phase 1 — Orthopedic", duration_months: 12, objective: `${skelClass === "II" ? "Mandibular advancement" : "Maxillary protraction"}`, linked_mechanics: [skelClass === "II" ? "Twin Block / Herbst" : "Facemask + RME"], expected_changes: "Skeletal correction beginning" },
        { title: "Observation", duration_months: 6, objective: "Monitor growth, allow eruption", linked_mechanics: ["None — observation"], expected_changes: "Permanent dentition erupting" },
        { title: "Phase 2 — Fixed", duration_months: 12, objective: "Comprehensive fixed orthodontics", linked_mechanics: ["Brackets", "Archwires", "Elastics"], expected_changes: "Final alignment and occlusion" },
      ],
      recommended_appliances: APPLIANCE_DATABASE.filter(a => a.compatibility.includes("growth_modification")),
      risk_flags: ["Growth response is unpredictable", "Relapse possible if growth is unfavorable"],
      explanation: {
        why_suggested: `Growing patient (age ${patient.age}) with skeletal Class ${skelClass} — orthopedic correction is the preferred approach`,
        key_measurements: [`ANB: ${m.anb}°`, `SNB: ${m.snb}°`, `FMA: ${m.fma}°`],
        diagnosis_basis: [`Skeletal Class ${skelClass}`, `Active growth expected`],
        assumptions: ["Adequate remaining growth potential", "Patient compliant with appliance wear"],
      },
    };
    plans.push(gmPlan);
  }

  // Surgical plan for severe cases
  if (!isGrowing && (Math.abs(m.anb ?? 2) > 6 || (m.fma ?? 25) > 35)) {
    const surgPlan: GeneratedPlan = {
      plan_id: "rule_surg",
      name: "Surgical-Orthodontic Correction",
      strategy_category: "surgical",
      suitability_score: 0.78,
      summary: "Combined orthodontic-surgical approach for definitive correction of severe skeletal discrepancy. Pre-surgical orthodontic decompensation followed by orthognathic surgery.",
      pros: ["Definitive skeletal correction", "Best facial esthetics", "Stable long-term result"],
      cons: ["Requires general anesthesia", "Surgical risks", "Long overall treatment", "Cost"],
      contraindications: isGrowing ? ["Patient still growing — defer surgery"] : [],
      estimated_duration_months: 30,
      complexity: "very_complex",
      predicted_outcomes: {
        overjet: 2.0,
        overbite: 2.0,
        profile_change: "Dramatic skeletal improvement",
        skeletal_effect: "Full skeletal correction to Class I",
      },
      stages: [
        { title: "Pre-surgical Orthodontics", duration_months: 12, objective: "Dental decompensation and surgical preparation", linked_mechanics: ["Brackets", "Surgical hooks", "Arch coordination"], expected_changes: "Teeth decompensated, surgical prediction ready" },
        { title: "Orthognathic Surgery", duration_months: 1, objective: skelClass === "II" ? "Mandibular advancement (BSSO)" : "Le Fort I advancement ± BSSO setback", linked_mechanics: ["Surgical fixation"], expected_changes: "Skeletal correction achieved" },
        { title: "Post-surgical Orthodontics", duration_months: 6, objective: "Final occlusal settling", linked_mechanics: ["Elastics", "Finishing mechanics"], expected_changes: "Occlusion finalized" },
        { title: "Retention", duration_months: 0, objective: "Long-term stability", linked_mechanics: ["Fixed and removable retainers"], expected_changes: "Stable" },
      ],
      recommended_appliances: APPLIANCE_DATABASE.filter(a => a.compatibility.includes("surgical")),
      risk_flags: ["Surgical risks present", "Requires multidisciplinary team", "Extended recovery period"],
      explanation: {
        why_suggested: `Severe skeletal discrepancy (ANB: ${m.anb}°, FMA: ${m.fma}°) exceeds camouflage limits in a non-growing patient`,
        key_measurements: [`ANB: ${m.anb}°`, `FMA: ${m.fma}°`, `Pog-N perp: ${m.pog_to_nperp}mm`],
        diagnosis_basis: [`Severe Class ${skelClass} skeletal pattern`, isHyperdivergent ? "Hyperdivergent pattern" : ""],
        assumptions: ["Patient accepts surgical approach", "Medical fitness for surgery confirmed"],
      },
    };
    plans.push(surgPlan);
  }

  // Sort by suitability
  plans.sort((a, b) => b.suitability_score - a.suitability_score);

  // Generate warnings
  if (findings.some(f => f.severity === "severe")) {
    warnings.push({ type: "review_carefully", message: "Severe diagnostic findings present — review all plans carefully", severity: "warning" });
  }
  if (!isGrowing && skelClass !== "I" && Math.abs(m.anb ?? 2) > 4) {
    warnings.push({ type: "surgical_consult", message: "Consider surgical consult for skeletal discrepancy in non-growing patient", severity: "info" });
  }

  // Extraction comparison
  const extraction_comparison: ExtractionComparison = {
    extraction: {
      overjet_impact: "Reduced by incisor retraction",
      overbite_impact: hasDeepBite ? "Improved by leveling" : "Maintained",
      incisor_inclination: "Retracted and uprighted",
      profile_improvement: hasProtrusiveProfile ? "Significant — lip retraction" : "Mild flattening",
      lip_position_effect: "Lips retract with incisors",
      crowding_relief: "Complete resolution",
      arch_space_effect: "7-8mm per extraction site",
      treatment_time: "24-30 months",
      complexity: "Moderate to complex",
      risk_level: "Moderate — anchorage management",
    },
    non_extraction: {
      overjet_impact: "Corrected by dental compensation",
      overbite_impact: hasDeepBite ? "Improved by intrusion" : "Maintained",
      incisor_inclination: hasCrowding ? "May procline slightly" : "Maintained",
      profile_improvement: "Minimal change",
      lip_position_effect: "Lips maintained or slightly forward",
      crowding_relief: hasCrowding ? "IPR/expansion required" : "Adequate space",
      arch_space_effect: "2-4mm via IPR, 4-6mm via expansion",
      treatment_time: "18-24 months",
      complexity: "Simple to moderate",
      risk_level: "Lower — no extraction risk",
    },
  };

  return { plans, warnings, extraction_comparison, mode: "rule_based" };
}

// ─── Patient-Friendly Summary Generator ───

export function generatePatientSummary(plan: GeneratedPlan, patient: { age: number; chiefComplaint: string }, lang: "en" | "ar" = "en"): string {
  if (lang === "ar") {
    const lines = [
      `## خطة العلاج الخاصة بك: ${plan.name}`,
      "",
      `### ما هي المشكلة؟`,
      `بناءً على سجلاتك وصور الأشعة، حدد أخصائي تقويم الأسنان أن ${patient.chiefComplaint.toLowerCase()}. هذه حالة شائعة يمكن علاجها بفعالية.`,
      "",
      `### ماذا سنفعل؟`,
      plan.summary,
      "",
      `### كم ستستغرق مدة العلاج؟`,
      `مدة العلاج المقدرة حوالي **${plan.estimated_duration_months} شهرًا** (حوالي ${Math.round(plan.estimated_duration_months / 12 * 10) / 10} سنة).`,
      "",
      `### مراحل العلاج`,
      ...plan.stages.filter(s => s.duration_months > 0).map((s, i) =>
        `${i + 1}. **${s.title}** (~${s.duration_months} أشهر): ${s.objective}`
      ),
      "",
      `### ماذا تتوقع`,
      `- بعض الانزعاج الأولي أمر طبيعي وعادة ما يختفي خلال بضعة أيام`,
      `- ستحتاج إلى زيارات منتظمة كل ٤-٦ أسابيع`,
      `- نظافة الفم الجيدة ضرورية طوال فترة العلاج`,
      plan.recommended_appliances.length > 0 ? `- ستستخدم: ${plan.recommended_appliances.map(a => a.name).join("، ")}` : "",
      "",
      `### التحسن المتوقع`,
      plan.predicted_outcomes.profile_change ? `- الملف الجانبي: ${plan.predicted_outcomes.profile_change}` : "",
      plan.predicted_outcomes.crowding_resolution ? `- الازدحام: ${plan.predicted_outcomes.crowding_resolution}` : "",
      "",
      `*هذا الملخص لأغراض إعلامية فقط. سيناقش أخصائي تقويم الأسنان جميع التفاصيل معك شخصيًا.*`,
    ].filter(Boolean);
    return lines.join("\n");
  }

  const lines = [
    `## Your Treatment Plan: ${plan.name}`,
    "",
    `### What's the Problem?`,
    `Based on your records and X-rays, your orthodontist has identified that ${patient.chiefComplaint.toLowerCase()}. This is a common condition that can be effectively treated.`,
    "",
    `### What Will We Do?`,
    plan.summary,
    "",
    `### How Long Will It Take?`,
    `Your estimated treatment time is approximately **${plan.estimated_duration_months} months** (about ${Math.round(plan.estimated_duration_months / 12 * 10) / 10} years).`,
    "",
    `### Treatment Stages`,
    ...plan.stages.filter(s => s.duration_months > 0).map((s, i) =>
      `${i + 1}. **${s.title}** (~${s.duration_months} months): ${s.objective}`
    ),
    "",
    `### What to Expect`,
    `- Some initial discomfort is normal and usually resolves within a few days`,
    `- Regular visits every 4-6 weeks will be needed`,
    `- Good oral hygiene is essential throughout treatment`,
    plan.recommended_appliances.length > 0 ? `- You will wear: ${plan.recommended_appliances.map(a => a.name).join(", ")}` : "",
    "",
    `### Expected Improvement`,
    plan.predicted_outcomes.profile_change ? `- Profile: ${plan.predicted_outcomes.profile_change}` : "",
    plan.predicted_outcomes.crowding_resolution ? `- Crowding: ${plan.predicted_outcomes.crowding_resolution}` : "",
    "",
    `*This summary is for informational purposes only. Your orthodontist will discuss all details with you in person.*`,
  ].filter(Boolean);

  return lines.join("\n");
}
