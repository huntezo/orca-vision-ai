/**
 * Cephalometric Simulation Engine
 * 
 * Provides diagnosis from baseline cephalometric values,
 * derives treatment movement suggestions, and computes
 * realistic measurement changes from simulation parameters.
 */

import type { SimulationParams } from "@/components/simulation/SimulationViewer3D";

// ── Baseline ceph values (typical Class II patient) ──────────────────────

export interface CephBaseline {
  SNA: number;
  SNB: number;
  ANB: number;
  FMA: number;
  wittsAppraisal: number;
  U1_SN: number;
  IMPA: number;
  overjet: number;
  overbite: number;
  upperLipELine: number;
  lowerLipELine: number;
  nasolabialAngle: number;
  interincisalAngle: number;
  SN_GoGn: number;
  facialAxis: number;
  lowerFaceHeight: number;
}

export const DEFAULT_BASELINE: CephBaseline = {
  SNA: 82,
  SNB: 78,
  ANB: 4,
  FMA: 25,
  wittsAppraisal: 3,
  U1_SN: 104,
  IMPA: 90,
  overjet: 5,
  overbite: 4,
  upperLipELine: -2,
  lowerLipELine: -1,
  nasolabialAngle: 102,
  interincisalAngle: 130,
  SN_GoGn: 32,
  facialAxis: 90,
  lowerFaceHeight: 55,
};

// ── Norms ────────────────────────────────────────────────────────────────

export interface CephNorm {
  mean: number;
  sd: number;
  unit: string;
  label: string;
}

export const CEPH_NORMS: Record<keyof CephBaseline, CephNorm> = {
  SNA:              { mean: 82,  sd: 2,  unit: "°",  label: "SNA" },
  SNB:              { mean: 80,  sd: 2,  unit: "°",  label: "SNB" },
  ANB:              { mean: 2,   sd: 2,  unit: "°",  label: "ANB" },
  FMA:              { mean: 25,  sd: 3,  unit: "°",  label: "FMA (Frankfort-Mandibular)" },
  wittsAppraisal:   { mean: 0,   sd: 2,  unit: "mm", label: "Witt's Appraisal" },
  U1_SN:            { mean: 104, sd: 6,  unit: "°",  label: "U1 to SN" },
  IMPA:             { mean: 90,  sd: 5,  unit: "°",  label: "IMPA (L1 to Mand. Plane)" },
  overjet:          { mean: 2.5, sd: 1,  unit: "mm", label: "Overjet" },
  overbite:         { mean: 2.5, sd: 1,  unit: "mm", label: "Overbite" },
  upperLipELine:    { mean: -4,  sd: 2,  unit: "mm", label: "Upper Lip to E-Line" },
  lowerLipELine:    { mean: -2,  sd: 2,  unit: "mm", label: "Lower Lip to E-Line" },
  nasolabialAngle:  { mean: 102, sd: 8,  unit: "°",  label: "Nasolabial Angle" },
  interincisalAngle:{ mean: 131, sd: 6,  unit: "°",  label: "Interincisal Angle" },
  SN_GoGn:          { mean: 32,  sd: 5,  unit: "°",  label: "SN-GoGn" },
  facialAxis:       { mean: 90,  sd: 3,  unit: "°",  label: "Facial Axis" },
  lowerFaceHeight:  { mean: 55,  sd: 3,  unit: "%",  label: "Lower Face Height" },
};

// ── Diagnosis ────────────────────────────────────────────────────────────

export type SeverityLevel = "normal" | "mild" | "moderate" | "severe";
export type SkeletalClass = "I" | "II" | "III";
export type GrowthPattern = "normodivergent" | "hypodivergent" | "hyperdivergent";

export interface DiagnosisFinding {
  measurement: string;
  value: number;
  norm: CephNorm;
  deviation: number; // in SD units
  severity: SeverityLevel;
  interpretation: string;
}

