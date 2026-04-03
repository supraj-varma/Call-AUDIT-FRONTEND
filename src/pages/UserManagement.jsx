import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import {
  Users,
  ShieldCheck,
  UserPlus,
  Mail,
  Trash2,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  UserCheck,
  X,
  Pencil,
  Key,
  User,
  AlertCircle,
  Phone,
} from "lucide-react";
import { cn, Button, Input } from "../components/ui";
import { authService } from "../utils/api";

const UserRow = ({ user, onEdit, onDelete }) => {
  const getRoleStyle = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.1)]";
      case "auditor":
        return "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.1)]";
      case "mentor":
        return "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20 shadow-[0_0_10px_rgba(139,92,246,0.1)]";
      default:
        // user
        return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
    }
  };

  const isProtectedUser = user.email === 'admin@codegnan.com';

  return (
    <tr className="group hover:bg-muted/50 transition-colors">
      <td className="px-4 sm:px-8 py-4 sm:py-5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 border border-border shadow-inner">
            <User className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-foreground font-medium">{user.name || "Personnel Node"}</span>
            <span className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3 h-3" /> {user.email}
              {user.phone && (
                <>
                  <span className="opacity-30">•</span>
                  <Phone className="w-3 h-3" /> {user.phone}
                </>
              )}
            </span>
          </div>
        </div>
      </td>
      <td className="px-4 sm:px-8 py-4 sm:py-5">
        <span className={cn(
          "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide border",
          getRoleStyle(user.role)
        )}>
          <ShieldCheck className="w-3 h-3" />
          {user.role}
        </span>
      </td>
      <td className="px-4 sm:px-8 py-4 sm:py-5 text-right">
        {!isProtectedUser ? (
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEdit(user);
              }}
              title="Edit Clearance"
              className="text-muted-foreground hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors p-2 hover:bg-cyan-500/10 rounded-lg"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(user)}
              title="Revoke Access"
              className="text-muted-foreground hover:text-red-600 dark:hover:text-red-400 transition-colors p-2 hover:bg-red-500/10 rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-2 opacity-20 cursor-not-allowed" title="Master account: Operations restricted">
            <div className="p-2">
              <Pencil className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="p-2">
              <Trash2 className="w-4 h-4 text-muted-foreground" />
            </div>
          </div>
        )}
      </td>
    </tr>
  );
};

