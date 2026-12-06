"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { PasswordVisibilityButton } from "@/components/ui/password-visibility-button";
import { useAuth } from "@/context/auth-context";

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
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
      await login(email, password);

      const raw = new URLSearchParams(window.location.search).get("redirect");
      const safe = raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/my-account";
      router.push(safe);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <div className="py-12 md:py-20 max-w-sm mx-auto">
        <div className="border border-neutral-200 rounded-2xl p-6 md:p-8 bg-white">
        <h1 className="text-2xl font-semibold text-neutral-900">Login</h1>
        <p className="text-sm text-neutral-500 mt-1">Sign in to your account</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm text-neutral-700 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full h-12 px-3 rounded-lg border border-neutral-300 text-sm focus:border-neutral-900 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-neutral-700 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full h-12 px-3 pr-12 rounded-lg border border-neutral-300 text-sm focus:border-neutral-900 outline-none"
              />
              <PasswordVisibilityButton
                visible={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <Link href="/forgot-password" className="text-neutral-500 hover:text-neutral-900">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-full h-12" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <p className="mt-6 text-sm text-neutral-500 text-center">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-neutral-900 font-medium hover:underline">
            Create one
          </Link>
        </p>
        </div>
      </div>
    </Container>
  );
}
