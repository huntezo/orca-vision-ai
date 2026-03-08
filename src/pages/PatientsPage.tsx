import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Filter, Eye, Edit2, Trash2, X, ChevronDown } from "lucide-react";
import { toast } from "sonner";

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  doctor: string;
  diagnosis: string;
  images: number;
  status: string;
  caseId: string;
}

const INITIAL_PATIENTS: Patient[] = [
  { id: "P-1001", name: "Sarah Johnson", age: 28, gender: "Female", doctor: "Dr. Ahmad", diagnosis: "Class II Malocclusion", images: 4, status: "Active", caseId: "CASE-1001" },
  { id: "P-1002", name: "James Chen", age: 35, gender: "Male", doctor: "Dr. Ahmad", diagnosis: "Skeletal Open Bite", images: 6, status: "Active", caseId: "CASE-1002" },
  { id: "P-1003", name: "Maria Garcia", age: 22, gender: "Female", doctor: "Dr. Sarah", diagnosis: "Class III Pattern", images: 3, status: "Active", caseId: "CASE-1003" },
  { id: "P-1004", name: "Ahmad Hassan", age: 41, gender: "Male", doctor: "Dr. Ahmad", diagnosis: "TMJ Dysfunction", images: 8, status: "Review", caseId: "CASE-1004" },
  { id: "P-1005", name: "Fatima Al-Said", age: 19, gender: "Female", doctor: "Dr. Sarah", diagnosis: "Crowding", images: 2, status: "Active", caseId: "CASE-1005" },
  { id: "P-1006", name: "David Park", age: 33, gender: "Male", doctor: "Dr. Ahmad", diagnosis: "Impacted Canine", images: 5, status: "Completed", caseId: "CASE-1006" },
];

type ModalMode = null | "new" | "edit";

const STATUS_OPTIONS = ["Active", "Review", "Completed"];
const DOCTOR_OPTIONS = ["Dr. Ahmad", "Dr. Sarah"];
const GENDER_OPTIONS = ["Male", "Female"];

const EMPTY_FORM: Omit<Patient, "id" | "caseId"> = {
  name: "", age: 0, gender: "Male", doctor: "Dr. Ahmad",
  diagnosis: "", images: 0, status: "Active",
};

export default function PatientsPage() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [showFilter, setShowFilter] = useState(false);

  // Modal state
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Patient | null>(null);

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase()) ||
        p.diagnosis.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "All" || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [patients, search, statusFilter]);

  // ─── Handlers ───

  const handleView = (p: Patient) => {
    navigate(`/app/cases/${p.caseId}`);
  };

  const handleEditOpen = (p: Patient) => {
    setEditingPatient(p);
    setForm({ name: p.name, age: p.age, gender: p.gender, doctor: p.doctor, diagnosis: p.diagnosis, images: p.images, status: p.status });
    setModalMode("edit");
  };

  const handleNewOpen = () => {
    setEditingPatient(null);
    setForm({ ...EMPTY_FORM });
    setModalMode("new");
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      toast.error("Patient name is required");
      return;
    }
    if (modalMode === "new") {
      const nextNum = Math.max(...patients.map(p => parseInt(p.id.replace("P-", "")))) + 1;
      const newPatient: Patient = {
        ...form,
        id: `P-${nextNum.toString().padStart(4, "0")}`,
        caseId: `CASE-${nextNum.toString().padStart(4, "0")}`,
      };
      setPatients(prev => [...prev, newPatient]);
      toast.success(`Patient ${form.name} added`);
    } else if (modalMode === "edit" && editingPatient) {
      setPatients(prev => prev.map(p =>
        p.id === editingPatient.id ? { ...p, ...form } : p
      ));
      toast.success(`Patient ${form.name} updated`);
    }
    setModalMode(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setPatients(prev => prev.filter(p => p.id !== deleteTarget.id));
    toast.success(`Patient ${deleteTarget.name} removed`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Patients</h1>
          <p className="text-sm text-muted-foreground mt-1">{patients.length} total patients</p>
        </div>
        <button
          onClick={handleNewOpen}
          className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
        >
          <Plus className="h-4 w-4" /> New Patient
        </button>
      </div>

      {/* Search + Filter */}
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
        <div className="relative">
          <button
            onClick={() => setShowFilter(!showFilter)}
            className="flex items-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
          >
            <Filter className="h-4 w-4" /> Filter
            {statusFilter !== "All" && (
              <span className="ml-1 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">{statusFilter}</span>
            )}
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          </button>
          {showFilter && (
            <div className="absolute top-full mt-1 right-0 z-50 rounded-lg border border-border bg-card shadow-lg p-2 min-w-[160px] animate-fade-in">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase px-2 py-1">Status</p>
              {["All", ...STATUS_OPTIONS].map(s => (
                <button
                  key={s}
                  onClick={() => { setStatusFilter(s); setShowFilter(false); }}
                  className={`w-full text-left rounded-md px-3 py-1.5 text-sm transition-colors ${
                    statusFilter === s ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-secondary"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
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
                      <button
                        onClick={() => handleView(p)}
                        title="View case"
                        className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditOpen(p)}
                        title="Edit patient"
                        className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(p)}
                        title="Delete patient"
                        className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-sm text-muted-foreground">
                    No patients found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── New / Edit Patient Modal ─── */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setModalMode(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-card shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold text-foreground">
                {modalMode === "new" ? "New Patient" : `Edit ${editingPatient?.name}`}
              </h2>
              <button onClick={() => setModalMode(null)} className="rounded-full p-1 hover:bg-secondary transition-colors">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 px-6 py-5">
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground">Full Name *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Patient name"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Age</label>
                <input
                  type="number"
                  value={form.age || ""}
                  onChange={e => setForm(f => ({ ...f, age: parseInt(e.target.value) || 0 }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Gender</label>
                <select
                  value={form.gender}
                  onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {GENDER_OPTIONS.map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Doctor</label>
                <select
                  value={form.doctor}
                  onChange={e => setForm(f => ({ ...f, doctor: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {DOCTOR_OPTIONS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Status</label>
                <select
                  value={form.status}
                  onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground">Diagnosis</label>
                <input
                  value={form.diagnosis}
                  onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="e.g. Class II Malocclusion"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-border px-6 py-4">
              <button
                onClick={() => setModalMode(null)}
                className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
              >
                {modalMode === "new" ? "Add Patient" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Confirmation ─── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setDeleteTarget(null)}>
          <div className="w-full max-w-sm rounded-xl border border-border bg-card shadow-xl animate-scale-in p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-foreground">Delete Patient</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to delete <span className="font-medium text-foreground">{deleteTarget.name}</span> ({deleteTarget.id})? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground hover:opacity-90 transition-opacity"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