export interface CephDiagnosis {
  skeletalClass: SkeletalClass;
  maxillaPosition: "normal" | "protrusive" | "retrusive";
  mandiblePosition: "normal" | "protrusive" | "retrusive";
  growthPattern: GrowthPattern;
  dentalCompensation: boolean;
  findings: DiagnosisFinding[];
  summary: string;
}

function classifySeverity(sdDev: number): SeverityLevel {
  const abs = Math.abs(sdDev);
  if (abs <= 1) return "normal";
  if (abs <= 2) return "mild";
  if (abs <= 3) return "moderate";
  return "severe";
}

export function diagnoseFromBaseline(baseline: CephBaseline): CephDiagnosis {
  const findings: DiagnosisFinding[] = [];

  const addFinding = (key: keyof CephBaseline, interpretation: string) => {
    const norm = CEPH_NORMS[key];
    const value = baseline[key];
    const deviation = (value - norm.mean) / norm.sd;
    findings.push({
      measurement: norm.label,
      value,
      norm,
      deviation,
      severity: classifySeverity(deviation),
      interpretation,
    });
  };

  // Skeletal AP
  const snaDev = (baseline.SNA - 82) / 2;
  const snbDev = (baseline.SNB - 80) / 2;
  const anb = baseline.ANB;

  const maxillaPosition: CephDiagnosis["maxillaPosition"] =
    snaDev > 1 ? "protrusive" : snaDev < -1 ? "retrusive" : "normal";
  const mandiblePosition: CephDiagnosis["mandiblePosition"] =
    snbDev > 1 ? "protrusive" : snbDev < -1 ? "retrusive" : "normal";

  const skeletalClass: SkeletalClass =
    anb > 4 ? "II" : anb < 0 ? "III" : "I";

  addFinding("SNA",
    maxillaPosition === "protrusive" ? "Maxilla is anteriorly positioned" :
    maxillaPosition === "retrusive" ? "Maxilla is posteriorly positioned" :
    "Maxilla in normal AP position");

  addFinding("SNB",
    mandiblePosition === "protrusive" ? "Mandible is anteriorly positioned" :
    mandiblePosition === "retrusive" ? "Mandible is posteriorly positioned" :
    "Mandible in normal AP position");

  addFinding("ANB",
    skeletalClass === "II" ? `Skeletal Class II (ANB ${anb}°)` :
    skeletalClass === "III" ? `Skeletal Class III (ANB ${anb}°)` :
    `Skeletal Class I relationship`);

  addFinding("wittsAppraisal",
    baseline.wittsAppraisal > 2 ? "Confirms Class II tendency" :
    baseline.wittsAppraisal < -2 ? "Confirms Class III tendency" :
    "Normal AP jaw relationship on Witt's");

  // Vertical
  const growthPattern: GrowthPattern =
    baseline.FMA > 28 || baseline.SN_GoGn > 37 ? "hyperdivergent" :
    baseline.FMA < 22 || baseline.SN_GoGn < 27 ? "hypodivergent" :
    "normodivergent";

  addFinding("FMA",
    growthPattern === "hyperdivergent" ? "Increased vertical dimension — high angle" :
    growthPattern === "hypodivergent" ? "Decreased vertical dimension — low angle" :
    "Normal vertical dimension");

  addFinding("SN_GoGn",
    baseline.SN_GoGn > 37 ? "Steep mandibular plane — vertical excess" :
    baseline.SN_GoGn < 27 ? "Flat mandibular plane — horizontal growth" :
    "Normal mandibular plane angle");

  // Dental
  const u1Proclined = baseline.U1_SN > 110;
  const u1Retroclined = baseline.U1_SN < 98;
  const l1Proclined = baseline.IMPA > 95;
  const dentalCompensation = (skeletalClass === "II" && l1Proclined) ||
                              (skeletalClass === "III" && u1Proclined);

  addFinding("U1_SN",
    u1Proclined ? "Upper incisors proclined" :
    u1Retroclined ? "Upper incisors retroclined" :
    "Normal upper incisor inclination");

  addFinding("IMPA",
    l1Proclined ? "Lower incisors proclined" :
    baseline.IMPA < 85 ? "Lower incisors retroclined" :
    "Normal lower incisor inclination");

  addFinding("overjet",
    baseline.overjet > 4 ? "Increased overjet" :
    baseline.overjet < 1 ? "Reduced / negative overjet" :
    "Normal overjet");

  addFinding("overbite",
    baseline.overbite > 4 ? "Deep bite" :
    baseline.overbite < 1 ? "Open bite tendency" :
    "Normal overbite");

  // Soft tissue
  addFinding("upperLipELine",
    baseline.upperLipELine > -2 ? "Upper lip protrusion" :
    baseline.upperLipELine < -6 ? "Upper lip retrusion" :
    "Normal upper lip position");

  addFinding("nasolabialAngle",
    baseline.nasolabialAngle < 90 ? "Acute nasolabial angle — lip protrusion" :
    baseline.nasolabialAngle > 115 ? "Obtuse nasolabial angle — lip retrusion" :
    "Normal nasolabial angle");

  // Summary
  const summaryParts: string[] = [
    `Skeletal Class ${skeletalClass}`,
    `${growthPattern} growth pattern`,
  ];
  if (maxillaPosition !== "normal") summaryParts.push(`${maxillaPosition} maxilla`);
  if (mandiblePosition !== "normal") summaryParts.push(`${mandiblePosition} mandible`);
  if (dentalCompensation) summaryParts.push("with dental compensation");
  if (baseline.overjet > 4) summaryParts.push(`increased overjet (${baseline.overjet}mm)`);

  return {
    skeletalClass,
    maxillaPosition,
    mandiblePosition,
    growthPattern,
    dentalCompensation,
    findings,
    summary: summaryParts.join(", "),
  };
}

