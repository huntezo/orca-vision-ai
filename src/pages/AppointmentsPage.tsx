import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Clock, User } from "lucide-react";
import { cn } from "@/lib/utils";

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const hours = Array.from({ length: 12 }, (_, i) => `${i + 8}:00`);

interface Appointment {
  id: string;
  patient: string;
  time: string;
  duration: string;
  type: string;
  doctor: string;
  day: number;
}

const mockAppointments: Appointment[] = [
  { id: "A1", patient: "Sarah Johnson", time: "09:00", duration: "30min", type: "Consultation", doctor: "Dr. Ahmad", day: 1 },
  { id: "A2", patient: "James Chen", time: "10:30", duration: "45min", type: "Ceph Analysis", doctor: "Dr. Ahmad", day: 1 },
  { id: "A3", patient: "Maria Garcia", time: "14:00", duration: "30min", type: "Follow-up", doctor: "Dr. Sarah", day: 2 },
  { id: "A4", patient: "Ahmad Hassan", time: "11:00", duration: "60min", type: "CBCT Review", doctor: "Dr. Ahmad", day: 3 },
  { id: "A5", patient: "Fatima Al-Said", time: "09:30", duration: "30min", type: "Consultation", doctor: "Dr. Sarah", day: 4 },
];

const upcomingAppointments = [
  { patient: "Sarah Johnson", time: "Today, 09:00 AM", type: "Consultation" },
  { patient: "James Chen", time: "Today, 10:30 AM", type: "Ceph Analysis" },
  { patient: "Maria Garcia", time: "Tomorrow, 02:00 PM", type: "Follow-up" },
  { patient: "Ahmad Hassan", time: "Wed, 11:00 AM", type: "CBCT Review" },
];

export default function AppointmentsPage() {
  const [view, setView] = useState<"week" | "day" | "list">("week");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Appointments</h1>
          <p className="text-sm text-muted-foreground mt-1">March 2026</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-input">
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
          <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
            <Plus className="h-4 w-4" /> New Appointment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-3 stat-card p-0 overflow-hidden">
          {/* Week header */}
          <div className="grid grid-cols-8 border-b border-border">
            <div className="p-3 text-xs font-medium text-muted-foreground border-r border-border">Time</div>
            {days.map((day, i) => (
              <div key={day} className={cn("p-3 text-center border-r border-border last:border-r-0", i === 1 && "bg-primary/5")}>
                <p className="text-xs font-medium text-muted-foreground">{day}</p>
                <p className={cn("text-lg font-bold", i === 1 ? "text-primary" : "text-foreground")}>{3 + i}</p>
              </div>
            ))}
          </div>
          {/* Time grid */}
          <div className="max-h-[500px] overflow-y-auto">
            {hours.map((hour) => (
              <div key={hour} className="grid grid-cols-8 border-b border-border last:border-0">
                <div className="p-3 text-xs text-muted-foreground border-r border-border">{hour}</div>
                {days.map((_, dayIdx) => {
                  const apt = mockAppointments.find(
                    (a) => a.day === dayIdx && a.time === hour
                  );
                  return (
                    <div key={dayIdx} className="p-1 border-r border-border last:border-r-0 min-h-[48px]">
                      {apt && (
                        <div className="rounded-md bg-primary/10 border border-primary/20 p-2 cursor-pointer hover:bg-primary/15 transition-colors">
                          <p className="text-xs font-medium text-primary truncate">{apt.patient}</p>
                          <p className="text-[10px] text-muted-foreground">{apt.type}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming */}
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Upcoming</h3>
          <div className="space-y-3">
            {upcomingAppointments.map((apt, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg border border-border p-3 hover:bg-secondary/30 transition-colors cursor-pointer">
                <div className="rounded-full bg-primary/10 p-2">
                  <User className="h-3.5 w-3.5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{apt.patient}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Clock className="h-3 w-3" /> {apt.time}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{apt.type}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
