/**
 * ═══════════════════════════════════════════════════════════════
 * CEPHALOMETRIC MATH ENGINE
 * ═══════════════════════════════════════════════════════════════
 *
 * Pure geometric computation library for cephalometric analysis.
 * All calculations derived from landmark (x, y) coordinates.
 *
 * Architecture:
 *   1. Point2D — basic coordinate type
 *   2. Geometry primitives — angle, distance, projection, perpendicular
 *   3. LandmarkSet — typed landmark dictionary
 *   4. MeasurementRule — declarative rule binding landmarks → formula
 *   5. computeAllMeasurements() — evaluates every rule from a LandmarkSet
 *   6. Jarabak + composite ratios
 *   7. Recalculation support via pure functions (call again after edits)
 */

// ──────────────────────────────────────────────────────────────
// 1. BASIC TYPES
// ──────────────────────────────────────────────────────────────

export interface Point2D {
  x: number;
  y: number;
}

/** Canonical landmark abbreviations used throughout the engine */
export type LandmarkId =
  | "S" | "N" | "Or" | "Po" | "A" | "B" | "Pg" | "Gn" | "Me"
  | "Go" | "Ar" | "ANS" | "PNS"
  | "U1T" | "U1R" | "L1T" | "L1R"
  | "UL" | "LL" | "Prn" | "Sn" | "Ls" | "Li" | "Stms" | "Stmi"
  | "Pog'" | "Gn'" | "Me'"
  | "Ba" | "Pt" | "Xi" | "Dc" | "Cf"
  | "ENa" | "Pm";  // soft-tissue / extra points

export type LandmarkSet = Partial<Record<LandmarkId, Point2D>>;

// ──────────────────────────────────────────────────────────────
// 2. GEOMETRY PRIMITIVES
// ──────────────────────────────────────────────────────────────

/** Euclidean distance between two points */
export function distance(a: Point2D, b: Point2D): number {
  return Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2);
}

/** Angle in degrees of vector from a→b relative to positive X axis */
export function vectorAngleDeg(a: Point2D, b: Point2D): number {
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
}

/**
 * Interior angle at vertex B formed by rays B→A and B→C (always positive, 0-360).
 * Returns the smaller angle (0-180) unless `reflex` is true.
 */
export function angleDeg(a: Point2D, vertex: Point2D, c: Point2D): number {
  const v1x = a.x - vertex.x;
  const v1y = a.y - vertex.y;
  const v2x = c.x - vertex.x;
  const v2y = c.y - vertex.y;
  const dot = v1x * v2x + v1y * v2y;
  const cross = v1x * v2y - v1y * v2x;
  let angle = (Math.atan2(Math.abs(cross), dot) * 180) / Math.PI;
  return angle;
}

/**
 * Signed angle between two lines defined by (a1→a2) and (b1→b2).
 * Always returns 0–180°.
 */
export function lineAngleDeg(a1: Point2D, a2: Point2D, b1: Point2D, b2: Point2D): number {
  const dAx = a2.x - a1.x;
  const dAy = a2.y - a1.y;
  const dBx = b2.x - b1.x;
  const dBy = b2.y - b1.y;
  const dot = dAx * dBx + dAy * dBy;
  const magA = Math.sqrt(dAx ** 2 + dAy ** 2);
  const magB = Math.sqrt(dBx ** 2 + dBy ** 2);
  if (magA === 0 || magB === 0) return 0;
  let cos = dot / (magA * magB);
  cos = Math.max(-1, Math.min(1, cos));
  return (Math.acos(cos) * 180) / Math.PI;
}

/**
 * Perpendicular distance from point P to line defined by A→B.
 * Positive = P is to the LEFT of A→B, Negative = RIGHT.
 */
export function perpendicularDistance(p: Point2D, lineA: Point2D, lineB: Point2D): number {
  const dx = lineB.x - lineA.x;
  const dy = lineB.y - lineA.y;
  const mag = Math.sqrt(dx ** 2 + dy ** 2);
  if (mag === 0) return distance(p, lineA);
  return ((p.x - lineA.x) * dy - (p.y - lineA.y) * dx) / mag;
}