// ── Treatment Suggestions ────────────────────────────────────────────────

export interface TreatmentSuggestion {
  param: keyof SimulationParams;
  suggestedValue: number;
  rationale: string;
  category: "skeletal" | "dental" | "soft";
  priority: number; // 1 = highest
}

export function deriveTreatmentSuggestions(
  diagnosis: CephDiagnosis,
  baseline: CephBaseline
): TreatmentSuggestion[] {
  const suggestions: TreatmentSuggestion[] = [];

  // Skeletal AP corrections
  if (diagnosis.skeletalClass === "II") {
    if (diagnosis.mandiblePosition === "retrusive") {
      const deficit = 80 - baseline.SNB;
      suggestions.push({
        param: "mandAdvance",
        suggestedValue: Math.min(Math.round(deficit / 0.5 * 10) / 10, 8),
        rationale: `Advance mandible to correct Class II (SNB ${baseline.SNB}° → ~80°)`,
        category: "skeletal",
        priority: 1,
      });
    }
    if (diagnosis.maxillaPosition === "protrusive") {
      const excess = baseline.SNA - 82;
      suggestions.push({
        param: "maxAdvance",
        suggestedValue: -Math.min(Math.round(excess / 0.5 * 10) / 10, 5),
        rationale: `Set back maxilla (SNA ${baseline.SNA}° → ~82°)`,
        category: "skeletal",
        priority: 2,
      });
    }
  }

  if (diagnosis.skeletalClass === "III") {
    if (diagnosis.maxillaPosition === "retrusive") {
      const deficit = 82 - baseline.SNA;
      suggestions.push({
        param: "maxAdvance",
        suggestedValue: Math.min(Math.round(deficit / 0.5 * 10) / 10, 8),
        rationale: `Advance maxilla to correct Class III (SNA ${baseline.SNA}° → ~82°)`,
        category: "skeletal",
        priority: 1,
      });
    }
    if (diagnosis.mandiblePosition === "protrusive") {
      suggestions.push({
        param: "mandAdvance",
        suggestedValue: -Math.min(Math.round((baseline.SNB - 80) / 0.5 * 10) / 10, 6),
        rationale: `Set back mandible (SNB ${baseline.SNB}° → ~80°)`,
        category: "skeletal",
        priority: 2,
      });
    }
  }

  // Vertical corrections
  if (diagnosis.growthPattern === "hyperdivergent") {
    suggestions.push({
      param: "mandRotation",
      suggestedValue: -(baseline.FMA - 25) * 0.5,
      rationale: `Counterclockwise mandibular rotation to reduce FMA (${baseline.FMA}° → ~25°)`,
      category: "skeletal",
      priority: 3,
    });
    suggestions.push({
      param: "verticalChange",
      suggestedValue: -Math.min((baseline.FMA - 25) * 0.3, 5),
      rationale: "Posterior impaction to reduce lower face height",
      category: "skeletal",
      priority: 4,
    });
  }

  if (diagnosis.growthPattern === "hypodivergent") {
    suggestions.push({
      param: "mandRotation",
      suggestedValue: (25 - baseline.FMA) * 0.5,
      rationale: `Clockwise rotation to open FMA (${baseline.FMA}° → ~25°)`,
      category: "skeletal",
      priority: 3,
    });
  }

  // Dental corrections
  if (baseline.U1_SN > 110) {
    suggestions.push({
      param: "incisorInclination",
      suggestedValue: -(baseline.U1_SN - 104),
      rationale: `Retract upper incisors (U1-SN ${baseline.U1_SN}° → ~104°)`,
      category: "dental",
      priority: 2,
    });
  } else if (baseline.U1_SN < 98) {
    suggestions.push({
      param: "incisorInclination",
      suggestedValue: 104 - baseline.U1_SN,
      rationale: `Procline upper incisors (U1-SN ${baseline.U1_SN}° → ~104°)`,
      category: "dental",
      priority: 2,
    });
  }

  // Soft tissue follows skeletal/dental — estimate
  const totalLipChange = suggestions
    .filter(s => s.param === "maxAdvance" || s.param === "mandAdvance")
    .reduce((sum, s) => sum + s.suggestedValue * 0.3, 0);

  if (Math.abs(totalLipChange) > 0.5) {
    suggestions.push({
      param: "lipProjection",
      suggestedValue: Math.round(totalLipChange * 10) / 10,
      rationale: `Lip projection follows skeletal movement (~30% of jaw advancement)`,
      category: "soft",
      priority: 5,
    });
  }

  const chinFollows = suggestions.find(s => s.param === "mandAdvance");
  if (chinFollows && Math.abs(chinFollows.suggestedValue) > 1) {
    suggestions.push({
      param: "chinProjection",
      suggestedValue: Math.round(chinFollows.suggestedValue * 0.9 * 10) / 10,
      rationale: `Chin follows mandibular movement (~90% ratio)`,
      category: "soft",
      priority: 5,
    });
  }

  return suggestions.sort((a, b) => a.priority - b.priority);
}

