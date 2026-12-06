"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { adminApi } from "@/lib/admin-api";
import { PasswordVisibilityButton } from "@/components/ui/password-visibility-button";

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
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 50%, var(--secondary) 100%)" }}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl border border-white/20 shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--primary)] text-white p-6 md:p-8 relative overflow-hidden">
            <div className="absolute -left-10 -top-10 w-40 h-40 rounded-full bg-white/5" />
            <div className="absolute -right-10 -bottom-14 w-44 h-44 rounded-full bg-white/5" />
            <div className="relative flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white p-1 flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "var(--primary)" }}>
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="text-left">
                <h1 className="text-2xl md:text-3xl font-bold">Admin Portal</h1>
                <p className="text-white/70 text-sm mt-1.5">
                  Sign in to manage your store
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-200/60">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-neutral-600 mb-2">Email Address</label>
                <div className="relative">
                  <svg className="w-5 h-5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-16 pl-12 pr-4 rounded-xl border border-neutral-300 bg-white text-base focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 outline-none transition-colors"
                    placeholder="enter your email"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-600 mb-2">Password</label>
                <div className="relative">
                  <svg className="w-5 h-5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-16 pl-12 pr-12 rounded-xl border border-neutral-300 bg-white text-base focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 outline-none transition-colors"
                    placeholder="Enter your password"
                    required
                  />
                  <PasswordVisibilityButton
                    visible={showPassword}
                    onToggle={() => setShowPassword(!showPassword)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-neutral-300 text-[var(--primary)] focus:ring-[var(--primary)]/30" />
                  <span className="text-neutral-600">Remember me</span>
                </label>
                <Link href="/superadmin/forgot-password" className="text-[var(--primary)] hover:underline underline-offset-4 transition-colors">Forgot password?</Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 rounded-xl text-sm uppercase tracking-[0.15em] font-semibold text-white disabled:opacity-60 flex items-center justify-center gap-2 transition-colors"
                style={{ backgroundColor: "var(--primary)" }}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
