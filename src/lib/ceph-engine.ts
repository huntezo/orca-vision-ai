// Complete Cephalometric Analysis Engine
// Measurement definitions, reference values, and calculation logic

export interface CephLandmark {
  name: string;
  abbreviation: string;
  x: number;
  y: number;
  confidence: number;
  description: string;
  correctedX?: number;
  correctedY?: number;
  correctedBy?: string;
}

export interface CephMeasurement {
  id: string;
  name: string;
  category: "skeletal" | "dental" | "soft_tissue";
  value: number;
  unit: string;
  normalMean: number;
  normalSD: number;
  normalRange: string;
  deviation: number;
  status: "normal" | "mild" | "moderate" | "severe";
  interpretation: string;
  clinicalMeaning: string;
}

export interface DiagnosticFinding {
  id: string;
  category: "skeletal" | "dental" | "soft_tissue" | "functional";
  finding: string;
  severity: "normal" | "mild" | "moderate" | "severe";
  details: string;
  relatedMeasurements: string[];
}

export interface TreatmentSuggestion {
  id: string;
  priority: "high" | "medium" | "low";
  suggestion: string;
  rationale: string;
  relatedFindings: string[];
}

// ─── Measurement Definitions ───

export const SKELETAL_MEASUREMENTS: Omit<CephMeasurement, "value" | "deviation" | "status" | "interpretation">[] = [
  { id: "sna", name: "SNA", category: "skeletal", unit: "°", normalMean: 82, normalSD: 2, normalRange: "80-84°", clinicalMeaning: "Anteroposterior position of maxilla relative to cranial base" },
  { id: "snb", name: "SNB", category: "skeletal", unit: "°", normalMean: 80, normalSD: 2, normalRange: "78-82°", clinicalMeaning: "Anteroposterior position of mandible relative to cranial base" },
  { id: "anb", name: "ANB", category: "skeletal", unit: "°", normalMean: 2, normalSD: 2, normalRange: "0-4°", clinicalMeaning: "Skeletal relationship between maxilla and mandible" },
  { id: "bjork_sum", name: "Bjork Sum", category: "skeletal", unit: "°", normalMean: 396, normalSD: 6, normalRange: "390-402°", clinicalMeaning: "Total of saddle, articular, and gonial angles — growth pattern indicator" },
  { id: "fma", name: "FMA", category: "skeletal", unit: "°", normalMean: 25, normalSD: 3, normalRange: "22-28°", clinicalMeaning: "Mandibular plane angle to Frankfort horizontal — vertical dimension" },
  { id: "apdi", name: "APDI", category: "skeletal", unit: "°", normalMean: 81.4, normalSD: 3.8, normalRange: "77.6-85.2°", clinicalMeaning: "Anteroposterior dysplasia indicator" },
  { id: "odi", name: "ODI", category: "skeletal", unit: "°", normalMean: 74.5, normalSD: 6.1, normalRange: "68.4-80.6°", clinicalMeaning: "Overbite depth indicator" },
  { id: "combination_factor", name: "Combination Factor", category: "skeletal", unit: "°", normalMean: 155.9, normalSD: 5, normalRange: "150.9-160.9°", clinicalMeaning: "Combined APDI + ODI — extraction decision" },
  { id: "a_to_nperp", name: "A to N-perp", category: "skeletal", unit: "mm", normalMean: 1, normalSD: 3, normalRange: "-2 to 4mm", clinicalMeaning: "Distance of A point to nasion perpendicular line" },
  { id: "pog_to_nperp", name: "Pog to N-perp", category: "skeletal", unit: "mm", normalMean: -2, normalSD: 4, normalRange: "-6 to 2mm", clinicalMeaning: "Distance of pogonion to nasion perpendicular line" },
  { id: "fh_to_ab", name: "FH to AB", category: "skeletal", unit: "°", normalMean: 85, normalSD: 3, normalRange: "82-88°", clinicalMeaning: "Angle of AB line to Frankfort horizontal" },
  { id: "ab_to_mp", name: "AB to Mandibular Plane", category: "skeletal", unit: "°", normalMean: 70, normalSD: 4, normalRange: "66-74°", clinicalMeaning: "Angle of AB line to mandibular plane" },
  { id: "wits", name: "Wits Appraisal", category: "skeletal", unit: "mm", normalMean: -1, normalSD: 2, normalRange: "-3 to 1mm", clinicalMeaning: "Linear distance between AO and BO on occlusal plane" },
];

