import { useState, useMemo, useCallback } from "react";
import { Plus, Clock, User, X, Trash2, Edit2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

const DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAYS_AR = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];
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
  day: number;
}

const INITIAL_APPOINTMENTS: Appointment[] = [
  { id: "A1", patient: "Sarah Johnson", time: "09:00", duration: "30min", type: "Consultation", doctor: "Dr. Ahmad", day: 1 },
  { id: "A2", patient: "James Chen", time: "10:30", duration: "45min", type: "Ceph Analysis", doctor: "Dr. Ahmad", day: 1 },
  { id: "A3", patient: "Maria Garcia", time: "14:00", duration: "30min", type: "Follow-up", doctor: "Dr. Sarah", day: 2 },
  { id: "A4", patient: "Ahmad Hassan", time: "11:00", duration: "60min", type: "CBCT Review", doctor: "Dr. Ahmad", day: 3 },
  { id: "A5", patient: "Fatima Al-Said", time: "09:30", duration: "30min", type: "Consultation", doctor: "Dr. Sarah", day: 4 },
];

type ModalMode = null | "new" | "edit" | "view";
const EMPTY_FORM = { patient: "", time: "09:00", duration: "30min", type: "Consultation", doctor: "Dr. Ahmad", day: 1 };
let nextId = 6;

