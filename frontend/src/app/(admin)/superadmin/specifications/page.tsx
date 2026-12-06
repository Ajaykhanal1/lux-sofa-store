"use client";

import { useState, useEffect } from "react";
import { adminApi } from "@/lib/admin-api";

interface AttributeValue {
  id?: number;
  value: string;
  color?: string | null;
}

interface Attribute {
  id: number;
  name: string;
  type: string;
  values?: AttributeValue[];
}

export default function AdminColorSpecifications() {
  const [attribute, setAttribute] = useState<Attribute | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState("#000000");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchColor = async () => {
    try {
      const data = await adminApi.get<Attribute[]>("/admin/attributes");
      const color = data.find((a) => a.name.toLowerCase() === "color") || null;
      setAttribute(color);
    } catch (err) {
      console.error("Error fetching color specification:", err);
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColor();
  }, []);

  const createColor = async () => {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const created = await adminApi.post<Attribute>("/admin/attributes", { name: "Color" });
      setAttribute(created);
      setSuccess("Color specification created");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSaving(false);
    }
  };

  const saveValues = async (values: AttributeValue[]) => {
    if (!attribute) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const updated = await adminApi.put<Attribute>(`/admin/attributes/${attribute.id}`, {
        values: values.map((v) => ({ value: v.value, color: v.color ?? null })),
      });
      setAttribute(updated);
      setSuccess("Colors saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSaving(false);
      setTimeout(() => setSuccess(""), 2000);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name || !attribute) return;
    const current = attribute.values || [];
    if (current.some((v) => v.value.toLowerCase() === name.toLowerCase())) {
      setError(`"${name}" is already in the list`);
      return;
    }
    setNewName("");
    saveValues([...current, { value: name, color: newColor }]);
  };

  const handleRemove = (value: string) => {
    if (!attribute) return;
    saveValues((attribute.values || []).filter((v) => v.value !== value));
  };

  const handleColorChange = (value: string, color: string) => {
    if (!attribute) return;
    saveValues((attribute.values || []).map((v) => (v.value === value ? { ...v, color } : v)));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Color Specifications</h1>
          <p className="text-sm text-slate-500 mt-1">
            The colors available on products. Every product can pick one of these swatches.
          </p>
        </div>
      </div>

      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
          {success}
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {!attribute ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-sm text-slate-500 mb-4">No color specification yet</p>
          <button
            onClick={createColor}
            disabled={saving}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 text-sm font-medium"
          >
            {saving ? "Creating..." : "Create color specification"}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-slate-50">
              <h2 className="text-base font-semibold text-slate-800">Add a color</h2>
            </div>
            <form onSubmit={handleAdd} className="p-5">
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">Color name</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="w-12 h-11 p-1 border border-slate-200 rounded-lg cursor-pointer bg-white"
                    aria-label="Pick swatch color"
                  />
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg focus:border-indigo-500 outline-none text-sm"
                    placeholder="e.g., Black"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving || !newName.trim()}
                  className="min-h-11 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 text-sm font-medium"
                >
                  {saving ? "Saving..." : "Add Color"}
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-800">Colors</h2>
              <span className="text-sm text-slate-500">{(attribute.values || []).length} total</span>
            </div>
            {(attribute.values || []).length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                <p className="text-sm text-slate-500">No colors yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {(attribute.values || []).map((color) => (
                  <div
                    key={color.id ?? color.value}
                    className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-9 h-9 rounded-lg border border-slate-200 shrink-0"
                        style={{ backgroundColor: color.color || "#cccccc" }}
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 text-sm truncate">{color.value}</p>
                        <p className="text-xs text-slate-400 uppercase">{color.color || "—"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="color"
                        value={color.color || "#cccccc"}
                        onChange={(e) => handleColorChange(color.value, e.target.value)}
                        className="h-11 w-11 p-1 border border-slate-200 rounded-lg cursor-pointer bg-white"
                        aria-label={`Swatch color for ${color.value}`}
                      />
                      <button
                        onClick={() => handleRemove(color.value)}
                        disabled={saving}
                        className="h-11 w-11 p-0 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove color"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
