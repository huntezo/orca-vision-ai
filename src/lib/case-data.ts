// Mock case data for the clinical workspace
import type { CaseRecord, RecordType } from "./ceph-engine";

export interface PatientCase {
  id: string;
  patientId: string;
  patientName: string;
  age: number;
  gender: string;
  doctor: string;
  status: "active" | "review" | "completed" | "archived";
  createdAt: string;
  lastUpdated: string;
  chiefComplaint: string;
  records: CaseRecord[];
}

export const SAMPLE_CASES: PatientCase[] = [
  {
    id: "CASE-1001",
    patientId: "P-1001",
    patientName: "Sarah Johnson",
    age: 28,
    gender: "Female",
    doctor: "Dr. Ahmad Hassan",
    status: "active",
    createdAt: "2026-01-15",
    lastUpdated: "2026-03-07",
    chiefComplaint: "Crowding and protruding upper teeth",
    records: [
      { id: "R-001", type: "cephalometric_xray", title: "Lateral Cephalogram", date: "2026-03-07", description: "Standard lateral cephalometric radiograph for analysis", status: "completed", files: ["lat_ceph_001.dcm"], aiProcessed: true, createdBy: "Dr. Ahmad" },
      { id: "R-002", type: "panoramic_xray", title: "Dental Panoramic", date: "2026-03-07", description: "Full panoramic radiograph", status: "completed", files: ["pan_001.dcm"], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-003", type: "facial_photos", title: "Extraoral Photos", date: "2026-03-06", description: "Frontal, lateral, and 3/4 facial photographs", status: "completed", files: ["frontal.jpg", "lateral.jpg", "three_quarter.jpg"], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-004", type: "intraoral_photos", title: "Intraoral Series", date: "2026-03-06", description: "Complete intraoral photo series", status: "completed", files: ["upper_occlusal.jpg", "lower_occlusal.jpg", "right.jpg", "left.jpg", "frontal.jpg"], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-005", type: "analysis_results", title: "AI Cephalometric Analysis", date: "2026-03-07", description: "Automated cephalometric landmark detection and measurement", status: "reviewed", files: [], aiProcessed: true, createdBy: "AI System" },
      { id: "R-006", type: "doctor_notes", title: "Initial Consultation Notes", date: "2026-01-15", description: "Patient presents with Class II malocclusion, moderate crowding in both arches", status: "completed", files: [], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-007", type: "treatment_records", title: "Treatment Plan v1", date: "2026-03-07", description: "Comprehensive fixed orthodontic treatment with Class II correction", status: "pending", files: [], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-008", type: "reports", title: "Cephalometric Report", date: "2026-03-07", description: "Full cephalometric analysis report with measurements and diagnosis", status: "completed", files: ["ceph_report.pdf"], aiProcessed: true, createdBy: "AI System" },
    ],
  },
  {
    id: "CASE-1002",
    patientId: "P-1002",
    patientName: "James Chen",
    age: 35,
    gender: "Male",
    doctor: "Dr. Ahmad Hassan",
    status: "review",
    createdAt: "2026-02-10",
    lastUpdated: "2026-03-05",
    chiefComplaint: "Open bite and jaw asymmetry",
    records: [
      { id: "R-011", type: "cephalometric_xray", title: "Lateral Cephalogram", date: "2026-03-04", description: "Lateral cephalometric for skeletal evaluation", status: "completed", files: ["lat_ceph_002.dcm"], aiProcessed: true, createdBy: "Dr. Ahmad" },
      { id: "R-012", type: "cbct", title: "CBCT Full Volume", date: "2026-03-04", description: "Full volume CBCT for 3D skeletal assessment", status: "completed", files: ["cbct_002.dcm"], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-013", type: "frontal_ceph", title: "Frontal Cephalogram", date: "2026-03-04", description: "PA cephalometric for asymmetry evaluation", status: "completed", files: ["frontal_002.dcm"], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-014", type: "analysis_results", title: "AI Analysis - Lateral", date: "2026-03-05", description: "Automated analysis of lateral cephalogram", status: "completed", files: [], aiProcessed: true, createdBy: "AI System" },
    ],
  },
  {
    id: "CASE-1003",
    patientId: "P-1003",
    patientName: "Maria Garcia",
    age: 22,
    gender: "Female",
    doctor: "Dr. Sarah Mitchell",
    status: "active",
    createdAt: "2026-02-20",
    lastUpdated: "2026-03-06",
    chiefComplaint: "Underbite and difficulty chewing",
    records: [
      { id: "R-021", type: "cephalometric_xray", title: "Lateral Cephalogram", date: "2026-03-01", description: "Standard lateral cephalometric radiograph", status: "completed", files: ["lat_ceph_003.dcm"], aiProcessed: true, createdBy: "Dr. Sarah" },
      { id: "R-022", type: "panoramic_xray", title: "Dental Panoramic", date: "2026-03-01", description: "Full panoramic radiograph", status: "completed", files: ["pan_003.dcm"], aiProcessed: false, createdBy: "Dr. Sarah" },
      { id: "R-023", type: "facial_photos", title: "Extraoral Photos", date: "2026-02-28", description: "Frontal and lateral facial photographs", status: "completed", files: ["frontal.jpg", "lateral.jpg"], aiProcessed: false, createdBy: "Dr. Sarah" },
      { id: "R-024", type: "analysis_results", title: "AI Cephalometric Analysis", date: "2026-03-02", description: "Automated Class III pattern analysis", status: "completed", files: [], aiProcessed: true, createdBy: "AI System" },
      { id: "R-025", type: "doctor_notes", title: "Consultation Notes", date: "2026-02-20", description: "Patient presents with skeletal Class III pattern, mild mandibular prognathism", status: "completed", files: [], aiProcessed: false, createdBy: "Dr. Sarah" },
    ],
  },
  {
    id: "CASE-1004",
    patientId: "P-1004",
    patientName: "Ahmad Hassan",
    age: 41,
    gender: "Male",
    doctor: "Dr. Ahmad Hassan",
    status: "review",
    createdAt: "2026-01-25",
    lastUpdated: "2026-03-04",
    chiefComplaint: "Jaw pain and clicking sounds",
    records: [
      { id: "R-031", type: "cephalometric_xray", title: "Lateral Cephalogram", date: "2026-02-15", description: "Lateral ceph for TMJ evaluation", status: "completed", files: ["lat_ceph_004.dcm"], aiProcessed: true, createdBy: "Dr. Ahmad" },
      { id: "R-032", type: "cbct", title: "TMJ CBCT", date: "2026-02-15", description: "Limited volume CBCT focused on TMJ bilateral", status: "completed", files: ["cbct_tmj_004.dcm"], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-033", type: "panoramic_xray", title: "Dental Panoramic", date: "2026-02-15", description: "Panoramic radiograph", status: "completed", files: ["pan_004.dcm"], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-034", type: "facial_photos", title: "Extraoral Photos", date: "2026-02-14", description: "Frontal, lateral, smile photos", status: "completed", files: ["frontal.jpg", "lateral.jpg", "smile.jpg"], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-035", type: "intraoral_photos", title: "Intraoral Series", date: "2026-02-14", description: "Full intraoral photo series", status: "completed", files: ["upper.jpg", "lower.jpg", "right.jpg", "left.jpg", "frontal.jpg"], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-036", type: "analysis_results", title: "AI Analysis", date: "2026-02-16", description: "Automated cephalometric and TMJ analysis", status: "reviewed", files: [], aiProcessed: true, createdBy: "AI System" },
      { id: "R-037", type: "doctor_notes", title: "TMJ Assessment", date: "2026-01-25", description: "Bilateral TMJ dysfunction with clicking and limited opening", status: "completed", files: [], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-038", type: "reports", title: "TMJ Analysis Report", date: "2026-02-16", description: "Comprehensive TMJ evaluation report", status: "completed", files: ["tmj_report.pdf"], aiProcessed: true, createdBy: "AI System" },
    ],
  },
  {
    id: "CASE-1005",
    patientId: "P-1005",
    patientName: "Fatima Al-Said",
    age: 19,
    gender: "Female",
    doctor: "Dr. Sarah Mitchell",
    status: "active",
    createdAt: "2026-03-01",
    lastUpdated: "2026-03-07",
    chiefComplaint: "Severe crowding in both arches",
    records: [
      { id: "R-041", type: "cephalometric_xray", title: "Lateral Cephalogram", date: "2026-03-05", description: "Standard lateral cephalometric radiograph", status: "completed", files: ["lat_ceph_005.dcm"], aiProcessed: true, createdBy: "Dr. Sarah" },
      { id: "R-042", type: "panoramic_xray", title: "Dental Panoramic", date: "2026-03-05", description: "Full panoramic radiograph", status: "completed", files: ["pan_005.dcm"], aiProcessed: false, createdBy: "Dr. Sarah" },
      { id: "R-043", type: "analysis_results", title: "AI Cephalometric Analysis", date: "2026-03-06", description: "Automated crowding and space analysis", status: "completed", files: [], aiProcessed: true, createdBy: "AI System" },
      { id: "R-044", type: "doctor_notes", title: "Initial Assessment", date: "2026-03-01", description: "Severe crowding upper and lower, potential extraction case", status: "completed", files: [], aiProcessed: false, createdBy: "Dr. Sarah" },
    ],
  },
  {
    id: "CASE-1006",
    patientId: "P-1006",
    patientName: "David Park",
    age: 33,
    gender: "Male",
    doctor: "Dr. Ahmad Hassan",
    status: "completed",
    createdAt: "2025-11-10",
    lastUpdated: "2026-02-28",
    chiefComplaint: "Impacted upper canine",
    records: [
      { id: "R-051", type: "cephalometric_xray", title: "Lateral Cephalogram", date: "2025-12-01", description: "Lateral cephalometric radiograph", status: "completed", files: ["lat_ceph_006.dcm"], aiProcessed: true, createdBy: "Dr. Ahmad" },
      { id: "R-052", type: "cbct", title: "CBCT Limited Volume", date: "2025-12-01", description: "CBCT for impacted canine localization", status: "completed", files: ["cbct_006.dcm"], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-053", type: "panoramic_xray", title: "Dental Panoramic", date: "2025-12-01", description: "Panoramic radiograph showing impacted canine", status: "completed", files: ["pan_006.dcm"], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-054", type: "analysis_results", title: "AI Analysis", date: "2025-12-02", description: "Automated analysis with impaction assessment", status: "completed", files: [], aiProcessed: true, createdBy: "AI System" },
      { id: "R-055", type: "treatment_records", title: "Surgical Exposure Plan", date: "2025-12-05", description: "Surgical exposure and orthodontic traction plan", status: "completed", files: [], aiProcessed: false, createdBy: "Dr. Ahmad" },
      { id: "R-056", type: "reports", title: "Final Treatment Report", date: "2026-02-28", description: "Treatment completion report with outcomes", status: "completed", files: ["final_report.pdf"], aiProcessed: false, createdBy: "Dr. Ahmad" },
    ],
  },
];

export function getCaseById(id: string): PatientCase | undefined {
  return SAMPLE_CASES.find(c => c.id === id);
}