export default function AppointmentsPage() {
  const { t, language } = useLanguage();
  const DAYS = language === "ar" ? DAYS_AR : DAYS_EN;

  const [view, setView] = useState<"week" | "day" | "list">("week");
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Appointment | null>(null);
  const [selectedDay, setSelectedDay] = useState(1);

  const upcoming = useMemo(() => {
    return [...appointments].sort((a, b) => a.day - b.day || a.time.localeCompare(b.time)).slice(0, 6);
  }, [appointments]);

  const handleNewOpen = useCallback((day?: number, time?: string) => {
    setSelectedApt(null);
    setForm({ ...EMPTY_FORM, day: day ?? 1, time: time ?? "09:00" });
    setModalMode("new");
  }, []);

  const handleViewOpen = useCallback((apt: Appointment) => { setSelectedApt(apt); setModalMode("view"); }, []);
  const handleEditOpen = useCallback((apt: Appointment) => {
    setSelectedApt(apt);
    setForm({ patient: apt.patient, time: apt.time, duration: apt.duration, type: apt.type, doctor: apt.doctor, day: apt.day });
    setModalMode("edit");
  }, []);

  const handleSave = useCallback(() => {
    if (!form.patient.trim()) { toast.error(t("patient") + " required"); return; }
    if (modalMode === "new") {
      setAppointments(prev => [...prev, { ...form, id: `A${nextId++}` }]);
      toast.success(`${t("new_appointment")} — ${form.patient}`);
    } else if (modalMode === "edit" && selectedApt) {
      setAppointments(prev => prev.map(a => a.id === selectedApt.id ? { ...a, ...form } : a));
      toast.success(t("edit_appointment"));
    }
    setModalMode(null);
  }, [form, modalMode, selectedApt, t]);

  const handleDelete = useCallback(() => {
    if (!deleteTarget) return;
    setAppointments(prev => prev.filter(a => a.id !== deleteTarget.id));
    toast.success(`${deleteTarget.patient} — ${t("delete")}`);
    setDeleteTarget(null);
    setModalMode(null);
  }, [deleteTarget, t]);

  const renderAptCard = (apt: Appointment, compact = false) => (
    <div key={apt.id} onClick={() => handleViewOpen(apt)} className="rounded-md bg-primary/10 border border-primary/20 p-2 cursor-pointer hover:bg-primary/15 transition-colors">
      <p className={cn("font-medium text-primary truncate", compact ? "text-[10px]" : "text-xs")}>{apt.patient}</p>
      <p className="text-[10px] text-muted-foreground">{apt.type}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("appointments_title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">March 2026</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-input overflow-hidden">
            {(["week", "day", "list"] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} className={cn("px-3 py-1.5 text-xs font-medium capitalize transition-colors", view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{t(v)}</button>
            ))}
          </div>
          <button onClick={() => handleNewOpen()} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
            <Plus className="h-4 w-4" /> {t("new_appointment")}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {view === "week" && (
          <div className="lg:col-span-3 stat-card p-0 overflow-hidden">
            <div className="grid grid-cols-8 border-b border-border">
              <div className="p-3 text-xs font-medium text-muted-foreground border-r border-border">{t("time")}</div>
              {DAYS.map((day, i) => (
                <div key={day} onClick={() => { setSelectedDay(i); setView("day"); }} className={cn("p-3 text-center border-r border-border last:border-r-0 cursor-pointer hover:bg-secondary/30 transition-colors", i === 1 && "bg-primary/5")}>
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
                      <div key={dayIdx} className="p-1 border-r border-border last:border-r-0 min-h-[48px] cursor-pointer hover:bg-secondary/10 transition-colors" onDoubleClick={() => handleNewOpen(dayIdx, hour)}>
                        {dayApts.map(apt => renderAptCard(apt))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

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
                  <div key={time} className="flex border-b border-border last:border-0 min-h-[40px] cursor-pointer hover:bg-secondary/10 transition-colors" onDoubleClick={() => handleNewOpen(selectedDay, time)}>
                    <div className="w-20 shrink-0 p-2 text-xs text-muted-foreground border-r border-border">{time}</div>
                    <div className="flex-1 p-1 space-y-1">
                      {dayApts.map(apt => (
                        <div key={apt.id} onClick={() => handleViewOpen(apt)} className="rounded-md bg-primary/10 border border-primary/20 px-3 py-2 cursor-pointer hover:bg-primary/15 transition-colors flex items-center justify-between">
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

        {view === "list" && (
          <div className="lg:col-span-3 stat-card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    <th className="px-4 py-3 text-start text-xs font-semibold text-muted-foreground">{t("patient")}</th>
                    <th className="px-4 py-3 text-start text-xs font-semibold text-muted-foreground">{t("day")}</th>
                    <th className="px-4 py-3 text-start text-xs font-semibold text-muted-foreground">{t("time")}</th>
                    <th className="px-4 py-3 text-start text-xs font-semibold text-muted-foreground">{t("duration")}</th>
                    <th className="px-4 py-3 text-start text-xs font-semibold text-muted-foreground">{t("type")}</th>
                    <th className="px-4 py-3 text-start text-xs font-semibold text-muted-foreground">{t("doctor")}</th>
                    <th className="px-4 py-3 text-start text-xs font-semibold text-muted-foreground">{t("actions")}</th>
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

        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">{t("upcoming")}</h3>
          <div className="space-y-3">
            {upcoming.map(apt => (
              <div key={apt.id} onClick={() => handleViewOpen(apt)} className="flex items-start gap-3 rounded-lg border border-border p-3 hover:bg-secondary/30 transition-colors cursor-pointer">
                <div className="rounded-full bg-primary/10 p-2"><User className="h-3.5 w-3.5 text-primary" /></div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{apt.patient}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Clock className="h-3 w-3" /> {DAYS[apt.day]}, {apt.time}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{apt.type}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* View Modal */}
      {modalMode === "view" && selectedApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setModalMode(null)}>
          <div className="w-full max-w-sm rounded-xl border border-border bg-card shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold text-foreground">{t("appointment_details")}</h2>
              <button onClick={() => setModalMode(null)} className="rounded-full p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="px-6 py-5 space-y-3">
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("patient")}</span><span className="text-sm font-medium text-foreground">{selectedApt.patient}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("day")}</span><span className="text-sm text-foreground">{DAYS[selectedApt.day]}, March {3 + selectedApt.day}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("time")}</span><span className="text-sm text-foreground">{selectedApt.time}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("duration")}</span><span className="text-sm text-foreground">{selectedApt.duration}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("type")}</span><span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{selectedApt.type}</span></div>
              <div className="flex justify-between"><span className="text-xs text-muted-foreground">{t("doctor")}</span><span className="text-sm text-foreground">{selectedApt.doctor}</span></div>
            </div>
            <div className="flex justify-between border-t border-border px-6 py-4">
              <button onClick={() => { setDeleteTarget(selectedApt); }} className="flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
                <Trash2 className="h-3.5 w-3.5" /> {t("delete")}
              </button>
              <button onClick={() => handleEditOpen(selectedApt)} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
                {t("edit")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New/Edit Modal */}
      {(modalMode === "new" || modalMode === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setModalMode(null)}>
          <div className="w-full max-w-lg rounded-xl border border-border bg-card shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold text-foreground">{modalMode === "new" ? t("new_appointment") : t("edit_appointment")}</h2>
              <button onClick={() => setModalMode(null)} className="rounded-full p-1 hover:bg-secondary transition-colors"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">{t("patient")}</label>
                <input type="text" value={form.patient} onChange={e => setForm(f => ({ ...f, patient: e.target.value }))} placeholder={t("patient_name")} className="mt-1 w-full rounded-lg border border-input bg-background py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground">{t("day")}</label>
                  <select value={form.day} onChange={e => setForm(f => ({ ...f, day: Number(e.target.value) }))} className="mt-1 w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">{t("time")}</label>
                  <select value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} className="mt-1 w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {HALF_HOURS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground">{t("duration")}</label>
                  <select value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} className="mt-1 w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {DURATION_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">{t("type")}</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="mt-1 w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {TYPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">{t("doctor")}</label>
                  <select value={form.doctor} onChange={e => setForm(f => ({ ...f, doctor: e.target.value }))} className="mt-1 w-full rounded-lg border border-input bg-background py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    {DOCTOR_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-border px-6 py-4">
              <button onClick={() => setModalMode(null)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">{t("cancel")}</button>
              <button onClick={handleSave} className="rounded-lg medical-gradient px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">{t("save")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setDeleteTarget(null)}>
          <div className="w-full max-w-sm rounded-xl border border-border bg-card shadow-xl animate-scale-in p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-foreground mb-2">{t("delete")}</h2>
            <p className="text-sm text-muted-foreground">{t("delete_confirm")} <span className="font-medium text-foreground">{deleteTarget.patient}</span>?</p>
            <p className="text-xs text-muted-foreground mt-1">{t("cannot_undone")}</p>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={() => setDeleteTarget(null)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors">{t("cancel")}</button>
              <button onClick={handleDelete} className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground hover:opacity-90 transition-opacity">{t("delete")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