// ── Realistic Measurement After-Values ───────────────────────────────────
// 
// Each simulation parameter affects multiple measurements via
// biomechanical coupling factors derived from cephalometric literature.

interface MeasurementEffect {
  param: keyof SimulationParams;
  factor: number;
}

interface EnhancedMeasurement {
  key: keyof CephBaseline;
  category: "Skeletal" | "Dental" | "Soft Tissue";
  effects: MeasurementEffect[];
}

const MEASUREMENT_EFFECTS: EnhancedMeasurement[] = [
  {
    key: "SNA", category: "Skeletal",
    effects: [
      { param: "maxAdvance", factor: 0.5 },
      { param: "maxRotation", factor: 0.15 },
    ],
  },
  {
    key: "SNB", category: "Skeletal",
    effects: [
      { param: "mandAdvance", factor: 0.5 },
      { param: "mandRotation", factor: -0.2 },
      { param: "verticalChange", factor: -0.15 },
    ],
  },
  {
    key: "ANB", category: "Skeletal",
    effects: [
      { param: "maxAdvance", factor: 0.5 },
      { param: "mandAdvance", factor: -0.5 },
      { param: "maxRotation", factor: 0.15 },
      { param: "mandRotation", factor: 0.2 },
    ],
  },
  {
    key: "FMA", category: "Skeletal",
    effects: [
      { param: "mandRotation", factor: 0.7 },
      { param: "verticalChange", factor: 0.4 },
      { param: "maxRotation", factor: 0.2 },
    ],
  },
  {
    key: "wittsAppraisal", category: "Skeletal",
    effects: [
      { param: "maxAdvance", factor: 0.8 },
      { param: "mandAdvance", factor: -0.8 },
    ],
  },
  {
    key: "SN_GoGn", category: "Skeletal",
    effects: [
      { param: "mandRotation", factor: 0.8 },
      { param: "verticalChange", factor: 0.5 },
    ],
  },
  {
    key: "U1_SN", category: "Dental",
    effects: [
      { param: "incisorInclination", factor: 1.0 },
      { param: "maxRotation", factor: -0.3 },
    ],
  },
  {
    key: "IMPA", category: "Dental",
    effects: [
      { param: "incisorInclination", factor: 0.5 },
      { param: "mandRotation", factor: 0.2 },
    ],
  },
  {
    key: "interincisalAngle", category: "Dental",
    effects: [
      { param: "incisorInclination", factor: -1.5 },
    ],
  },
  {
    key: "overjet", category: "Dental",
    effects: [
      { param: "maxAdvance", factor: 0.7 },
      { param: "mandAdvance", factor: -0.7 },
      { param: "incisorInclination", factor: 0.15 },
    ],
  },
  {
    key: "overbite", category: "Dental",
    effects: [
      { param: "verticalChange", factor: -0.5 },
      { param: "incisorInclination", factor: -0.1 },
      { param: "mandRotation", factor: 0.3 },
    ],
  },
  {
    key: "upperLipELine", category: "Soft Tissue",
    effects: [
      { param: "lipProjection", factor: 0.6 },
      { param: "maxAdvance", factor: 0.2 },
      { param: "incisorInclination", factor: 0.05 },
    ],
  },
  {
    key: "lowerLipELine", category: "Soft Tissue",
    effects: [
      { param: "lipProjection", factor: 0.4 },
      { param: "mandAdvance", factor: 0.15 },
      { param: "chinProjection", factor: -0.1 },
    ],
  },
  {
    key: "nasolabialAngle", category: "Soft Tissue",
    effects: [
      { param: "maxAdvance", factor: -2.0 },
      { param: "incisorInclination", factor: -0.8 },
      { param: "lipProjection", factor: -1.5 },
    ],
  },
];

