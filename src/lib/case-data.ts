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
];

export function getCaseById(id: string): PatientCase | undefined {
  return SAMPLE_CASES.find(c => c.id === id);
}