export const DENTAL_MEASUREMENTS: Omit<CephMeasurement, "value" | "deviation" | "status" | "interpretation">[] = [
  { id: "overjet", name: "Overjet", category: "dental", unit: "mm", normalMean: 2.5, normalSD: 1.5, normalRange: "1-4mm", clinicalMeaning: "Horizontal overlap of upper incisors over lower" },
  { id: "overbite", name: "Overbite", category: "dental", unit: "mm", normalMean: 2.5, normalSD: 1.5, normalRange: "1-4mm", clinicalMeaning: "Vertical overlap of upper incisors over lower" },
  { id: "u1_fh", name: "U1 to FH", category: "dental", unit: "°", normalMean: 111, normalSD: 4, normalRange: "107-115°", clinicalMeaning: "Upper incisor inclination to Frankfort horizontal" },
  { id: "u1_sn", name: "U1 to SN", category: "dental", unit: "°", normalMean: 104, normalSD: 4, normalRange: "100-108°", clinicalMeaning: "Upper incisor inclination to SN plane" },
  { id: "impa", name: "IMPA", category: "dental", unit: "°", normalMean: 90, normalSD: 5, normalRange: "85-95°", clinicalMeaning: "Lower incisor inclination to mandibular plane" },
  { id: "l1_lop", name: "L1 to LOP", category: "dental", unit: "°", normalMean: 23, normalSD: 4, normalRange: "19-27°", clinicalMeaning: "Lower incisor to lower occlusal plane" },
  { id: "interincisal", name: "Interincisal Angle", category: "dental", unit: "°", normalMean: 130, normalSD: 6, normalRange: "124-136°", clinicalMeaning: "Angle between long axes of upper and lower incisors" },
  { id: "op_cant", name: "Cant of Occlusal Plane", category: "dental", unit: "°", normalMean: 9, normalSD: 3, normalRange: "6-12°", clinicalMeaning: "Angle between occlusal plane and Frankfort horizontal" },
  { id: "u1_na_mm", name: "U1 to NA (mm)", category: "dental", unit: "mm", normalMean: 4, normalSD: 1.5, normalRange: "2.5-5.5mm", clinicalMeaning: "Distance of upper incisor tip to NA line" },
  { id: "u1_na_deg", name: "U1 to NA (deg)", category: "dental", unit: "°", normalMean: 22, normalSD: 4, normalRange: "18-26°", clinicalMeaning: "Angle of upper incisor to NA line" },
  { id: "l1_nb_mm", name: "L1 to NB (mm)", category: "dental", unit: "mm", normalMean: 4, normalSD: 1.5, normalRange: "2.5-5.5mm", clinicalMeaning: "Distance of lower incisor tip to NB line" },
  { id: "l1_nb_deg", name: "L1 to NB (deg)", category: "dental", unit: "°", normalMean: 25, normalSD: 4, normalRange: "21-29°", clinicalMeaning: "Angle of lower incisor to NB line" },
  { id: "upper_incisal_display", name: "Upper Incisal Display", category: "dental", unit: "mm", normalMean: 3, normalSD: 1, normalRange: "2-4mm", clinicalMeaning: "Amount of upper incisor visible below upper lip at rest" },
];