export interface ComputedMeasurement {
  key: keyof CephBaseline;
  label: string;
  category: "Skeletal" | "Dental" | "Soft Tissue";
  before: number;
  after: number;
  delta: number;
  unit: string;
  norm: CephNorm;
  inNormalRange: boolean;
}

export function computeSimulatedMeasurements(
  baseline: CephBaseline,
  params: SimulationParams
): ComputedMeasurement[] {
  return MEASUREMENT_EFFECTS.map((m) => {
    const before = baseline[m.key];
    const norm = CEPH_NORMS[m.key];

    let delta = 0;
    for (const effect of m.effects) {
      delta += (params[effect.param] as number) * effect.factor;
    }
    delta = Math.round(delta * 10) / 10;
    const after = Math.round((before + delta) * 10) / 10;

    const withinNorm = Math.abs(after - norm.mean) <= norm.sd;

    return {
      key: m.key,
      label: norm.label,
      category: m.category,
      before,
      after,
      delta,
      unit: norm.unit,
      norm,
      inNormalRange: withinNorm,
    };
  });
}

export function paramsFromSuggestions(suggestions: TreatmentSuggestion[]): SimulationParams {
  const params: SimulationParams = {
    maxAdvance: 0, mandAdvance: 0, maxRotation: 0, mandRotation: 0,
    verticalChange: 0, incisorInclination: 0, archExpansion: 0,
    lipProjection: 0, chinProjection: 0,
  };
  for (const s of suggestions) {
    params[s.param] = Math.round(s.suggestedValue * 10) / 10;
  }
  return params;
}
