import { User, Calendar, Stethoscope, Hash, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

interface PatientSummaryCardProps {
  patientName: string;
  patientId: string;
  age: number;
  gender: string;
  doctor: string;
  status: string;
  chiefComplaint: string;
  lastUpdated: string;
}

const statusStyles: Record<string, string> = {
  active: "bg-success/10 text-success",
  review: "bg-warning/10 text-warning",
  completed: "bg-muted text-muted-foreground",
  archived: "bg-secondary text-secondary-foreground",
};

export function PatientSummaryCard({
  patientName, patientId, age, gender, doctor, status, chiefComplaint, lastUpdated
}: PatientSummaryCardProps) {
  return (
    <div className="stat-card flex items-start gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl medical-gradient text-lg font-bold text-primary-foreground shrink-0">
        {patientName.split(" ").map(n => n[0]).join("")}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-lg font-bold text-foreground">{patientName}</h2>
          <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", statusStyles[status] || statusStyles.active)}>
            {status}
          </span>
        </div>
        <p className="text-sm text-muted-foreground mt-0.5">{chiefComplaint}</p>
        <div className="flex items-center gap-4 mt-2 flex-wrap">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Hash className="h-3 w-3" /> {patientId}</span>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><User className="h-3 w-3" /> {age}y, {gender}</span>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Stethoscope className="h-3 w-3" /> {doctor}</span>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Calendar className="h-3 w-3" /> Updated {lastUpdated}</span>
        </div>
      </div>
    </div>
  );
}
