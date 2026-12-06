"use client";

import { useState, useEffect, useRef } from "react";
import { adminApi } from "@/lib/admin-api";
import { formatNpr } from "@/lib/utils";

interface PromoCode {
  id: number;
  code: string;
  type: "fixed" | "percent";
  value: string;
  min_order_amount: string | null;
  max_discount: string | null;
  max_uses: number | null;
  used_count: number;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  created_at: string;
}

interface PromoForm {
  code: string;
  type: "fixed" | "percent";
  value: string;
  min_order_amount: string;
  max_discount: string;
  max_uses: string;
  valid_from: string;
  valid_until: string;
  is_active: boolean;
}

const emptyForm: PromoForm = {
  code: "",
  type: "percent",
  value: "",
  min_order_amount: "",
  max_discount: "",
  max_uses: "",
  valid_from: "",
  valid_until: "",
  is_active: true,
};

const toLocalInput = (v: string | null) => {
  if (!v) return "";
  const d = new Date(v.replace(" ", "T"));
  return isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 16);
};

export default function AdminPromoCodes() {
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PromoForm>(emptyForm);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [toDelete, setToDelete] = useState<PromoCode | null>(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchPromos();
  }, []);

  const fetchPromos = async () => {
    try {
      const data = await adminApi.get<PromoCode[]>("/admin/promo-codes");
      setPromos(data);
    } catch (err) {
      console.error("Error fetching promo codes:", err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const openEdit = (promo: PromoCode) => {
    setEditingId(promo.id);
    setForm({
      code: promo.code,
      type: promo.type,
      value: String(Number(promo.value)),
      min_order_amount: promo.min_order_amount ? String(Number(promo.min_order_amount)) : "",
      max_discount: promo.max_discount ? String(Number(promo.max_discount)) : "",
      max_uses: promo.max_uses !== null && promo.max_uses !== undefined ? String(promo.max_uses) : "",
      valid_from: toLocalInput(promo.valid_from),
      valid_until: toLocalInput(promo.valid_until),
      is_active: promo.is_active,
    });
    setFormError("");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    const payload = {
      code: form.code,
      type: form.type,
      value: parseFloat(form.value),
      min_order_amount: form.min_order_amount ? parseFloat(form.min_order_amount) : null,
      max_discount: form.max_discount ? parseFloat(form.max_discount) : null,
      max_uses: form.max_uses ? parseInt(form.max_uses) : null,
      valid_from: form.valid_from ? new Date(form.valid_from).toISOString() : null,
      valid_until: form.valid_until ? new Date(form.valid_until).toISOString() : null,
      is_active: form.is_active,
    };

    try {
      if (editingId) {
        await adminApi.put(`/admin/promo-codes/${editingId}`, payload);
      } else {
        await adminApi.post("/admin/promo-codes", payload);
      }
      setShowModal(false);
      fetchPromos();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save promo code");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!toDelete) return;
    setDeleteLoading(true);
    try {
      await adminApi.delete(`/admin/promo-codes/${toDelete.id}`);
      setShowDeleteModal(false);
      fetchPromos();
    } catch (err) {
      console.error("Error deleting promo code:", err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (v: string | null) => {
    if (!v) return "—";
    const d = new Date(v.replace(" ", "T"));
    return isNaN(d.getTime()) ? v : d.toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
  };

  const formatValue = (promo: PromoCode) => (promo.type === "percent" ? `${Number(promo.value)}%` : formatNpr(promo.value));

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Promo Codes</h1>
          <p className="text-sm text-slate-500 mt-1">Create and manage discount codes applied at checkout</p>
        </div>
        <button
          onClick={openCreate}
          className="min-h-11 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700"
        >
          Add Promo Code
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-500 uppercase">Code</th>
                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-500 uppercase">Discount</th>
                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-500 uppercase">Valid Until</th>
                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="text-right py-3 px-6 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">Loading...</td>
                </tr>
              ) : promos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">No promo codes yet. Click &quot;Add Promo Code&quot; to create one.</td>
                </tr>
              ) : (
                promos.map((promo) => (
                  <tr key={promo.id} className="hover:bg-slate-50">
                    <td className="py-4 px-6">
                      <span className="font-mono font-semibold text-indigo-700">{promo.code}</span>
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-700">
                      {formatValue(promo)}
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-700">{formatDate(promo.valid_until)}</td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 text-xs font-medium rounded-full ${promo.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {promo.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(promo)}
                          className="h-11 w-11 p-0 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => { setToDelete(promo); setShowDeleteModal(true); }}
                          className="h-11 w-11 p-0 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold text-slate-800 mb-4">{editingId ? "Edit Promo Code" : "Add Promo Code"}</h2>

            {formError && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{formError}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Code</label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:border-indigo-500 focus:outline-none uppercase font-mono"
                  placeholder="SAVE10"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Discount Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as "fixed" | "percent" })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:border-indigo-500 focus:outline-none"
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (Rs)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Value</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Valid From</label>
                <DatePicker
                  value={form.valid_from ? form.valid_from.slice(0, 10) : ""}
                  onChange={(d) => setForm({ ...form, valid_from: d })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Valid Until</label>
                <DatePicker
                  value={form.valid_until ? form.valid_until.slice(0, 10) : ""}
                  onChange={(d) => setForm({ ...form, valid_until: d })}
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-slate-700">Active</span>
              </label>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 min-h-11 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 min-h-11 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowDeleteModal(false)} />
          <div className="relative bg-white rounded-lg shadow-xl w-full max-w-sm mx-4 p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">Delete Promo Code</h2>
            <p className="text-sm text-slate-600 mb-4">
              Are you sure you want to delete <span className="font-mono font-semibold">{toDelete.code}</span>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 min-h-11 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleteLoading}
                className="flex-1 min-h-11 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function DatePicker({ value, onChange }: { value: string; onChange: (date: string) => void }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => {
    const d = value ? new Date(value + "T00:00") : new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const firstDay = new Date(view.y, view.m, 1).getDay();
  const today = new Date().toDateString();

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="relative flex-1" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-left flex items-center justify-between gap-2 focus:border-indigo-500 focus:outline-none"
      >
        <span className={value ? "text-slate-800" : "text-slate-400"}>{value || "Select date"}</span>
        <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full mt-1 left-0 z-50 bg-white rounded-xl border border-slate-200 shadow-xl p-3 w-[min(18rem,calc(100vw-2rem))]">
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={() => setView(v => (v.m === 0 ? { y: v.y - 1, m: 11 } : { y: v.y, m: v.m - 1 }))}
              className="h-11 w-11 p-0 text-slate-500 hover:bg-slate-100 rounded-lg"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <span className="text-sm font-semibold text-slate-700">{MONTHS[view.m]} {view.y}</span>
            <button
              type="button"
              onClick={() => setView(v => (v.m === 11 ? { y: v.y + 1, m: 0 } : { y: v.y, m: v.m + 1 }))}
              className="h-11 w-11 p-0 text-slate-500 hover:bg-slate-100 rounded-lg"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map(d => (
              <span key={d} className="text-center text-xs font-semibold text-slate-400 py-1">{d}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (d === null) return <span key={`b${i}`} />;
              const iso = `${view.y}-${String(view.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
              const isSelected = iso === value;
              const isToday = new Date(view.y, view.m, d).toDateString() === today;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => { onChange(iso); setOpen(false); }}
                  className={`w-full aspect-square rounded-lg text-sm flex items-center justify-center transition-colors ${
                    isSelected
                      ? "bg-indigo-600 text-white"
                      : isToday
                      ? "bg-indigo-50 text-indigo-700 font-semibold"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
