import { useState, useMemo, useCallback } from "react";
import { Plus, Clock, User, X, Trash2, Edit2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 12 }, (_, i) => `${(i + 8).toString().padStart(2, "0")}:00`);
const HALF_HOURS = Array.from({ length: 24 }, (_, i) => {
  const h = Math.floor(i / 2) + 8;
  const m = i % 2 === 0 ? "00" : "30";
  return `${h.toString().padStart(2, "0")}:${m}`;
});

const TYPE_OPTIONS = ["Consultation", "Ceph Analysis", "Follow-up", "CBCT Review", "Treatment", "Imaging", "Adjustment"];
const DOCTOR_OPTIONS = ["Dr. Ahmad", "Dr. Sarah"];
const DURATION_OPTIONS = ["15min", "30min", "45min", "60min", "90min"];

interface Appointment {
  id: string;
  patient: string;
  time: string;
  duration: string;
  type: string;
  doctor: string;
  day: number; // 0=Sun..6=Sat
}

const INITIAL_APPOINTMENTS: Appointment[] = [
  { id: "A1", patient: "Sarah Johnson", time: "09:00", duration: "30min", type: "Consultation", doctor: "Dr. Ahmad", day: 1 },
  { id: "A2", patient: "James Chen", time: "10:30", duration: "45min", type: "Ceph Analysis", doctor: "Dr. Ahmad", day: 1 },
  { id: "A3", patient: "Maria Garcia", time: "14:00", duration: "30min", type: "Follow-up", doctor: "Dr. Sarah", day: 2 },
  { id: "A4", patient: "Ahmad Hassan", time: "11:00", duration: "60min", type: "CBCT Review", doctor: "Dr. Ahmad", day: 3 },
  { id: "A5", patient: "Fatima Al-Said", time: "09:30", duration: "30min", type: "Consultation", doctor: "Dr. Sarah", day: 4 },
];

const WEEKDAY_LABELS = ["Today", "Today", "Tomorrow", "Wed", "Thu", "Fri", "Sat"];

type ModalMode = null | "new" | "edit" | "view";

const EMPTY_FORM = { patient: "", time: "09:00", duration: "30min", type: "Consultation", doctor: "Dr. Ahmad", day: 1 };

let nextId = 6;

