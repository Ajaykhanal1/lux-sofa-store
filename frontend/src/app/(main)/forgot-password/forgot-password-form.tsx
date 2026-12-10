"use client";
import { getApiUrl } from "@/lib/env";

import { useRef, useState } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { PasswordVisibilityButton } from "@/components/ui/password-visibility-button";

const API_URL = getApiUrl();

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)]";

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

  const heading =
    stage === "done"
      ? { title: "Password Updated", subtitle: "Your password has been reset" }
      : stage === "otp"
        ? { title: "Verify OTP", subtitle: "Enter the 6-digit code sent to your email" }
        : stage === "password"
          ? { title: "Reset Password", subtitle: "Enter your new password" }
          : { title: "Forgot Password", subtitle: "Enter your email to receive an OTP" };

  const inputClass =
    "h-12 w-full border border-[#DCD5CB] bg-white px-3 text-sm text-[#1F1C19] outline-none transition-colors placeholder:text-[#A8A096] focus:border-[#1F1C19] disabled:bg-[#F7F5F1] disabled:text-[#8A8278]";
  const btnClass = `flex min-h-12 w-full items-center justify-center gap-2 bg-[#1F1C19] font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[var(--primary)] disabled:opacity-60 ${focusRing}`;
  const labelClass =
    "mb-2 block font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6F6960]";

  return (
    <Container>
      <div className="mx-auto max-w-md py-12 md:py-16">
        <div className="mb-8 text-center">
          <p className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
            Lux Sofa
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-[26px] font-extrabold uppercase leading-tight tracking-[0.05em] text-[#1F1C19]">
            {heading.title}
          </h1>
          <p className="mt-2 text-sm text-[#6F6960]">{heading.subtitle}</p>
        </div>

        <div className="border border-[#DCD5CB] bg-white p-6 md:p-8">
          {stage === "done" ? (
            <div className="text-center">
              <div className="mb-6 border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                Your password has been reset successfully. You can now sign in with your new password.
              </div>
              <Link href="/login" className={btnClass}>
                Back to Login
              </Link>
            </div>
          ) : stage === "otp" ? (
            <form onSubmit={verifyOtp} className="space-y-6">
              {error && (
                <div className="border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div>
                <label className={labelClass}>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>OTP Code</label>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6" onPaste={handleOtpPaste}>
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
                      className={`h-12 w-full min-w-0 border border-[#DCD5CB] bg-white text-center text-xl font-semibold text-[#1F1C19] outline-none transition-colors focus:border-[#1F1C19] md:h-14 ${focusRing}`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs text-[#8A8278]">
                  The OTP expires in 10 minutes. Check your email or the backend logs.
                </p>
              </div>

              <button type="submit" disabled={loading} className={btnClass}>
                {loading ? "Verifying..." : "Verify OTP"}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setStage("email")}
                  className={`text-sm text-[#6F6960] underline-offset-4 transition-colors hover:text-[#1F1C19] hover:underline ${focusRing}`}
                >
                  Change email
                </button>
              </div>
            </form>
          ) : stage === "password" ? (
            <form onSubmit={resetPassword} className="space-y-6">
              {error && (
                <div className="border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div>
                <label className={labelClass}>New Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    required
                    minLength={8}
                    className={`${inputClass} pr-12`}
                  />
                  <PasswordVisibilityButton
                    visible={showPassword}
                    onToggle={() => setShowPassword(!showPassword)}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    required
                    minLength={8}
                    className={`${inputClass} pr-12`}
                  />
                  <PasswordVisibilityButton
                    visible={showConfirmPassword}
                    onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className={btnClass}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setStage("otp")}
                  className={`text-sm text-[#6F6960] underline-offset-4 transition-colors hover:text-[#1F1C19] hover:underline ${focusRing}`}
                >
                  Back to OTP
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={sendOtp} className="space-y-6">
              {error && (
                <div className="border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div>
                <label className={labelClass}>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className={inputClass}
                />
              </div>

              <button type="submit" disabled={loading} className={btnClass}>
                {loading ? "Sending..." : "Send OTP"}
              </button>

              <div className="border-t border-[#E8E2D9] pt-2 text-center">
                <p className="text-sm text-[#6F6960]">
                  Remember your password?{" "}
                  <Link
                    href="/login"
                    className={`font-medium text-[var(--primary)] underline-offset-4 hover:underline ${focusRing}`}
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </Container>
  );
}
