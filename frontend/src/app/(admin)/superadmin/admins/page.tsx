"use client";

import { useState, useEffect } from "react";
import { adminApi } from "@/lib/admin-api";
import { Users, Plus, Pencil, Trash2, X, Shield, ShieldCheck } from "lucide-react";
import { PasswordVisibilityButton } from "@/components/ui/password-visibility-button";

interface AdminAccount {
  id: number;
  name: string;
  email: string;
  role: "super_admin" | "staff";
  created_at: string;
}

type FormState = { id: number | null; name: string; email: string; password: string; role: string };

const EMPTY_FORM: FormState = { id: null, name: "", email: "", password: "", role: "staff" };

export default function AdminsPage() {
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [currentUser] = useState(adminApi.getUser());

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const data = await adminApi.get<{ admins: AdminAccount[] }>("/admin/admins");
      setAdmins(data.admins || []);
    } catch (err) {
      console.error("Error fetching admins:", err);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setForm(EMPTY_FORM);
    setError("");
    setShowPassword(false);
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setError("");
    setShowPassword(false);
    setShowModal(true);
  };

  const openEdit = (admin: AdminAccount) => {
    setForm({ id: admin.id, name: admin.name, email: admin.email, password: "", role: admin.role });
    setError("");
    setShowPassword(false);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (!form.id && !form.password) {
      setError("Password is required for new admins.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (form.id) {
        const payload: Record<string, unknown> = { name: form.name, email: form.email, role: form.role };
        if (form.password) payload.password = form.password;
        await adminApi.put(`/admin/admins/${form.id}`, payload);
      } else {
        await adminApi.post("/admin/admins", {
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
        });
      }
      setShowModal(false);
      setForm(EMPTY_FORM);
      setError("");
      setShowPassword(false);
      await fetchAdmins();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save admin");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (admin: AdminAccount) => {
    if (!confirm(`Are you sure you want to delete ${admin.name}?`)) return;
    setDeleting(admin.id);
    try {
      await adminApi.delete(`/admin/admins/${admin.id}`);
      setAdmins((prev) => prev.filter((a) => a.id !== admin.id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete admin");
    } finally {
      setDeleting(null);
    }
  };

  const isSuperAdmin = currentUser?.role === "super_admin";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Manage Admin</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage admin accounts. Roles: <span className="font-medium">superadmin</span> (full
            access) and <span className="font-medium">staff</span> (all access except delete).
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 bg-[var(--primary)] text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Admin
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : admins.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 text-center">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No admin accounts found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Admin</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Created</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admins.map((admin) => {
                  const isCurrent = admin.id === currentUser?.id;
                  return (
                    <tr key={admin.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[var(--primary)] flex items-center justify-center text-white font-semibold">
                            {admin.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800">
                              {admin.name} {isCurrent && <span className="text-xs text-slate-400">(you)</span>}
                            </p>
                            <p className="text-xs text-slate-500">{admin.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full ${
                            admin.role === "super_admin"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-sky-100 text-sky-700"
                          }`}
                        >
                          {admin.role === "super_admin" ? (
                            <ShieldCheck className="w-3 h-3" />
                          ) : (
                            <Shield className="w-3 h-3" />
                          )}
                          {admin.role === "super_admin" ? "Superadmin" : "Staff"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {new Date(admin.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEdit(admin)}
                            className="h-11 w-11 p-0 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {isSuperAdmin && !isCurrent && (
                            <button
                              onClick={() => handleDelete(admin)}
                              disabled={deleting === admin.id}
                              className="h-11 w-11 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={closeModal} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-slate-800">
                {form.id ? "Edit Admin" : "Add New Admin"}
              </h3>
              <button
                onClick={closeModal}
                className="h-11 w-11 p-0 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-neutral-700 mb-1">
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter name"
                  className="w-full h-11 px-4 rounded-lg border border-neutral-300 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 outline-none"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Enter email"
                  className="w-full h-11 px-4 rounded-lg border border-neutral-300 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 outline-none"
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-1">
                  {form.id ? "New password (optional)" : "Password"}
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={form.id ? "Leave blank to keep current" : "Enter password"}
                    className="w-full h-11 px-4 pr-11 rounded-lg border border-neutral-300 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 outline-none"
                  />
                  <PasswordVisibilityButton
                    visible={showPassword}
                    onToggle={() => setShowPassword(!showPassword)}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-neutral-700 mb-1">
                  Role
                </label>
                <select
                  id="role"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full h-11 px-4 rounded-lg border border-neutral-300 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 outline-none"
                >
                  <option value="staff">Staff</option>
                  {isSuperAdmin && <option value="super_admin">Superadmin</option>}
                </select>
                {!isSuperAdmin && (
                  <p className="mt-1 text-xs text-slate-400">
                    Only superadmins can assign the superadmin role.
                  </p>
                )}
              </div>
              {error && (
                <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                  {error}
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={closeModal}
                  className="flex-1 px-5 py-2.5 border-2 border-slate-200 text-slate-600 font-semibold rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 px-5 py-2.5 bg-[var(--primary)] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60"
                >
                  {saving ? "Saving…" : form.id ? "Save Changes" : "Create Admin"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
