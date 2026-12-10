"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { adminApi } from "@/lib/admin-api";
import { PasswordVisibilityButton } from "@/components/ui/password-visibility-button";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)]";

export default function SuperAdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await adminApi.login(email, password);
      localStorage.setItem("admin_token", response.token);
      localStorage.setItem("admin_user", JSON.stringify(response.user));
      router.push("/superadmin/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F5F1] px-4 py-12 text-[#1F1C19]">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
            Lux Sofa
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-[26px] font-extrabold uppercase leading-tight tracking-[0.05em]">
            Admin Portal
          </h1>
          <p className="mt-2 text-sm text-[#6F6960]">Sign in to manage your store</p>
        </div>

        <div className="border border-[#DCD5CB] bg-white p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <div>
              <label className="mb-2 block font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6F6960]">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`h-12 w-full border border-[#DCD5CB] bg-white px-3 text-sm outline-none transition-colors focus:border-[#1F1C19] ${focusRing}`}
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6F6960]">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`h-12 w-full border border-[#DCD5CB] bg-white px-3 pr-12 text-sm outline-none transition-colors focus:border-[#1F1C19] ${focusRing}`}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <PasswordVisibilityButton
                  visible={showPassword}
                  onToggle={() => setShowPassword(!showPassword)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" className="h-4 w-4 border-[#DCD5CB] accent-[var(--primary)]" />
                <span className="text-[#6F6960]">Remember me</span>
              </label>
              <Link
                href="/superadmin/forgot-password"
                className={`text-[#6F6960] underline-offset-4 transition-colors hover:text-[#1F1C19] hover:underline ${focusRing}`}
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`flex min-h-12 w-full items-center justify-center gap-2 bg-[#1F1C19] font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[var(--primary)] disabled:opacity-60 ${focusRing}`}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center font-[family-name:var(--font-lux)] text-[10px] uppercase tracking-[0.18em] text-[#8A8278]">
          © {new Date().getFullYear()} Lux Sofa
        </p>
      </div>
    </main>
  );
}