export default function AppointmentsPage() {
  const [view, setView] = useState<"week" | "day" | "list">("week");
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);

  // Modal
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState<Appointment | null>(null);

  // Day view
  const [selectedDay, setSelectedDay] = useState(1); // Mon

  const upcoming = useMemo(() => {
    return [...appointments]
      .sort((a, b) => a.day - b.day || a.time.localeCompare(b.time))
      .slice(0, 6);
  }, [appointments]);

  // ─── Handlers ───

  const handleNewOpen = useCallback((day?: number, time?: string) => {
    setSelectedApt(null);
    setForm({ ...EMPTY_FORM, day: day ?? 1, time: time ?? "09:00" });
    setModalMode("new");
  }, []);

  const handleViewOpen = useCallback((apt: Appointment) => {
    setSelectedApt(apt);
    setModalMode("view");
  }, []);

  const handleEditOpen = useCallback((apt: Appointment) => {
    setSelectedApt(apt);
    setForm({ patient: apt.patient, time: apt.time, duration: apt.duration, type: apt.type, doctor: apt.doctor, day: apt.day });
    setModalMode("edit");
  }, []);

  const handleSave = useCallback(() => {
    if (!form.patient.trim()) { toast.error("Patient name is required"); return; }
    if (modalMode === "new") {
      setAppointments(prev => [...prev, { ...form, id: `A${nextId++}` }]);
      toast.success(`Appointment for ${form.patient} created`);
    } else if (modalMode === "edit" && selectedApt) {
      setAppointments(prev => prev.map(a => a.id === selectedApt.id ? { ...a, ...form } : a));
      toast.success(`Appointment updated`);
    }
    setModalMode(null);
  }, [form, modalMode, selectedApt]);

  const handleDelete = useCallback(() => {
    if (!deleteTarget) return;
    setAppointments(prev => prev.filter(a => a.id !== deleteTarget.id));
    toast.success(`Appointment for ${deleteTarget.patient} removed`);
    setDeleteTarget(null);
    setModalMode(null);
  }, [deleteTarget]);

  // ─── Render helpers ───

  const renderAptCard = (apt: Appointment, compact = false) => (
    <div
      key={apt.id}
      onClick={() => handleViewOpen(apt)}
      className="rounded-md bg-primary/10 border border-primary/20 p-2 cursor-pointer hover:bg-primary/15 transition-colors"
    >
      <p className={cn("font-medium text-primary truncate", compact ? "text-[10px]" : "text-xs")}>{apt.patient}</p>
      <p className="text-[10px] text-muted-foreground">{apt.type}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Appointments</h1>
          <p className="text-sm text-muted-foreground mt-1">March 2026</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-input overflow-hidden">
            {(["week", "day", "list"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                  view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >{v}</button>
            ))}
          </div>
          <button
            onClick={() => handleNewOpen()}
            className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Plus className="h-4 w-4" /> New Appointment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* ═══ WEEK VIEW ═══ */}
        {view === "week" && (
          <div className="lg:col-span-3 stat-card p-0 overflow-hidden">
            <div className="grid grid-cols-8 border-b border-border">
              <div className="p-3 text-xs font-medium text-muted-foreground border-r border-border">Time</div>
              {DAYS.map((day, i) => (
                <div
                  key={day}
                  onClick={() => { setSelectedDay(i); setView("day"); }}
                  className={cn("p-3 text-center border-r border-border last:border-r-0 cursor-pointer hover:bg-secondary/30 transition-colors", i === 1 && "bg-primary/5")}
                >
                  <p className="text-xs font-medium text-muted-foreground">{day}</p>
                  <p className={cn("text-lg font-bold", i === 1 ? "text-primary" : "text-foreground")}>{3 + i}</p>
                </div>
              ))}
            </div>
            <div className="max-h-[500px] overflow-y-auto">
              {HOURS.map((hour) => (
                <div key={hour} className="grid grid-cols-8 border-b border-border last:border-0">
                  <div className="p-3 text-xs text-muted-foreground border-r border-border">{hour}</div>
                  {DAYS.map((_, dayIdx) => {
                    const dayApts = appointments.filter(a => a.day === dayIdx && a.time === hour);
                    return (
                      <div
                        key={dayIdx}
                        className="p-1 border-r border-border last:border-r-0 min-h-[48px] cursor-pointer hover:bg-secondary/10 transition-colors"
                        onDoubleClick={() => handleNewOpen(dayIdx, hour)}
                      >
                        {dayApts.map(apt => renderAptCard(apt))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══ DAY VIEW ═══ */}
        {view === "day" && (
          <div className="lg:col-span-3 stat-card p-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <button onClick={() => setSelectedDay(Math.max(0, selectedDay - 1))} className="rounded p-1 hover:bg-secondary transition-colors text-muted-foreground">◀</button>
              <p className="text-sm font-semibold text-foreground">{DAYS[selectedDay]}, March {3 + selectedDay}</p>
              <button onClick={() => setSelectedDay(Math.min(6, selectedDay + 1))} className="rounded p-1 hover:bg-secondary transition-colors text-muted-foreground">▶</button>
            </div>
            <div className="max-h-[500px] overflow-y-auto">
              {HALF_HOURS.map(time => {
                const dayApts = appointments.filter(a => a.day === selectedDay && a.time === time);
                return (
                  <div
                    key={time}
                    className="flex border-b border-border last:border-0 min-h-[40px] cursor-pointer hover:bg-secondary/10 transition-colors"
                    onDoubleClick={() => handleNewOpen(selectedDay, time)}
                  >
                    <div className="w-20 shrink-0 p-2 text-xs text-muted-foreground border-r border-border">{time}</div>
                    <div className="flex-1 p-1 space-y-1">
                      {dayApts.map(apt => (
                        <div
                          key={apt.id}
                          onClick={() => handleViewOpen(apt)}
                          className="rounded-md bg-primary/10 border border-primary/20 px-3 py-2 cursor-pointer hover:bg-primary/15 transition-colors flex items-center justify-between"
                        >
                          <div>
                            <p className="text-xs font-medium text-primary">{apt.patient}</p>
                            <p className="text-[10px] text-muted-foreground">{apt.type} · {apt.duration} · {apt.doctor}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button onClick={e => { e.stopPropagation(); handleEditOpen(apt); }} className="rounded p-1 hover:bg-secondary"><Edit2 className="h-3 w-3 text-muted-foreground" /></button>
                            <button onClick={e => { e.stopPropagation(); setDeleteTarget(apt); }} className="rounded p-1 hover:bg-destructive/10"><Trash2 className="h-3 w-3 text-muted-foreground" /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ═══ LIST VIEW ═══ */}
        {view === "list" && (
          <div className="lg:col-span-3 stat-card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Patient</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Day</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Time</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Duration</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Doctor</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {[...appointments].sort((a, b) => a.day - b.day || a.time.localeCompare(b.time)).map(apt => (
                    <tr key={apt.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium text-foreground">{apt.patient}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{DAYS[apt.day]}, Mar {3 + apt.day}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{apt.time}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{apt.duration}</td>
                      <td className="px-4 py-3"><span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{apt.type}</span></td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{apt.doctor}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleEditOpen(apt)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"><Edit2 className="h-4 w-4" /></button>
                          <button onClick={() => setDeleteTarget(apt)} className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ═══ UPCOMING SIDEBAR ═══ */}
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Upcoming</h3>
          <div className="space-y-3">
            {upcoming.map(apt => (
              <div
                key={apt.id}
                onClick={() => handleViewOpen(apt)}
                className="flex items-start gap-3 rounded-lg border border-border p-3 hover:bg-secondary/30 transition-colors cursor-pointer"
              >
                <div className="rounded-full bg-primary/10 p-2">
                  <User className="h-3.5 w-3.5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{apt.patient}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Clock className="h-3 w-3" /> {WEEKDAY_LABELS[apt.day] ?? DAYS[apt.day]}, {apt.time}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{apt.type}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ VIEW APPOINTMENT MODAL ═══ */}
      {modalMode === "view" && selectedApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setModalMode(null)}>
          <div className="w-full max-w-sm rounded-xl border border-border bg-card shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold text-foreground">Appointment Details</h2>
              <button onClick={() => setModalMode(null)} className="rounded-full p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="px-6 py-5 space-y-3">
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Patient</span><span className="text-sm font-medium text-foreground">{selectedApt.patient}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Day</span><span className="text-sm text-foreground">{DAYS[selectedApt.day]}, March {3 + selectedApt.day}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Time</span><span className="text-sm text-foreground">{selectedApt.time}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Duration</span><span className="text-sm text-foreground">{selectedApt.duration}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Type</span><span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{selectedApt.type}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">Doctor</span><span className="text-sm text-foreground">{selectedApt.doctor}</span></div>
            </div>
            <div className="flex justify-between border-t border-border px-6 py-4">
              <button onClick={() => { setDeleteTarget(selectedApt); }} className="flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
              <button onClick={() => handleEditOpen(selectedApt)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                Edit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ NEW / EDIT MODAL ═══ */}
      {(modalMode === "new" || modalMode === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setModalMode(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-card shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold text-foreground">{modalMode === "new" ? "New Appointment" : "Edit Appointment"}</h2>
              <button onClick={() => setModalMode(null)} className="rounded-full p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-2 gap-4 px-6 py-5">
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground">Patient Name *</label>
                <input value={form.patient} onChange={e => setForm(f => ({ ...f, patient: e.target.value }))} placeholder="e.g. Sarah Johnson"
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Day</label>
                <select value={form.day} onChange={e => setForm(f => ({ ...f, day: parseInt(e.target.value) }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  {DAYS.map((d, i) => <option key={i} value={i}>{d}, Mar {3 + i}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Time</label>
                <select value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  {HALF_HOURS.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Duration</label>
                <select value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  {DURATION_OPTIONS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Type</label>
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  {TYPE_OPTIONS.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground">Doctor</label>
                <select value={form.doctor} onChange={e => setForm(f => ({ ...f, doctor: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  {DOCTOR_OPTIONS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-border px-6 py-4">
              <button onClick={() => setModalMode(null)} className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">Cancel</button>
              <button onClick={handleSave} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                {modalMode === "new" ? "Create" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ DELETE CONFIRMATION ═══ */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setDeleteTarget(null)}>
          <div className="w-full max-w-sm rounded-xl border border-border bg-card shadow-xl animate-scale-in p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-foreground">Delete Appointment</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Remove <span className="font-medium text-foreground">{deleteTarget.patient}</span>'s appointment on {DAYS[deleteTarget.day]} at {deleteTarget.time}?
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setDeleteTarget(null)} className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">Cancel</button>
              <button onClick={handleDelete} className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground hover:opacity-90 transition-opacity">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