const UserManagementPage = () => {
  const [personnel, setPersonnel] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Add Member Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("User");
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState(null);
  const [addSuccess, setAddSuccess] = useState(null);

  const fetchRegistry = async () => {
    setIsLoading(true);
    try {
      const { data } = await authService.getUsers();
      const admins = (data.admins || []).map((u) => ({
        ...u,
        role: "Admin",
        active: true,
        permissions: "Full Access",
      }));
      const members = (data.members || []).map((u) => {
        const isAuditor = u.name && u.name.includes("[AUDITOR]");
        return {
          ...u,
          name: isAuditor ? u.name.replace(" [AUDITOR]", "") : u.name,
          role: isAuditor ? "Auditor" : "User",
          active: false,
          permissions: isAuditor ? "Audit Access" : "Standard Access",
        };
      });
      setPersonnel([...admins, ...members]);
    } catch (err) {
      console.error("Failed to sync personnel nodes", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistry();
  }, []);

  const handleUpdateRole = async (newRole) => {
    if (!editingUser || isUpdating) return;
    setIsUpdating(true);
    try {
      if (editingUser.role === "User" && newRole === "Admin") {
        await authService.promoteMember(editingUser.id);
      } else if (editingUser.role === "Admin" && newRole === "User") {
        await authService.demoteAdmin(editingUser.id);
      } else if (editingUser.role === "Auditor" && newRole === "Admin") {
        await authService.promoteMember(editingUser.id);
      } else if (editingUser.role === "Admin" && newRole === "Auditor") {
        alert("Cannot safely convert Admin to Auditor right now. Delete and re-deploy.");
      } else if (
        (editingUser.role === "User" && newRole === "Auditor") ||
        (editingUser.role === "Auditor" && newRole === "User")
      ) {
        alert("Cannot modify Audit clearance directly. Delete and re-deploy agent.");
      }
      await fetchRegistry();
      setEditingUser(null);
    } catch (err) {
      alert("Role synchronization failure. Check administrative clearance.");
    } finally {
      setIsUpdating(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingUser || isUpdating) return;
    setIsUpdating(true);
    try {
      await authService.deleteMember(deletingUser.id);
      setPersonnel(personnel.filter((p) => p.id !== deletingUser.id));
      setDeletingUser(null);
    } catch (err) {
      alert("Node deletion failed. Integrity mismatch.");
    } finally {
      setIsUpdating(false);
    }
  };

  // ── Strict Password Validation (from legacy frontend) ──
  const handleAddMember = async (e) => {
    e.preventDefault();
    setAddError(null);
    setAddSuccess(null);
    setAddLoading(true);

    // Password validation rules
    if (newPassword.length < 8) {
      setAddError("Password must be at least 8 characters long.");
      setAddLoading(false);
      return;
    }
    if (newPassword.length > 50) {
      setAddError("Password cannot exceed 50 characters.");
      setAddLoading(false);
      return;
    }
    if (!/^[A-Z]/.test(newPassword)) {
      setAddError("Password must start with a capital letter.");
      setAddLoading(false);
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
      setAddError("Password must contain at least one special character.");
      setAddLoading(false);
      return;
    }

    try {
      const finalName = newRole === "Auditor" ? `${newName} [AUDITOR]` : newName;
      const { data } = await authService.addMember({
        email: newEmail,
        password: newPassword,
        name: finalName,
        phone: newPhone,
      });
      
      // If Admin role was selected, promote immediately
      if (newRole === "Admin" && data.user_id) {
        await authService.promoteMember(data.user_id);
      }

      setAddSuccess(`${newName} deployed as ${newRole} successfully.`);
      setNewName("");
      setNewEmail("");
      setNewPhone("");
      setNewPassword("");
      setNewRole("User");
      fetchRegistry();
      // Auto-close after a delay
      setTimeout(() => {
        setShowAddForm(false);
        setAddSuccess(null);
      }, 2000);
    } catch (err) {
      setAddError(
        err.response?.data?.detail ||
          "Failed to deploy agent. Check administrative clearance.",
      );
    } finally {
      setAddLoading(false);
    }
  };

  const content = (
    <div className="flex flex-col relative w-full">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 dark:from-amber-400 dark:to-orange-500 text-transparent bg-clip-text tracking-tight animate-fade-in">
            User Command Center
          </h1>
          <p className="text-muted-foreground mt-1 font-light text-sm sm:text-base animate-fade-in" style={{ animationDelay: '100ms' }}>
            Administer access protocols and user roles
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl shadow-lg shadow-cyan-900/20 font-semibold transition-all border border-cyan-500/20 text-sm sm:text-base animate-fade-in"
          style={{ animationDelay: '200ms' }}
        >
          <UserPlus className="w-4 h-4" />
          <span>Deploy New Agent</span>
        </button>
      </header>

      <div className="bg-card/60 backdrop-blur-xl rounded-2xl border border-border shadow-2xl flex flex-col animate-fade-in" style={{ animationDelay: '300ms' }}>
        <div className="p-6 border-b border-border flex items-center justify-between bg-muted/20 shrink-0">
          <h2 className="text-lg font-medium text-foreground">Active Personnel</h2>
          <span className="px-3 py-1 bg-cyan-500/10 rounded-full text-xs font-mono text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
            {personnel.length} RECORDS
          </span>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          {isLoading ? (
            <div className="flex-1 h-full flex flex-col items-center justify-center gap-6 opacity-60">
              <Loader2 className="w-12 h-12 animate-spin text-cyan-500" />
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Syncing Personnel...
              </p>
            </div>
          ) : (
            <table className="w-full text-left min-w-[500px]">
              <thead className="bg-muted/50 text-xs uppercase font-semibold text-muted-foreground tracking-wider sticky top-0 z-10">
                <tr>
                  <th className="px-4 sm:px-8 py-4 sm:py-5">Identity</th>
                  <th className="px-4 sm:px-8 py-4 sm:py-5">Clearance Level</th>
                  <th className="px-4 sm:px-8 py-4 sm:py-5 text-right">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {personnel.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    onEdit={(u) => setEditingUser(u)}
                    onDelete={(u) => setDeletingUser(u)}
                  />
                ))}
                {personnel.length === 0 && (
                  <tr>
                    <td
                      colSpan="3"
                      className="py-20 text-center text-muted-foreground text-sm font-medium tracking-wide italic"
                    >
                      No active personnel records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ══════════ ADD MEMBER MODAL ══════════ */}
      {showAddForm && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-card border border-border w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col gap-6 p-6 sm:p-8 animate-fade-in my-auto max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-start sticky top-0 bg-card z-10 pb-2">
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold text-foreground">
                  Deploy New Agent
                </h2>
                <p className="text-sm font-medium text-muted-foreground">
                  Create a new team member with specific clearance
                </p>
              </div>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setAddError(null);
                  setAddSuccess(null);
                }}
                className="text-muted-foreground hover:text-foreground transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    required
                    placeholder="e.g. Jane Doe"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full h-11 pl-10 pr-4 bg-muted/50 border border-border rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    required
                    type="email"
                    placeholder="jane@company.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full h-11 pl-10 pr-4 bg-muted/50 border border-border rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full h-11 pl-10 pr-4 bg-muted/50 border border-border rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1">
                  Clearance Role
                </label>
                <div className="grid grid-cols-3 gap-3 mt-1">
                  {[
                    { id: "User", label: "Member", icon: Users },
                    { id: "Auditor", label: "Auditor", icon: ShieldCheck },
                    { id: "Admin", label: "Admin", icon: ShieldAlert },
                  ].map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setNewRole(role.id)}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left",
                        newRole === role.id
                          ? "bg-cyan-500/10 border-cyan-500/50"
                          : "bg-muted/30 border-transparent hover:border-cyan-500/20"
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center",
                        newRole === role.id ? "bg-cyan-500 text-white" : "bg-muted text-muted-foreground"
                      )}>
                        <role.icon className="w-4 h-4" />
                      </div>
                      <span className={cn("text-sm font-bold", newRole === role.id ? "text-cyan-600 dark:text-cyan-400" : "text-foreground")}>
                        {role.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1">
                  Secure Password
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    required
                    type="password"
                    placeholder="e.g. Welcome@123"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-11 pl-10 pr-4 bg-muted/50 border border-border rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>
                <p className="text-[10px] sm:text-xs font-medium text-muted-foreground px-1 mt-1">
                  Must start with a capital letter • contain a special character • min 8 chars
                </p>
              </div>

              {addError && (
                <div className="flex items-center gap-2.5 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-600 dark:text-red-400">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p className="text-sm font-medium">{addError}</p>
                </div>
              )}

              {addSuccess && (
                <div className="flex items-center gap-2.5 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <p className="text-sm font-medium">{addSuccess}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4 sticky bottom-0 bg-card">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setAddError(null);
                    setAddSuccess(null);
                  }}
                  className="flex-1 h-11 rounded-xl bg-muted/50 hover:bg-muted text-foreground font-semibold text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addLoading}
                  className="flex-1 h-11 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-sm transition-all shadow-md shadow-cyan-900/20 flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {addLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Deploy Agent"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════ EDIT MODAL ══════════ */}
      {editingUser && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-card border border-border w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col gap-6 p-6 sm:p-8 animate-fade-in my-auto max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold text-foreground">
                  Modify Clearance Level
                </h2>
                <p className="text-sm font-medium text-muted-foreground">
                  Target: {editingUser.name || editingUser.email}
                </p>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="text-muted-foreground hover:text-foreground transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  role: "User",
                  label: "Member",
                  desc: "Counselor Access",
                  icon: Users,
                },
                {
                  role: "Auditor",
                  label: "Auditor",
                  desc: "Quality Auth",
                  icon: ShieldCheck,
                },
                {
                  role: "Admin",
                  label: "Admin",
                  desc: "System Admin",
                  icon: ShieldAlert,
                },
              ].map((card) => (
                <button
                  key={card.role}
                  onClick={() =>
                    handleUpdateRole(card.role)
                  }
                  disabled={isUpdating}
                  className={cn(
                    "flex flex-col gap-3 p-5 rounded-2xl border-2 text-left transition-all relative overflow-hidden",
                    editingUser.role === card.role
                      ? "bg-cyan-500/10 border-cyan-500/50 shadow-lg shadow-cyan-500/10"
                      : "bg-muted/30 border-transparent hover:border-cyan-500/30",
                  )}
                >
                  <div
                    className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center transition-all",
                      editingUser.role === card.role
                        ? "bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/30"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    <card.icon className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span
                      className={cn(
                        "text-sm font-bold",
                        editingUser.role === card.role
                          ? "text-cyan-600 dark:text-cyan-400"
                          : "text-foreground",
                      )}
                    >
                      {card.label}
                    </span>
                    <p className="text-xs font-medium text-muted-foreground">
                      {card.desc}
                    </p>
                  </div>
                  {isUpdating && editingUser.role !== card.role && (
                    <div className="absolute inset-0 bg-background/50 flex items-center justify-center backdrop-blur-[1px]">
                       <Loader2 className="w-5 h-5 animate-spin text-cyan-500" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ══════════ DELETE MODAL ══════════ */}
      {deletingUser && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-card border border-border w-full max-w-sm rounded-3xl shadow-2xl flex flex-col gap-6 p-8 animate-in zoom-in-95 duration-300">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="h-16 w-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-600">
                <Trash2 className="w-8 h-8" />
              </div>
              
              <div className="flex flex-col gap-1.5">
                <h2 className="text-xl font-bold text-foreground tracking-tight">
                  Remove Personnel?
                </h2>
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                  Are you sure you want to permanently revoke access for <strong className="text-foreground">{deletingUser.name || deletingUser.email}</strong>? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 h-11 rounded-xl font-semibold text-sm transition-all border-border hover:bg-muted"
                onClick={() => setDeletingUser(null)}
                disabled={isUpdating}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-all shadow-lg shadow-red-500/20 flex items-center justify-center"
                onClick={confirmDelete}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Delete Account"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return <Layout childrenBySection={content} title="User Command Center" subtitle="Administer access protocols and user roles" />;
};

export default UserManagementPage;