/**
 * Project point P onto line A→B, return the projected point.
 */
export function projectOntoLine(p: Point2D, lineA: Point2D, lineB: Point2D): Point2D {
  const dx = lineB.x - lineA.x;
  const dy = lineB.y - lineA.y;
  const mag2 = dx ** 2 + dy ** 2;
  if (mag2 === 0) return { ...lineA };
  const t = ((p.x - lineA.x) * dx + (p.y - lineA.y) * dy) / mag2;
  return { x: lineA.x + t * dx, y: lineA.y + t * dy };
}

/**
 * Midpoint of two points.
 */
export function midpoint(a: Point2D, b: Point2D): Point2D {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Construct a perpendicular line at point P on line A→B.
 * Returns a second point that is `len` units along the perpendicular.
 */
export function perpendicularAt(p: Point2D, lineA: Point2D, lineB: Point2D, len = 100): Point2D {
  const dx = lineB.x - lineA.x;
  const dy = lineB.y - lineA.y;
  const mag = Math.sqrt(dx ** 2 + dy ** 2);
  if (mag === 0) return { x: p.x, y: p.y + len };
  // perpendicular direction: rotate 90° CCW
  return { x: p.x + (-dy / mag) * len, y: p.y + (dx / mag) * len };
}

// ──────────────────────────────────────────────────────────────
// 3. MEASUREMENT RULE SYSTEM
// ──────────────────────────────────────────────────────────────

export interface MeasurementRule {
  id: string;
  name: string;
  category: "skeletal" | "dental" | "soft_tissue";
  unit: string;
  /** Landmarks required to compute this measurement */
  requires: LandmarkId[];
  /** Pure computation function — returns computed value or null if landmarks missing */
  compute: (lm: LandmarkSet) => number | null;
  normalMean: number;
  normalSD: number;
  normalRange: string;
  clinicalMeaning: string;
}

// Helper to safely get a landmark
function get(lm: LandmarkSet, id: LandmarkId): Point2D | undefined {
  return lm[id];
}

// ──────────────────────────────────────────────────────────────
// 4. ALL MEASUREMENT RULES
// ──────────────────────────────────────────────────────────────

export const MEASUREMENT_RULES: MeasurementRule[] = [
  // ═══ SKELETAL ═══
  {
    id: "sna", name: "SNA", category: "skeletal", unit: "°",
    requires: ["S", "N", "A"],
    compute: (lm) => {
      const s = get(lm, "S"), n = get(lm, "N"), a = get(lm, "A");
      if (!s || !n || !a) return null;
      return angleDeg(s, n, a);
    },
    normalMean: 82, normalSD: 2, normalRange: "80-84°",
    clinicalMeaning: "Anteroposterior position of maxilla relative to cranial base",
  },
  {
    id: "snb", name: "SNB", category: "skeletal", unit: "°",
    requires: ["S", "N", "B"],
    compute: (lm) => {
      const s = get(lm, "S"), n = get(lm, "N"), b = get(lm, "B");
      if (!s || !n || !b) return null;
      return angleDeg(s, n, b);
    },
    normalMean: 80, normalSD: 2, normalRange: "78-82°",
    clinicalMeaning: "Anteroposterior position of mandible relative to cranial base",
  },
  {
    id: "anb", name: "ANB", category: "skeletal", unit: "°",
    requires: ["S", "N", "A", "B"],
    compute: (lm) => {
      const s = get(lm, "S"), n = get(lm, "N"), a = get(lm, "A"), b = get(lm, "B");
      if (!s || !n || !a || !b) return null;
      return angleDeg(s, n, a) - angleDeg(s, n, b);
    },
    normalMean: 2, normalSD: 2, normalRange: "0-4°",
    clinicalMeaning: "Skeletal relationship between maxilla and mandible",
  },
  {
    id: "saddle_angle", name: "Saddle Angle (N-S-Ar)", category: "skeletal", unit: "°",
    requires: ["N", "S", "Ar"],
    compute: (lm) => {
      const n = get(lm, "N"), s = get(lm, "S"), ar = get(lm, "Ar");
      if (!n || !s || !ar) return null;
      return angleDeg(n, s, ar);
    },
    normalMean: 123, normalSD: 5, normalRange: "118-128°",
    clinicalMeaning: "Angle at sella between anterior and posterior cranial base",
  },
  {
    id: "articular_angle", name: "Articular Angle (S-Ar-Go)", category: "skeletal", unit: "°",
    requires: ["S", "Ar", "Go"],
    compute: (lm) => {
      const s = get(lm, "S"), ar = get(lm, "Ar"), go = get(lm, "Go");
      if (!s || !ar || !go) return null;
      return angleDeg(s, ar, go);
    },
    normalMean: 143, normalSD: 6, normalRange: "137-149°",
    clinicalMeaning: "Angle at articulare between cranial base and ramus",
  },
  {
    id: "gonial_angle", name: "Gonial Angle (Ar-Go-Me)", category: "skeletal", unit: "°",
    requires: ["Ar", "Go", "Me"],
    compute: (lm) => {
      const ar = get(lm, "Ar"), go = get(lm, "Go"), me = get(lm, "Me");
      if (!ar || !go || !me) return null;
      return angleDeg(ar, go, me);
    },
    normalMean: 130, normalSD: 7, normalRange: "123-137°",
    clinicalMeaning: "Angle at gonion — mandibular morphology indicator",
  },
  {
    id: "bjork_sum", name: "Bjork Sum", category: "skeletal", unit: "°",
    requires: ["N", "S", "Ar", "Go", "Me"],
    compute: (lm) => {
      const n = get(lm, "N"), s = get(lm, "S"), ar = get(lm, "Ar"), go = get(lm, "Go"), me = get(lm, "Me");
      if (!n || !s || !ar || !go || !me) return null;
      const saddle = angleDeg(n, s, ar);
      const articular = angleDeg(s, ar, go);
      const gonial = angleDeg(ar, go, me);
      return saddle + articular + gonial;
    },
    normalMean: 396, normalSD: 6, normalRange: "390-402°",
    clinicalMeaning: "Sum of saddle, articular, and gonial angles — growth pattern indicator",
  },
  {
    id: "jarabak_ratio", name: "Jarabak Ratio", category: "skeletal", unit: "%",
    requires: ["S", "Go", "N", "Me"],
    compute: (lm) => {
      const s = get(lm, "S"), go = get(lm, "Go"), n = get(lm, "N"), me = get(lm, "Me");
      if (!s || !go || !n || !me) return null;
      const posteriorFH = distance(s, go);
      const anteriorFH = distance(n, me);
      if (anteriorFH === 0) return null;
      return (posteriorFH / anteriorFH) * 100;
    },
    normalMean: 63, normalSD: 2, normalRange: "62-65%",
    clinicalMeaning: "Posterior/anterior facial height ratio — vertical growth direction",
  },
  {
    id: "fma", name: "FMA (FH-MP)", category: "skeletal", unit: "°",
    requires: ["Po", "Or", "Go", "Me"],
    compute: (lm) => {
      const po = get(lm, "Po"), or = get(lm, "Or"), go = get(lm, "Go"), me = get(lm, "Me");
      if (!po || !or || !go || !me) return null;
      return lineAngleDeg(po, or, go, me);
    },
    normalMean: 25, normalSD: 3, normalRange: "22-28°",
    clinicalMeaning: "Mandibular plane angle to Frankfort horizontal — vertical dimension",
  },
  {
    id: "sn_mp", name: "SN-MP", category: "skeletal", unit: "°",
    requires: ["S", "N", "Go", "Me"],
    compute: (lm) => {
      const s = get(lm, "S"), n = get(lm, "N"), go = get(lm, "Go"), me = get(lm, "Me");
      if (!s || !n || !go || !me) return null;
      return lineAngleDeg(s, n, go, me);
    },
    normalMean: 32, normalSD: 5, normalRange: "27-37°",
    clinicalMeaning: "SN plane to mandibular plane angle — vertical pattern",
  },
  {
    id: "y_axis", name: "Y-Axis (S-Gn to FH)", category: "skeletal", unit: "°",
    requires: ["S", "Gn", "Po", "Or"],
    compute: (lm) => {
      const s = get(lm, "S"), gn = get(lm, "Gn"), po = get(lm, "Po"), or = get(lm, "Or");
      if (!s || !gn || !po || !or) return null;
      return lineAngleDeg(s, gn, po, or);
    },
    normalMean: 59, normalSD: 4, normalRange: "55-63°",
    clinicalMeaning: "Growth direction of the mandible relative to cranial base",
  },
  {
    id: "facial_angle", name: "Facial Angle (FH-NPg)", category: "skeletal", unit: "°",
    requires: ["Po", "Or", "N", "Pg"],
    compute: (lm) => {
      const po = get(lm, "Po"), or = get(lm, "Or"), n = get(lm, "N"), pg = get(lm, "Pg");
      if (!po || !or || !n || !pg) return null;
      return lineAngleDeg(po, or, n, pg);
    },
    normalMean: 87, normalSD: 3, normalRange: "84-90°",
    clinicalMeaning: "Ricketts facial angle — anteroposterior chin position",
  },
  {
    id: "a_to_nperp", name: "A to N-perp", category: "skeletal", unit: "mm",
    requires: ["A", "N", "Po", "Or"],
    compute: (lm) => {
      const a = get(lm, "A"), n = get(lm, "N"), po = get(lm, "Po"), or = get(lm, "Or");
      if (!a || !n || !po || !or) return null;
      // N-perp is a line through N perpendicular to FH
      const perpEnd = perpendicularAt(n, po, or);
      return perpendicularDistance(a, n, perpEnd);
    },
    normalMean: 1, normalSD: 3, normalRange: "-2 to 4mm",
    clinicalMeaning: "Distance of A point to nasion perpendicular line",
  },
  {
    id: "pog_to_nperp", name: "Pog to N-perp", category: "skeletal", unit: "mm",
    requires: ["Pg", "N", "Po", "Or"],
    compute: (lm) => {
      const pg = get(lm, "Pg"), n = get(lm, "N"), po = get(lm, "Po"), or = get(lm, "Or");
      if (!pg || !n || !po || !or) return null;
      const perpEnd = perpendicularAt(n, po, or);
      return perpendicularDistance(pg, n, perpEnd);
    },
    normalMean: -2, normalSD: 4, normalRange: "-6 to 2mm",
    clinicalMeaning: "Distance of pogonion to nasion perpendicular line",
  },
  {
    id: "wits", name: "Wits Appraisal", category: "skeletal", unit: "mm",
    requires: ["A", "B", "U1T", "L1T"],
    compute: (lm) => {
      // Wits: project A and B onto the functional occlusal plane (U1T→L1T approximation)
      const a = get(lm, "A"), b = get(lm, "B"), u1 = get(lm, "U1T"), l1 = get(lm, "L1T");
      if (!a || !b || !u1 || !l1) return null;
      const opA = midpoint(u1, l1);    // occlusal plane approximate origin
      const opDir: Point2D = { x: l1.x - u1.x, y: l1.y - u1.y }; // direction
      const opEnd: Point2D = { x: opA.x + opDir.x, y: opA.y + opDir.y };
      const ao = projectOntoLine(a, opA, opEnd);
      const bo = projectOntoLine(b, opA, opEnd);
      // signed distance AO to BO along occlusal plane direction
      const mag = Math.sqrt(opDir.x ** 2 + opDir.y ** 2);
      if (mag === 0) return null;
      const dirX = opDir.x / mag;
      const dirY = opDir.y / mag;
      const aoProj = (ao.x - opA.x) * dirX + (ao.y - opA.y) * dirY;
      const boProj = (bo.x - opA.x) * dirX + (bo.y - opA.y) * dirY;
      return aoProj - boProj;
    },
    normalMean: -1, normalSD: 2, normalRange: "-3 to 1mm",
    clinicalMeaning: "Linear distance between AO and BO on occlusal plane",
  },
  {
    id: "anterior_fh", name: "Anterior Facial Height (N-Me)", category: "skeletal", unit: "mm",
    requires: ["N", "Me"],
    compute: (lm) => {
      const n = get(lm, "N"), me = get(lm, "Me");
      if (!n || !me) return null;
      return distance(n, me);
    },
    normalMean: 120, normalSD: 6, normalRange: "114-126mm",
    clinicalMeaning: "Total anterior vertical dimension of the face",
  },
  {
    id: "posterior_fh", name: "Posterior Facial Height (S-Go)", category: "skeletal", unit: "mm",
    requires: ["S", "Go"],
    compute: (lm) => {
      const s = get(lm, "S"), go = get(lm, "Go");
      if (!s || !go) return null;
      return distance(s, go);
    },
    normalMean: 76, normalSD: 5, normalRange: "71-81mm",
    clinicalMeaning: "Posterior vertical dimension — ramus height",
  },
  {
    id: "fh_to_ab", name: "FH to AB", category: "skeletal", unit: "°",
    requires: ["Po", "Or", "A", "B"],
    compute: (lm) => {
      const po = get(lm, "Po"), or = get(lm, "Or"), a = get(lm, "A"), b = get(lm, "B");
      if (!po || !or || !a || !b) return null;
      return lineAngleDeg(po, or, a, b);
    },
    normalMean: 85, normalSD: 3, normalRange: "82-88°",
    clinicalMeaning: "Angle of AB line to Frankfort horizontal",
  },
  {
    id: "ab_to_mp", name: "AB to Mandibular Plane", category: "skeletal", unit: "°",
    requires: ["A", "B", "Go", "Me"],
    compute: (lm) => {
      const a = get(lm, "A"), b = get(lm, "B"), go = get(lm, "Go"), me = get(lm, "Me");
      if (!a || !b || !go || !me) return null;
      return lineAngleDeg(a, b, go, me);
    },
    normalMean: 70, normalSD: 4, normalRange: "66-74°",
    clinicalMeaning: "Angle of AB line to mandibular plane",
  },
  {
    id: "palatal_plane_angle", name: "Palatal Plane to SN", category: "skeletal", unit: "°",
    requires: ["ANS", "PNS", "S", "N"],
    compute: (lm) => {
      const ans = get(lm, "ANS"), pns = get(lm, "PNS"), s = get(lm, "S"), n = get(lm, "N");
      if (!ans || !pns || !s || !n) return null;
      return lineAngleDeg(ans, pns, s, n);
    },
    normalMean: 8, normalSD: 3, normalRange: "5-11°",
    clinicalMeaning: "Inclination of the palatal plane to SN line",
  },

  // ═══ DENTAL ═══
  {
    id: "u1_sn", name: "U1 to SN", category: "dental", unit: "°",
    requires: ["U1T", "U1R", "S", "N"],
    compute: (lm) => {
      const u1t = get(lm, "U1T"), u1r = get(lm, "U1R"), s = get(lm, "S"), n = get(lm, "N");
      if (!u1t || !u1r || !s || !n) return null;
      return lineAngleDeg(u1r, u1t, s, n);
    },
    normalMean: 104, normalSD: 4, normalRange: "100-108°",
    clinicalMeaning: "Upper incisor inclination to SN plane",
  },
  {
    id: "u1_fh", name: "U1 to FH", category: "dental", unit: "°",
    requires: ["U1T", "U1R", "Po", "Or"],
    compute: (lm) => {
      const u1t = get(lm, "U1T"), u1r = get(lm, "U1R"), po = get(lm, "Po"), or = get(lm, "Or");
      if (!u1t || !u1r || !po || !or) return null;
      return lineAngleDeg(u1r, u1t, po, or);
    },
    normalMean: 111, normalSD: 4, normalRange: "107-115°",
    clinicalMeaning: "Upper incisor inclination to Frankfort horizontal",
  },
  {
    id: "impa", name: "IMPA", category: "dental", unit: "°",
    requires: ["L1T", "L1R", "Go", "Me"],
    compute: (lm) => {
      const l1t = get(lm, "L1T"), l1r = get(lm, "L1R"), go = get(lm, "Go"), me = get(lm, "Me");
      if (!l1t || !l1r || !go || !me) return null;
      return lineAngleDeg(l1r, l1t, go, me);
    },
    normalMean: 90, normalSD: 5, normalRange: "85-95°",
    clinicalMeaning: "Lower incisor inclination to mandibular plane",
  },
  {
    id: "interincisal", name: "Interincisal Angle", category: "dental", unit: "°",
    requires: ["U1T", "U1R", "L1T", "L1R"],
    compute: (lm) => {
      const u1t = get(lm, "U1T"), u1r = get(lm, "U1R"), l1t = get(lm, "L1T"), l1r = get(lm, "L1R");
      if (!u1t || !u1r || !l1t || !l1r) return null;
      return lineAngleDeg(u1r, u1t, l1r, l1t);
    },
    normalMean: 130, normalSD: 6, normalRange: "124-136°",
    clinicalMeaning: "Angle between long axes of upper and lower incisors",
  },
  {
    id: "u1_na_deg", name: "U1 to NA (deg)", category: "dental", unit: "°",
    requires: ["U1T", "U1R", "N", "A"],
    compute: (lm) => {
      const u1t = get(lm, "U1T"), u1r = get(lm, "U1R"), n = get(lm, "N"), a = get(lm, "A");
      if (!u1t || !u1r || !n || !a) return null;
      return lineAngleDeg(u1r, u1t, n, a);
    },
    normalMean: 22, normalSD: 4, normalRange: "18-26°",
    clinicalMeaning: "Angle of upper incisor to NA line",
  },
  {
    id: "u1_na_mm", name: "U1 to NA (mm)", category: "dental", unit: "mm",
    requires: ["U1T", "N", "A"],
    compute: (lm) => {
      const u1t = get(lm, "U1T"), n = get(lm, "N"), a = get(lm, "A");
      if (!u1t || !n || !a) return null;
      return Math.abs(perpendicularDistance(u1t, n, a));
    },
    normalMean: 4, normalSD: 1.5, normalRange: "2.5-5.5mm",
    clinicalMeaning: "Distance of upper incisor tip to NA line",
  },
  {
    id: "l1_nb_deg", name: "L1 to NB (deg)", category: "dental", unit: "°",
    requires: ["L1T", "L1R", "N", "B"],
    compute: (lm) => {
      const l1t = get(lm, "L1T"), l1r = get(lm, "L1R"), n = get(lm, "N"), b = get(lm, "B");
      if (!l1t || !l1r || !n || !b) return null;
      return lineAngleDeg(l1r, l1t, n, b);
    },
    normalMean: 25, normalSD: 4, normalRange: "21-29°",
    clinicalMeaning: "Angle of lower incisor to NB line",
  },
  {
    id: "l1_nb_mm", name: "L1 to NB (mm)", category: "dental", unit: "mm",
    requires: ["L1T", "N", "B"],
    compute: (lm) => {
      const l1t = get(lm, "L1T"), n = get(lm, "N"), b = get(lm, "B");
      if (!l1t || !n || !b) return null;
      return Math.abs(perpendicularDistance(l1t, n, b));
    },
    normalMean: 4, normalSD: 1.5, normalRange: "2.5-5.5mm",
    clinicalMeaning: "Distance of lower incisor tip to NB line",
  },
  {
    id: "overjet", name: "Overjet", category: "dental", unit: "mm",
    requires: ["U1T", "L1T"],
    compute: (lm) => {
      const u1t = get(lm, "U1T"), l1t = get(lm, "L1T");
      if (!u1t || !l1t) return null;
      return u1t.x - l1t.x; // horizontal difference (positive = normal overjet)
    },
    normalMean: 2.5, normalSD: 1.5, normalRange: "1-4mm",
    clinicalMeaning: "Horizontal overlap of upper incisors over lower",
  },
  {
    id: "overbite", name: "Overbite", category: "dental", unit: "mm",
    requires: ["U1T", "L1T"],
    compute: (lm) => {
      const u1t = get(lm, "U1T"), l1t = get(lm, "L1T");
      if (!u1t || !l1t) return null;
      return l1t.y - u1t.y; // vertical: positive = deep bite (in screen coords, lower y = higher)
    },
    normalMean: 2.5, normalSD: 1.5, normalRange: "1-4mm",
    clinicalMeaning: "Vertical overlap of upper incisors over lower",
  },
  {
    id: "op_cant", name: "Cant of Occlusal Plane", category: "dental", unit: "°",
    requires: ["U1T", "L1T", "Po", "Or"],
    compute: (lm) => {
      const u1t = get(lm, "U1T"), l1t = get(lm, "L1T"), po = get(lm, "Po"), or = get(lm, "Or");
      if (!u1t || !l1t || !po || !or) return null;
      // OP is roughly the bisector between U1T and L1T tips
      return lineAngleDeg(u1t, l1t, po, or);
    },
    normalMean: 9, normalSD: 3, normalRange: "6-12°",
    clinicalMeaning: "Angle between occlusal plane and Frankfort horizontal",
  },

  // ═══ SOFT TISSUE ═══
  {
    id: "nasolabial", name: "Nasolabial Angle", category: "soft_tissue", unit: "°",
    requires: ["Prn", "Sn", "Ls"],
    compute: (lm) => {
      const prn = get(lm, "Prn"), sn = get(lm, "Sn"), ls = get(lm, "Ls");
      if (!prn || !sn || !ls) return null;
      return angleDeg(prn, sn, ls);
    },
    normalMean: 102, normalSD: 8, normalRange: "94-110°",
    clinicalMeaning: "Angle between lower border of nose and upper lip",
  },
  {
    id: "ul_eplane", name: "Upper Lip to E-plane", category: "soft_tissue", unit: "mm",
    requires: ["UL", "Prn", "Pog'"],
    compute: (lm) => {
      const ul = get(lm, "UL"), prn = get(lm, "Prn"), pogPrime = get(lm, "Pog'");
      if (!ul || !prn || !pogPrime) return null;
      return perpendicularDistance(ul, prn, pogPrime);
    },
    normalMean: -4, normalSD: 2, normalRange: "-6 to -2mm",
    clinicalMeaning: "Upper lip distance to Ricketts' esthetic line",
  },
  {
    id: "ll_eplane", name: "Lower Lip to E-plane", category: "soft_tissue", unit: "mm",
    requires: ["LL", "Prn", "Pog'"],
    compute: (lm) => {
      const ll = get(lm, "LL"), prn = get(lm, "Prn"), pogPrime = get(lm, "Pog'");
      if (!ll || !prn || !pogPrime) return null;
      return perpendicularDistance(ll, prn, pogPrime);
    },
    normalMean: -2, normalSD: 2, normalRange: "-4 to 0mm",
    clinicalMeaning: "Lower lip distance to Ricketts' esthetic line",
  },
  {
    id: "facial_convexity", name: "Facial Convexity (G'-Sn-Pog')", category: "soft_tissue", unit: "°",
    requires: ["Gn'", "Sn", "Pog'"],
    compute: (lm) => {
      const gnP = get(lm, "Gn'"), sn = get(lm, "Sn"), pogP = get(lm, "Pog'");
      if (!gnP || !sn || !pogP) return null;
      return angleDeg(gnP, sn, pogP);
    },
    normalMean: 12, normalSD: 4, normalRange: "8-16°",
    clinicalMeaning: "Soft tissue facial convexity — profile harmony indicator",
  },
  {
    id: "mentolabial_angle", name: "Mentolabial Angle", category: "soft_tissue", unit: "°",
    requires: ["Li", "B", "Pog'"],
    compute: (lm) => {
      const li = get(lm, "Li"), b = get(lm, "B"), pogP = get(lm, "Pog'");
      if (!li || !b || !pogP) return null;
      return angleDeg(li, b, pogP);
    },
    normalMean: 124, normalSD: 10, normalRange: "114-134°",
    clinicalMeaning: "Depth of the mentolabial sulcus — chin-lip relationship",
  },
];

// ──────────────────────────────────────────────────────────────
// 5. COMPUTATION ENGINE
// ──────────────────────────────────────────────────────────────

import { calculateStatus, getInterpretation, type CephMeasurement } from "./ceph-engine";

export interface ComputationResult {
  measurements: CephMeasurement[];
  /** Landmarks that were used */
  usedLandmarks: Set<LandmarkId>;
  /** Rules that couldn't compute due to missing landmarks */
  skippedRules: { ruleId: string; missing: LandmarkId[] }[];
}

/**
 * Compute all cephalometric measurements from a landmark set.
 * This is a pure function — call it again after doctor edits landmarks.
 */
export function computeAllMeasurements(landmarks: LandmarkSet): ComputationResult {
  const measurements: CephMeasurement[] = [];
  const usedLandmarks = new Set<LandmarkId>();
  const skippedRules: { ruleId: string; missing: LandmarkId[] }[] = [];

  for (const rule of MEASUREMENT_RULES) {
    const missing = rule.requires.filter(id => !landmarks[id]);
    if (missing.length > 0) {
      skippedRules.push({ ruleId: rule.id, missing });
      continue;
    }

    const value = rule.compute(landmarks);
    if (value === null) {
      skippedRules.push({ ruleId: rule.id, missing: [] });
      continue;
    }

    rule.requires.forEach(id => usedLandmarks.add(id));

    const rounded = Math.round(value * 10) / 10;
    const deviation = Math.round((value - rule.normalMean) * 10) / 10;
    const status = calculateStatus(value, rule.normalMean, rule.normalSD);
    const interpretation = getInterpretation(rule.id, value, rule.normalMean, rule.normalSD);

    measurements.push({
      id: rule.id,
      name: rule.name,
      category: rule.category,
      value: rounded,
      unit: rule.unit,
      normalMean: rule.normalMean,
      normalSD: rule.normalSD,
      normalRange: rule.normalRange,
      deviation,
      status,
      interpretation,
      clinicalMeaning: rule.clinicalMeaning,
    });
  }

  return { measurements, usedLandmarks, skippedRules };
}

// ──────────────────────────────────────────────────────────────
// 6. SAMPLE LANDMARK SET (realistic lateral ceph coordinates)
// ──────────────────────────────────────────────────────────────

/** Generate a anatomically-plausible set of ceph landmarks (pixel coords on ~600x500 image) */
export function generateSampleLandmarks(): LandmarkSet {
  return {
    S:    { x: 245, y: 148 },
    N:    { x: 302, y: 128 },
    Or:   { x: 288, y: 178 },
    Po:   { x: 185, y: 168 },
    A:    { x: 328, y: 218 },
    B:    { x: 315, y: 298 },
    Pg:   { x: 310, y: 328 },
    Gn:   { x: 305, y: 340 },
    Me:   { x: 298, y: 355 },
    Go:   { x: 178, y: 318 },
    Ar:   { x: 195, y: 155 },
    ANS:  { x: 330, y: 228 },
    PNS:  { x: 238, y: 228 },
    Ba:   { x: 200, y: 165 },
    // Dental
    U1T:  { x: 322, y: 255 },
    U1R:  { x: 310, y: 215 },
    L1T:  { x: 318, y: 272 },
    L1R:  { x: 305, y: 310 },
    // Soft tissue
    Prn:  { x: 358, y: 195 },
    Sn:   { x: 345, y: 218 },
    Ls:   { x: 342, y: 235 },
    UL:   { x: 340, y: 242 },
    LL:   { x: 335, y: 262 },
    Li:   { x: 332, y: 272 },
    "Pog'": { x: 325, y: 330 },
    "Gn'":  { x: 320, y: 342 },
    "Me'":  { x: 312, y: 358 },
    Stms: { x: 338, y: 248 },
    Stmi: { x: 336, y: 252 },
  };
}