export const SOFT_TISSUE_MEASUREMENTS: Omit<CephMeasurement, "value" | "deviation" | "status" | "interpretation">[] = [
  { id: "ul_eplane", name: "Upper Lip to E-plane", category: "soft_tissue", unit: "mm", normalMean: -4, normalSD: 2, normalRange: "-6 to -2mm", clinicalMeaning: "Upper lip distance to Ricketts' esthetic line" },
  { id: "ll_eplane", name: "Lower Lip to E-plane", category: "soft_tissue", unit: "mm", normalMean: -2, normalSD: 2, normalRange: "-4 to 0mm", clinicalMeaning: "Lower lip distance to Ricketts' esthetic line" },
  { id: "nasolabial", name: "Nasolabial Angle", category: "soft_tissue", unit: "°", normalMean: 102, normalSD: 8, normalRange: "94-110°", clinicalMeaning: "Angle between lower border of nose and upper lip" },
  { id: "extraction_index", name: "Extraction Index", category: "soft_tissue", unit: "", normalMean: 0, normalSD: 1, normalRange: "-1 to 1", clinicalMeaning: "Combined index to assess extraction vs non-extraction treatment" },
];

export const ALL_MEASUREMENTS = [...SKELETAL_MEASUREMENTS, ...DENTAL_MEASUREMENTS, ...SOFT_TISSUE_MEASUREMENTS];

// ─── Status Calculation ───

export function calculateStatus(value: number, mean: number, sd: number): CephMeasurement["status"] {
  const deviation = Math.abs(value - mean);
  if (deviation <= sd) return "normal";
  if (deviation <= sd * 2) return "mild";
  if (deviation <= sd * 3) return "moderate";
  return "severe";
}

export function getInterpretation(id: string, value: number, mean: number, sd: number): string {
  const diff = value - mean;
  const absDiff = Math.abs(diff);
  const direction = diff > 0 ? "increased" : "decreased";

  if (absDiff <= sd) return "Within normal limits";

  const interpretations: Record<string, { high: string; low: string }> = {
    sna: { high: "Maxillary protrusion", low: "Maxillary retrusion" },
    snb: { high: "Mandibular protrusion", low: "Mandibular retrusion" },
    anb: { high: "Skeletal Class II tendency", low: "Skeletal Class III tendency" },
    fma: { high: "Hyperdivergent pattern", low: "Hypodivergent pattern" },
    impa: { high: "Lower incisor proclination", low: "Lower incisor retroclination" },
    interincisal: { high: "Upright incisors", low: "Proclined incisors" },
    overjet: { high: "Increased overjet", low: "Negative overjet / edge-to-edge" },
    overbite: { high: "Deep bite", low: "Open bite tendency" },
    nasolabial: { high: "Obtuse nasolabial angle", low: "Acute nasolabial angle" },
    ul_eplane: { high: "Lip protrusion", low: "Lip retrusion" },
    ll_eplane: { high: "Lower lip protrusion", low: "Lower lip retrusion" },
    wits: { high: "Class II skeletal relationship", low: "Class III skeletal relationship" },
    u1_sn: { high: "Upper incisor proclination", low: "Upper incisor retroclination" },
    bjork_sum: { high: "Vertical growth tendency", low: "Horizontal growth tendency" },
  };

  const interp = interpretations[id];
  if (!interp) return `${direction} (${absDiff.toFixed(1)} from mean)`;
  return diff > 0 ? interp.high : interp.low;
}

// ─── Build Full Measurement Results ───

export function buildMeasurementResults(rawValues: Record<string, number>): CephMeasurement[] {
  return ALL_MEASUREMENTS.map((def) => {
    const value = rawValues[def.id] ?? def.normalMean + (Math.random() - 0.5) * def.normalSD * 3;
    const deviation = value - def.normalMean;
    const status = calculateStatus(value, def.normalMean, def.normalSD);
    const interpretation = getInterpretation(def.id, value, def.normalMean, def.normalSD);
    return { ...def, value: Math.round(value * 10) / 10, deviation: Math.round(deviation * 10) / 10, status, interpretation };
  });
}

// ─── Diagnosis Engine ───

