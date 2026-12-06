"use client";

import { useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { PasswordVisibilityButton } from "@/components/ui/password-visibility-button";

export default function AdminSettings() {
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.new_password !== passwordData.new_password_confirmation) {
      setPasswordMessage({ type: "error", text: "New passwords do not match" });
      return;
    }

    if (passwordData.new_password.length < 8) {
      setPasswordMessage({ type: "error", text: "Password must be at least 8 characters" });
      return;
    }

    setChangingPassword(true);
    setPasswordMessage(null);
    try {
      await adminApi.post("/admin/settings/password", {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password,
        new_password_confirmation: passwordData.new_password_confirmation,
      });
      setPasswordMessage({ type: "success", text: "Password changed successfully!" });
      setPasswordData({ current_password: "", new_password: "", new_password_confirmation: "" });
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch (err) {
      setPasswordMessage({ type: "error", text: "Current password is incorrect" });
    } finally {
      setChangingPassword(false);
    }
  };

  const PasswordField = ({
    label, value, onChange, visible, onToggle, required, minLength,
  }: { label: string; value: string; onChange: (v: string) => void; visible: boolean; onToggle: () => void; required?: boolean; minLength?: number }) => (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-2.5 pr-11 border border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          required={required}
          minLength={minLength}
        />
        <PasswordVisibilityButton
          visible={visible}
          onToggle={onToggle}
          className="text-slate-400 hover:text-slate-600"
        />
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Change your account password</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        {passwordMessage && (
          <div className={`p-4 rounded-lg ${passwordMessage.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
            {passwordMessage.text}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-6">
          <div className="space-y-4">
            <PasswordField
              label="Current Password"
              value={passwordData.current_password}
              onChange={(v) => setPasswordData({ ...passwordData, current_password: v })}
              visible={showCurrent}
              onToggle={() => setShowCurrent(!showCurrent)}
              required
            />
            <PasswordField
              label="New Password"
              value={passwordData.new_password}
              onChange={(v) => setPasswordData({ ...passwordData, new_password: v })}
              visible={showNew}
              onToggle={() => setShowNew(!showNew)}
              required
              minLength={8}
            />
            <PasswordField
              label="Confirm New Password"
              value={passwordData.new_password_confirmation}
              onChange={(v) => setPasswordData({ ...passwordData, new_password_confirmation: v })}
              visible={showConfirm}
              onToggle={() => setShowConfirm(!showConfirm)}
              required
              minLength={8}
            />
          </div>

          <div className="pt-4 border-t border-slate-200">
            <button
              type="submit"
              disabled={changingPassword}
              className="min-h-11 px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {changingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
