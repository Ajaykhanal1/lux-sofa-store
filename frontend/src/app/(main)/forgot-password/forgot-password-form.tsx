"use client";
import { getApiUrl } from "@/lib/env";

import { useRef, useState } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { PasswordVisibilityButton } from "@/components/ui/password-visibility-button";

const API_URL = getApiUrl();

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState<"email" | "otp" | "password" | "done">("email");
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const setOtpDigit = (i: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtp((prev) => {
      const next = prev.split("");
      next[i] = digit;
      return next.join("").slice(0, 6);
    });
    if (digit && i < 5) otpRefs.current[i + 1]?.focus();
  };

  const handleOtpKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!digits) return;
    e.preventDefault();
    setOtp(digits);
    otpRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || data.error || "Failed to send OTP");
        return;
      }

      setStage("otp");
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (otp.length !== 6) {
      setError("Please enter the 6-digit OTP");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ email, code: otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || data.error || "Invalid OTP");
        return;
      }

      setStage("password");
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ email, password, password_confirmation: confirmPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || data.error || "Failed to reset password");
        return;
      }

      setStage("done");
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Container>
        <div className="py-10 md:py-16 max-w-lg mx-auto">
          <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--primary)] text-white p-6 md:p-8 relative overflow-hidden">
              <div className="absolute -left-10 -top-10 w-40 h-40 rounded-full bg-white/5" />
              <div className="absolute -right-10 -bottom-14 w-44 h-44 rounded-full bg-white/5" />
              <div className="relative flex items-center gap-4">
                <div className="text-left">
                  {stage === "done" ? (
                    <>
                      <h1 className="text-2xl md:text-3xl font-bold">Password Updated</h1>
                      <p className="text-white/70 text-sm mt-1.5">
                        Your password has been reset successfully
                      </p>
                    </>
                  ) : stage === "otp" ? (
                    <>
                      <h1 className="text-2xl md:text-3xl font-bold">Verify OTP</h1>
                      <p className="text-white/70 text-sm mt-1.5">
                        Enter the 6-digit code sent to your email
                      </p>
                    </>
                  ) : stage === "password" ? (
                    <>
                      <h1 className="text-2xl md:text-3xl font-bold">Reset Password</h1>
                      <p className="text-white/70 text-sm mt-1.5">
                        Enter your new password
                      </p>
                    </>
                  ) : (
                    <>
                      <h1 className="text-2xl md:text-3xl font-bold">Forgot Password</h1>
                      <p className="text-white/70 text-sm mt-1.5">
                        Enter your email to receive an OTP
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 md:p-8">
              {stage === "done" ? (
                <div className="text-center">
                  <div className="p-4 bg-green-50 text-green-700 text-sm rounded-xl border border-green-200/60 mb-6">
                    Your password has been reset successfully. You can now sign in with your new password.
                  </div>
                  <Link href="/login">
                    <Button variant="primary" size="lg" className="w-full !bg-[var(--primary)] hover:!bg-[var(--primary-dark)] rounded-xl h-14 !text-sm uppercase tracking-[0.15em] font-semibold">
                      Back to Login
                    </Button>
                  </Link>
                </div>
              ) : stage === "otp" ? (
                <form onSubmit={verifyOtp} className="space-y-4">
                  {error && (
                    <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-200/60">
                      {error}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-neutral-600 mb-2">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      disabled
                      className="w-full h-16 px-4 rounded-xl border border-neutral-300 bg-neutral-50 text-base text-neutral-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-600 mb-2">OTP Code</label>
                    <div className="grid grid-cols-6 gap-1" onPaste={handleOtpPaste}>
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <input
                          key={i}
                          ref={(el) => { otpRefs.current[i] = el; }}
                          type="text"
                          inputMode="numeric"
                          value={otp[i] || ""}
                          onChange={(e) => setOtpDigit(i, e.target.value)}
                          onKeyDown={(e) => handleOtpKey(i, e)}
                          autoFocus={i === 0}
                          maxLength={1}
                          className="h-12 w-full min-w-0 rounded-xl border border-neutral-300 bg-white text-center text-xl text-[var(--primary)] font-semibold focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 outline-none transition-colors xs:h-14 md:h-16 md:text-2xl"
                        />
                      ))}
                    </div>
                    <p className="text-xs text-neutral-500 mt-2">
                      The OTP expires in 10 minutes. Check your email or the backend logs.
                    </p>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full !bg-[var(--primary)] hover:!bg-[var(--primary-dark)] rounded-xl h-14 !text-sm uppercase tracking-[0.15em] font-semibold"
                    disabled={loading}
                  >
                    {loading ? "Verifying..." : "Verify OTP"}
                  </Button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setStage("email")}
                      className="text-sm text-neutral-500 underline underline-offset-4 hover:text-neutral-700 transition-colors"
                    >
                      Change email
                    </button>
                  </div>
                </form>
              ) : stage === "password" ? (
                <form onSubmit={resetPassword} className="space-y-4">
                  {error && (
                    <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-200/60">
                      {error}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-neutral-600 mb-2">New Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        required
                        minLength={8}
                        className="w-full h-16 pl-12 pr-12 rounded-xl border border-neutral-300 bg-white text-base focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 outline-none transition-colors"
                      />
                      <svg className="w-5 h-5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <PasswordVisibilityButton
                        visible={showPassword}
                        onToggle={() => setShowPassword(!showPassword)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-600 mb-2">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your new password"
                        required
                        minLength={8}
                        className="w-full h-16 pl-4 pr-12 rounded-xl border border-neutral-300 bg-white text-base focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 outline-none transition-colors"
                      />
                      <PasswordVisibilityButton
                        visible={showConfirmPassword}
                        onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full !bg-[var(--primary)] hover:!bg-[var(--primary-dark)] rounded-xl h-14 !text-sm uppercase tracking-[0.15em] font-semibold"
                    disabled={loading}
                  >
                    {loading ? "Resetting..." : "Reset Password"}
                  </Button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setStage("otp")}
                      className="text-sm text-neutral-500 underline underline-offset-4 hover:text-neutral-700 transition-colors"
                    >
                      Back to OTP
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={sendOtp} className="space-y-4">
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
                        placeholder="you@example.com"
                        required
                        className="w-full h-16 pl-12 pr-4 rounded-xl border border-neutral-300 bg-white text-base focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full !bg-[var(--primary)] hover:!bg-[var(--primary-dark)] rounded-xl h-14 !text-sm uppercase tracking-[0.15em] font-semibold"
                    disabled={loading}
                  >
                    {loading ? "Sending..." : "Send OTP"}
                  </Button>

                  <div className="mt-1 pt-2 border-t border-neutral-100 text-center">
                    <p className="text-sm text-neutral-500">
                      Remember your password?{" "}
                      <Link
                        href="/login"
                        className="text-[var(--primary)] font-medium hover:underline underline-offset-4 transition-colors"
                      >
                        Sign in
                      </Link>
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