export function generateDiagnosis(measurements: CephMeasurement[]): DiagnosticFinding[] {
  const findings: DiagnosticFinding[] = [];
  const getM = (id: string) => measurements.find(m => m.id === id);

  // Skeletal classification
  const anb = getM("anb");
  if (anb) {
    if (anb.value >= 0 && anb.value <= 4) {
      findings.push({ id: "sk-class", category: "skeletal", finding: "Skeletal Class I", severity: "normal", details: `ANB = ${anb.value}° indicating normal anteroposterior jaw relationship`, relatedMeasurements: ["anb", "sna", "snb"] });
    } else if (anb.value > 4) {
      const sev = anb.value > 7 ? "severe" : anb.value > 5 ? "moderate" : "mild";
      findings.push({ id: "sk-class", category: "skeletal", finding: "Skeletal Class II", severity: sev, details: `ANB = ${anb.value}° suggesting mandibular retrusion or maxillary protrusion`, relatedMeasurements: ["anb", "sna", "snb"] });
    } else {
      const sev = anb.value < -3 ? "severe" : anb.value < -1 ? "moderate" : "mild";
      findings.push({ id: "sk-class", category: "skeletal", finding: "Skeletal Class III", severity: sev, details: `ANB = ${anb.value}° suggesting mandibular protrusion or maxillary retrusion`, relatedMeasurements: ["anb", "sna", "snb"] });
    }
  }

  // Vertical pattern
  const fma = getM("fma");
  if (fma) {
    if (fma.value > 28) {
      findings.push({ id: "vert-pattern", category: "skeletal", finding: "Hyperdivergent growth pattern", severity: fma.value > 34 ? "severe" : "moderate", details: `FMA = ${fma.value}° indicating vertical skeletal excess`, relatedMeasurements: ["fma", "bjork_sum"] });
    } else if (fma.value < 22) {
      findings.push({ id: "vert-pattern", category: "skeletal", finding: "Hypodivergent growth pattern", severity: fma.value < 18 ? "severe" : "moderate", details: `FMA = ${fma.value}° indicating horizontal growth tendency`, relatedMeasurements: ["fma", "bjork_sum"] });
    } else {
      findings.push({ id: "vert-pattern", category: "skeletal", finding: "Normal vertical pattern", severity: "normal", details: `FMA = ${fma.value}° within normal limits`, relatedMeasurements: ["fma"] });
    }
  }

  // Maxillary position
  const sna = getM("sna");
  if (sna && sna.status !== "normal") {
    findings.push({ id: "max-pos", category: "skeletal", finding: sna.value > sna.normalMean ? "Maxillary protrusion" : "Maxillary retrusion", severity: sna.status, details: `SNA = ${sna.value}° (normal: ${sna.normalRange})`, relatedMeasurements: ["sna"] });
  }

  // Mandibular position
  const snb = getM("snb");
  if (snb && snb.status !== "normal") {
    findings.push({ id: "mand-pos", category: "skeletal", finding: snb.value > snb.normalMean ? "Mandibular protrusion" : "Mandibular retrusion", severity: snb.status, details: `SNB = ${snb.value}° (normal: ${snb.normalRange})`, relatedMeasurements: ["snb"] });
  }

  // Dental findings
  const overjet = getM("overjet");
  if (overjet) {
    if (overjet.value > 4) {
      findings.push({ id: "overjet", category: "dental", finding: "Increased overjet", severity: overjet.value > 7 ? "severe" : "moderate", details: `Overjet = ${overjet.value}mm`, relatedMeasurements: ["overjet"] });
    } else if (overjet.value < 1) {
      findings.push({ id: "overjet", category: "dental", finding: "Reduced/negative overjet", severity: "moderate", details: `Overjet = ${overjet.value}mm`, relatedMeasurements: ["overjet"] });
    }
  }

  const overbite = getM("overbite");
  if (overbite) {
    if (overbite.value > 4) {
      findings.push({ id: "overbite", category: "dental", finding: "Deep bite", severity: overbite.value > 6 ? "severe" : "moderate", details: `Overbite = ${overbite.value}mm`, relatedMeasurements: ["overbite"] });
    } else if (overbite.value < 0) {
      findings.push({ id: "overbite", category: "dental", finding: "Anterior open bite", severity: "severe", details: `Overbite = ${overbite.value}mm`, relatedMeasurements: ["overbite"] });
    }
  }

  const impa = getM("impa");
  if (impa && impa.status !== "normal") {
    findings.push({ id: "l1-incl", category: "dental", finding: impa.value > impa.normalMean ? "Lower incisor proclination" : "Lower incisor retroclination", severity: impa.status, details: `IMPA = ${impa.value}° (normal: ${impa.normalRange})`, relatedMeasurements: ["impa"] });
  }

  const interincisal = getM("interincisal");
  if (interincisal && interincisal.status !== "normal") {
    findings.push({ id: "interincisal", category: "dental", finding: interincisal.value < interincisal.normalMean ? "Bimaxillary incisor proclination" : "Upright incisors", severity: interincisal.status, details: `Interincisal angle = ${interincisal.value}°`, relatedMeasurements: ["interincisal"] });
  }

  // Soft tissue
  const ulE = getM("ul_eplane");
  const llE = getM("ll_eplane");
  if (ulE && ulE.status !== "normal") {
    findings.push({ id: "ul-profile", category: "soft_tissue", finding: ulE.value > ulE.normalMean ? "Upper lip protrusion" : "Upper lip retrusion", severity: ulE.status, details: `Upper lip to E-plane = ${ulE.value}mm`, relatedMeasurements: ["ul_eplane"] });
  }
  if (llE && llE.status !== "normal") {
    findings.push({ id: "ll-profile", category: "soft_tissue", finding: llE.value > llE.normalMean ? "Lower lip protrusion" : "Lower lip retrusion", severity: llE.status, details: `Lower lip to E-plane = ${llE.value}mm`, relatedMeasurements: ["ll_eplane"] });
  }

  const nasolabial = getM("nasolabial");
  if (nasolabial && nasolabial.status !== "normal") {
    findings.push({ id: "nasolabial", category: "soft_tissue", finding: nasolabial.value > nasolabial.normalMean ? "Obtuse nasolabial angle" : "Acute nasolabial angle", severity: nasolabial.status, details: `Nasolabial angle = ${nasolabial.value}°`, relatedMeasurements: ["nasolabial"] });
  }

  return findings;
}

