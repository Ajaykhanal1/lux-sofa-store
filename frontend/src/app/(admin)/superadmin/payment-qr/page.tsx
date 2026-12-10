"use client";

import { useState, useEffect } from "react";
import { adminApi } from "@/lib/admin-api";
import { MediaPicker } from "@/components/admin/media-picker";

const BANK_FIELDS = [
  { key: "bank_name", label: "Bank name", placeholder: "Bank name" },
  { key: "bank_account_holder", label: "Account holder name", placeholder: "Account holder name" },
  { key: "bank_account_number", label: "Account number", placeholder: "Account number" },
  { key: "whatsapp_number", label: "Official WhatsApp number", placeholder: "Include country code" },
];

export default function AdminPaymentQr() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [mediaPickerFor, setMediaPickerFor] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    adminApi
      .get<Record<string, string>>("/admin/global-settings/payment")
      .then((data) => {
        const next: Record<string, string> = {};
        for (const key of [...BANK_FIELDS.map((field) => field.key), "bank_qr_image"]) {
          next[key] = data?.[key] || "";
        }
        setSettings(next);
      })
      .catch(() => setMessage({ type: "error", text: "Failed to load payment settings" }));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await adminApi.put("/admin/global-settings/payment", { settings });
      setMessage({ type: "success", text: "Payment settings saved successfully!" });
      setTimeout(() => setMessage(null), 3000);
    } catch {
      setMessage({ type: "error", text: "Failed to save payment settings" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Payment Methods</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure Bank Transfer and Cash on Delivery. Other payment methods are no longer available.
        </p>
      </div>

      {message && (
        <div className={`rounded-lg p-4 ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {message.text}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-800">Bank Transfer</h2>
        <p className="mt-1 text-sm text-slate-500">Shown to customers when they choose Bank Transfer at checkout.</p>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {BANK_FIELDS.map((field) => (
            <label key={field.key} className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">{field.label}</span>
              <input
                value={settings[field.key] || ""}
                placeholder={field.placeholder}
                onChange={(event) => setSettings((current) => ({ ...current, [field.key]: event.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-4 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </label>
          ))}
        </div>

        <div className="mt-6 border-t border-slate-200 pt-6">
          <h3 className="text-sm font-medium text-slate-700">Bank QR image (optional)</h3>
          <div className="mt-3 flex items-start gap-4">
            {settings.bank_qr_image ? (
              <div className="flex w-fit flex-col items-center gap-2">
                <div className="flex h-40 w-40 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <img src={settings.bank_qr_image} alt="Bank QR code preview" className="max-h-full max-w-full rounded-md bg-white object-contain p-1" />
                </div>
                <button
                  type="button"
                  onClick={() => setSettings((current) => ({ ...current, bank_qr_image: "" }))}
                  className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-medium text-red-700 hover:text-red-800"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Remove QR
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setMediaPickerFor("bank_qr_image")}
                className="rounded-lg border-2 border-dashed border-slate-200 px-8 py-6 text-sm text-slate-500 hover:border-indigo-400 hover:bg-indigo-50"
              >
                Click to upload bank QR
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Cash on Delivery</h2>
            <p className="mt-1 text-sm text-slate-500">Pay when your furniture order is delivered.</p>
          </div>
          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">Enabled</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="rounded-lg bg-indigo-600 min-h-11 px-6 py-2.5 text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Payment Settings"}
      </button>

      <MediaPicker
        isOpen={mediaPickerFor !== null}
        onClose={() => setMediaPickerFor(null)}
        onSelect={(url) => {
          if (mediaPickerFor) setSettings((current) => ({ ...current, [mediaPickerFor]: url }));
          setMediaPickerFor(null);
        }}
      />
    </div>
  );
}
