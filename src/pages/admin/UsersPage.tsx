import { useState } from "react";
import { Search, Plus, Filter, UserCog, Mail, Shield, MoreHorizontal, CheckCircle, XCircle, X, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: "active" | "inactive";
  lastLogin: string;
}

const INITIAL_USERS: User[] = [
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

const roles = ["Admin", "Doctor", "Technician", "Researcher"];
const departments = ["Orthodontics", "Oral Surgery", "Radiology", "AI Lab", "Periodontics", "General"];

export default function UsersPage() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showFilter, setShowFilter] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [showEditModal, setShowEditModal] = useState<User | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<User | null>(null);

  // Invite form
  const [invName, setInvName] = useState("");
  const [invEmail, setInvEmail] = useState("");
  const [invRole, setInvRole] = useState("Doctor");
  const [invDept, setInvDept] = useState("Orthodontics");

  // Edit form
  const [editRole, setEditRole] = useState("");
  const [editDept, setEditDept] = useState("");

  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const handleInvite = () => {
    if (!invName.trim() || !invEmail.trim()) {
      toast.error("Name and email are required");
      return;
    }
    const newUser: User = {
      id: `U-${String(users.length + 1).padStart(3, "0")}`,
      name: invName,
      email: invEmail,
      role: invRole,
      department: invDept,
      status: "active",
      lastLogin: "Never",
    };
    setUsers(prev => [...prev, newUser]);
    setShowInvite(false);
    setInvName(""); setInvEmail(""); setInvRole("Doctor"); setInvDept("Orthodontics");
    toast.success(`Invitation sent to ${invEmail}`);
  };

  const handleToggleStatus = (id: string) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === "active" ? "inactive" : "active" } : u));
    toast.success("User status updated");
  };

  const handleSendEmail = (user: User) => {
    toast.success(`Email sent to ${user.email}`);
  };

  const handleEditUser = (user: User) => {
    setShowEditModal(user);
    setEditRole(user.role);
    setEditDept(user.department);
  };

  const handleSaveEdit = () => {
    if (!showEditModal) return;
    setUsers(prev => prev.map(u => u.id === showEditModal.id ? { ...u, role: editRole, department: editDept } : u));
    setShowEditModal(null);
    toast.success("User updated successfully");
  };

  const handleDelete = () => {
    if (!showDeleteConfirm) return;
    setUsers(prev => prev.filter(u => u.id !== showDeleteConfirm.id));
    setShowDeleteConfirm(null);
    toast.success("User removed");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">User Management</h1>
          <p className="text-sm text-muted-foreground mt-1">{users.length} registered users</p>
        </div>
        <button onClick={() => setShowInvite(true)} className="flex items-center gap-2 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> Invite User
        </button>
      </div>

      {/* Invite Modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowInvite(false)}>
          <div className="w-full max-w-md rounded-xl bg-card border border-border p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Invite User</h3>
              <button onClick={() => setShowInvite(false)} className="rounded p-1 hover:bg-secondary"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-foreground">Full Name</label>
                <input value={invName} onChange={e => setInvName(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Dr. John Doe" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Email</label>
                <input value={invEmail} onChange={e => setInvEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="john@orca.clinic" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-foreground">Role</label>
                  <select value={invRole} onChange={e => setInvRole(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm">
                    {roles.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Department</label>
                  <select value={invDept} onChange={e => setInvDept(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm">
                    {departments.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={handleInvite} className="flex-1 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground">Send Invitation</button>
              <button onClick={() => setShowInvite(false)} className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowEditModal(null)}>
          <div className="w-full max-w-md rounded-xl bg-card border border-border p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Edit User — {showEditModal.name}</h3>
              <button onClick={() => setShowEditModal(null)} className="rounded p-1 hover:bg-secondary"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-foreground">Role</label>
                <select value={editRole} onChange={e => setEditRole(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm">
                  {roles.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Department</label>
                <select value={editDept} onChange={e => setEditDept(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm">
                  {departments.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={handleSaveEdit} className="flex-1 rounded-lg medical-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground">Save Changes</button>
              <button onClick={() => setShowDeleteConfirm(showEditModal)} className="rounded-lg border border-destructive px-4 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowDeleteConfirm(null)}>
          <div className="w-full max-w-sm rounded-xl bg-card border border-border p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-foreground mb-2">Remove User</h3>
            <p className="text-sm text-muted-foreground">Are you sure you want to remove <strong>{showDeleteConfirm.name}</strong>? This action cannot be undone.</p>
            <div className="mt-4 flex gap-2">
              <button onClick={handleDelete} className="flex-1 rounded-lg bg-destructive px-4 py-2.5 text-sm font-semibold text-destructive-foreground">Remove</button>
              <button onClick={() => setShowDeleteConfirm(null)} className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{users.filter(u => u.status === "active").length}</p>
          <p className="text-xs text-muted-foreground">Active Users</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{users.filter(u => u.role === "Admin").length}</p>
          <p className="text-xs text-muted-foreground">Admins</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{users.filter(u => u.role === "Doctor").length}</p>
          <p className="text-xs text-muted-foreground">Doctors</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-foreground">{users.filter(u => u.status === "inactive").length}</p>
          <p className="text-xs text-muted-foreground">Inactive</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="relative">
          <button onClick={() => setShowFilter(!showFilter)} className="flex items-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors">
            <Filter className="h-4 w-4" /> Filter {roleFilter !== "all" && `(${roleFilter})`}
          </button>
          {showFilter && (
            <div className="absolute right-0 top-full mt-1 z-20 w-48 rounded-lg border border-border bg-card shadow-lg">
              <button onClick={() => { setRoleFilter("all"); setShowFilter(false); }} className={cn("w-full px-4 py-2 text-left text-sm hover:bg-secondary transition-colors", roleFilter === "all" && "font-semibold text-primary")}>All Roles</button>
              {roles.map(r => (
                <button key={r} onClick={() => { setRoleFilter(r); setShowFilter(false); }} className={cn("w-full px-4 py-2 text-left text-sm hover:bg-secondary transition-colors", roleFilter === r && "font-semibold text-primary")}>{r}</button>
              ))}
            </div>
          )}
        </div>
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
                  <button onClick={() => handleToggleStatus(u.id)} className={cn("inline-flex items-center gap-1 text-xs font-medium cursor-pointer", u.status === "active" ? "text-success" : "text-muted-foreground")}>
                    {u.status === "active" ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                    {u.status}
                  </button>
                </td>
                <td className="px-6 py-4 text-xs text-muted-foreground">{u.lastLogin}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleEditUser(u)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Edit User"><UserCog className="h-4 w-4" /></button>
                    <button onClick={() => handleSendEmail(u)} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Send Email"><Mail className="h-4 w-4" /></button>
                    <button onClick={() => setShowDeleteConfirm(u)} className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors" title="Remove User"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-sm text-muted-foreground">No users found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