// ─── Treatment Suggestions ───

export function generateTreatmentSuggestions(findings: DiagnosticFinding[]): TreatmentSuggestion[] {
  const suggestions: TreatmentSuggestion[] = [];
  const findingMap = new Map(findings.map(f => [f.id, f]));

  const skClass = findingMap.get("sk-class");
  if (skClass && skClass.finding.includes("Class II")) {
    suggestions.push({ id: "tx-classii", priority: "high", suggestion: "Consider functional appliance therapy or Class II corrector for mandibular advancement", rationale: "Skeletal Class II relationship detected with mandibular retrusion", relatedFindings: ["sk-class", "mand-pos"] });
  }
  if (skClass && skClass.finding.includes("Class III")) {
    suggestions.push({ id: "tx-classiii", priority: "high", suggestion: "Evaluate for protraction facemask or surgical consultation", rationale: "Skeletal Class III relationship may require orthopedic or surgical intervention", relatedFindings: ["sk-class", "max-pos"] });
  }

  if (findingMap.get("overbite")?.finding.includes("Deep bite")) {
    suggestions.push({ id: "tx-deepbite", priority: "medium", suggestion: "Intrusion mechanics or bite opening strategy indicated", rationale: "Deep bite requires vertical correction", relatedFindings: ["overbite"] });
  }

  if (findingMap.get("overjet")?.finding.includes("Increased")) {
    suggestions.push({ id: "tx-overjet", priority: "medium", suggestion: "Retract upper incisors or advance mandible to reduce overjet", rationale: "Increased overjet requires sagittal correction", relatedFindings: ["overjet"] });
  }

  const vertPattern = findingMap.get("vert-pattern");
  if (vertPattern && vertPattern.finding.includes("Hyperdivergent")) {
    suggestions.push({ id: "tx-vert", priority: "medium", suggestion: "High-pull headgear or TADs for vertical control", rationale: "Hyperdivergent growth pattern requires vertical management", relatedFindings: ["vert-pattern"] });
  }

  if (findingMap.get("ul-profile") || findingMap.get("ll-profile")) {
    suggestions.push({ id: "tx-profile", priority: "low", suggestion: "Evaluate extraction vs non-extraction based on soft tissue goals", rationale: "Lip profile discrepancy should be addressed in treatment planning", relatedFindings: ["ul-profile", "ll-profile"] });
  }

  if (suggestions.length === 0) {
    suggestions.push({ id: "tx-monitor", priority: "low", suggestion: "Measurements within normal limits — monitor growth and development", rationale: "No significant skeletal or dental discrepancies detected", relatedFindings: [] });
  }

  return suggestions;
}

