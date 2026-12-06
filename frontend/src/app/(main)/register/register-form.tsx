"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { PasswordVisibilityButton } from "@/components/ui/password-visibility-button";

export function RegisterForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!/^[0-9+\s()-]{7,20}$/.test(formData.phone.trim())) {
      setError("Please enter a valid phone number");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (!acceptedTerms) {
      setError("Please accept the privacy policy and terms of service");
      return;
    }

    setLoading(true);

    try {
      const registerResponse = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone.trim(),
          password: formData.password,
        }),
      });

      const registerData = await registerResponse.json();

      if (!registerResponse.ok) {
        throw new Error(registerData.message || registerData.error || "Registration failed");
      }

      const loginResponse = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ email: formData.email, password: formData.password }),
      });

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(loginData.message || loginData.error || "Login failed");
      }

      if (loginData.token && loginData.user) {
        localStorage.setItem('auth_token', loginData.token);
        localStorage.setItem('auth_user', JSON.stringify(loginData.user));
        window.dispatchEvent(new Event('storage'));
      }

      setSuccess("Account created! Redirecting...");
      setTimeout(() => {
        router.push("/my-account");
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full h-12 px-3 rounded-lg border border-neutral-300 text-sm focus:border-neutral-900 outline-none";

  return (
    <Container>
      <div className="py-12 md:py-20 max-w-sm mx-auto">
        <div className="border border-neutral-200 rounded-2xl p-6 md:p-8 bg-white">
          <h1 className="text-2xl font-semibold text-neutral-900">Create Account</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Register to explore our premium furniture collection.
          </p>

          <form onSubmit={handleRegister} className="mt-8 space-y-4">
            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-200">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 bg-green-50 text-green-600 text-sm rounded-lg border border-green-200">
                {success}
              </div>
            )}

            <div>
              <label className="block text-sm text-neutral-700 mb-1.5">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm text-neutral-700 mb-1.5">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="off"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm text-neutral-700 mb-1.5">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                autoComplete="tel"
                inputMode="tel"
                pattern="[0-9+\s()-]{7,20}"
                maxLength={20}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm text-neutral-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="new-password"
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

            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-neutral-300"
              />
              <span className="text-sm text-neutral-600">
                I agree to the{" "}
                <Link href="/terms-and-conditions" className="underline text-neutral-900">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy-policy" className="underline text-neutral-900">
                  Privacy Policy
                </Link>
              </span>
            </label>

            <Button type="submit" className="w-full h-12" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <p className="mt-6 text-sm text-neutral-500 text-center">
            Already have an account?{" "}
            <Link href="/login" className="text-neutral-900 font-medium hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </Container>
  );
}
