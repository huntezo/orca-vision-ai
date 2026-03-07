import { useState } from "react";
import { Search, Plus, Filter, UserCog, Shield, Mail, MoreHorizontal, CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const mockUsers = [
  { id: "U-001", name: "Dr. Ahmad Hassan", email: "ahmad@orca.clinic", role: "Admin", department: "Orthodontics", status: "active", lastLogin: "2026-03-07 09:15" },
  { id: "U-002", name: "Dr. Sarah Mitchell", email: "sarah@orca.clinic", role: "Doctor", department: "Orthodontics", status: "active", lastLogin: "2026-03-07 08:42" },
  { id: "U-003", name: "Dr. James Chen", email: "james@orca.clinic", role: "Doctor", department: "Oral Surgery", status: "active", lastLogin: "2026-03-06 16:30" },
  { id: "U-004", name: "Fatima Al-Said", email: "fatima@orca.clinic", role: "Technician", department: "Radiology", status: "active", lastLogin: "2026-03-07 07:55" },
  { id: "U-005", name: "David Park", email: "david@orca.clinic", role: "Researcher", department: "AI Lab", status: "inactive", lastLogin: "2026-02-20 11:00" },
  { id: "U-006", name: "Maria Garcia", email: "maria@orca.clinic", role: "Doctor", department: "Periodontics", status: "active", lastLogin: "2026-03-05 14:22" },
];

const roleStyles: Record<string, string> = {
  Admin: "bg-destructive/10 text-destructive",
  Doctor: "bg-primary/10 text-primary",
  Technician: "bg-warning/10 text-warning",
  Researcher: "bg-accent/10 text-accent-foreground",
};

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const filtered = mockUsers.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">User Management</h1>
          <p className="text-sm text-muted-foreground mt-1">{mockUsers.length} registered users</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> Invite User
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{mockUsers.filter(u => u.status === "active").length}</p>
          <p className="text-xs text-muted-foreground">Active Users</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{mockUsers.filter(u => u.role === "Admin").length}</p>
          <p className="text-xs text-muted-foreground">Admins</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{mockUsers.filter(u => u.role === "Doctor").length}</p>
          <p className="text-xs text-muted-foreground">Doctors</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{mockUsers.filter(u => u.status === "inactive").length}</p>
          <p className="text-xs text-muted-foreground">Inactive</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <button className="flex items-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
          <Filter className="h-4 w-4" /> Filter
        </button>
      </div>

      <div className="stat-card overflow-hidden p-0">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">User</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Role</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Department</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Status</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Last Login</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
                <td className="px-6 py-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium", roleStyles[u.role] || "bg-muted text-muted-foreground")}>{u.role}</span>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{u.department}</td>
                <td className="px-6 py-4">
                  <span className={cn("inline-flex items-center gap-1 text-xs font-medium", u.status === "active" ? "text-success" : "text-muted-foreground")}>
                    {u.status === "active" ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                    {u.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-xs text-muted-foreground">{u.lastLogin}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"><UserCog className="h-4 w-4" /></button>
                    <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"><Mail className="h-4 w-4" /></button>
                    <button className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"><Shield className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