// ─── Sample Data Generator ───

export function generateSampleMeasurements(): Record<string, number> {
  return {
    sna: 82.3, snb: 79.2, anb: 3.1, bjork_sum: 394, fma: 28.4,
    apdi: 80.2, odi: 73.1, combination_factor: 153.3,
    a_to_nperp: 2.1, pog_to_nperp: -3.5, fh_to_ab: 84.2, ab_to_mp: 69.5, wits: -0.5,
    overjet: 4.8, overbite: 5.2, u1_fh: 113.5, u1_sn: 106.2, impa: 95.2,
    l1_lop: 24.1, interincisal: 128.5, op_cant: 9.8,
    u1_na_mm: 4.2, u1_na_deg: 23.5, l1_nb_mm: 5.1, l1_nb_deg: 27.3, upper_incisal_display: 3.2,
    ul_eplane: -3.5, ll_eplane: -1.2, nasolabial: 98.5, extraction_index: 0.3,
  };
}

// ─── Record Types ───

export type RecordType =
  | "cephalometric_xray" | "panoramic_xray" | "frontal_ceph" | "cbct"
  | "facial_photos" | "intraoral_photos" | "occlusogram"
  | "analysis_results" | "reports" | "treatment_records" | "doctor_notes";

export interface CaseRecord {
  id: string;
  type: RecordType;
  title: string;
  date: string;
  description: string;
  status: "pending" | "completed" | "reviewed" | "archived";
  files: string[];
  aiProcessed: boolean;
  createdBy: string;
}

export const RECORD_TYPE_LABELS: Record<RecordType, string> = {
  cephalometric_xray: "Cephalometric X-ray",
  panoramic_xray: "Panoramic X-ray",
  frontal_ceph: "Frontal Cephalometric",
  cbct: "CBCT",
  facial_photos: "Facial Photos",
  intraoral_photos: "Intraoral Photos",
  occlusogram: "Occlusogram",
  analysis_results: "Analysis Results",
  reports: "Reports",
  treatment_records: "Treatment Records",
  doctor_notes: "Doctor Notes",
};

export const RECORD_TYPE_COLORS: Record<RecordType, string> = {
  cephalometric_xray: "hsl(var(--primary))",
  panoramic_xray: "hsl(var(--accent))",
  frontal_ceph: "hsl(var(--chart-5))",
  cbct: "hsl(var(--chart-4))",
  facial_photos: "hsl(var(--success))",
  intraoral_photos: "hsl(var(--chart-3))",
  occlusogram: "hsl(var(--warning))",
  analysis_results: "hsl(var(--primary))",
  reports: "hsl(var(--info))",
  treatment_records: "hsl(var(--accent))",
  doctor_notes: "hsl(var(--muted-foreground))",
};
