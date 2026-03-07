import { useState } from "react";
import { Search, Plus, Filter, MoreHorizontal, Eye, Edit2, Trash2 } from "lucide-react";

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  doctor: string;
  lastVisit: string;
  diagnosis: string;
  images: number;
  status: string;
}

const mockPatients: Patient[] = [
  { id: "P-1001", name: "Sarah Johnson", age: 28, gender: "Female", doctor: "Dr. Ahmad", lastVisit: "2026-03-05", diagnosis: "Class II Malocclusion", images: 4, status: "Active" },
  { id: "P-1002", name: "James Chen", age: 35, gender: "Male", doctor: "Dr. Ahmad", lastVisit: "2026-03-04", diagnosis: "Skeletal Open Bite", images: 6, status: "Active" },
  { id: "P-1003", name: "Maria Garcia", age: 22, gender: "Female", doctor: "Dr. Sarah", lastVisit: "2026-03-03", diagnosis: "Class III Pattern", images: 3, status: "Active" },
  { id: "P-1004", name: "Ahmad Hassan", age: 41, gender: "Male", doctor: "Dr. Ahmad", lastVisit: "2026-03-01", diagnosis: "TMJ Dysfunction", images: 8, status: "Review" },
  { id: "P-1005", name: "Fatima Al-Said", age: 19, gender: "Female", doctor: "Dr. Sarah", lastVisit: "2026-02-28", diagnosis: "Crowding", images: 2, status: "Active" },
  { id: "P-1006", name: "David Park", age: 33, gender: "Male", doctor: "Dr. Ahmad", lastVisit: "2026-02-25", diagnosis: "Impacted Canine", images: 5, status: "Completed" },
];

export default function PatientsPage() {
  const [search, setSearch] = useState("");
  const filtered = mockPatients.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Patients</h1>
          <p className="text-sm text-muted-foreground mt-1">{mockPatients.length} total patients</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> New Patient
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search patients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <button className="flex items-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
          <Filter className="h-4 w-4" /> Filter
        </button>
      </div>

      {/* Table */}
      <div className="stat-card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Patient ID</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Name</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Age</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Gender</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Doctor</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Diagnosis</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Images</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Status</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-primary">{p.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{p.name}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{p.age}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{p.gender}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{p.doctor}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{p.diagnosis}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{p.images}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      p.status === "Active" ? "bg-success/10 text-success" :
                      p.status === "Review" ? "bg-warning/10 text-warning" :
                      "bg-muted text-muted-foreground"
                    }`}>{p.status}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"><Eye className="h-4 w-4" /></button>
                      <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"><Edit2 className="h-4 w-4" /></button>
                      <button className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
