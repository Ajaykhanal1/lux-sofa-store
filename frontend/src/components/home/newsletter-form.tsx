"use client";

import { useState } from "react";
import { getApiUrl } from "@/lib/env";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    try {
      const response = await fetch(`${getApiUrl()}/api/newsletter`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = await response.json().catch(() => ({}));
      setStatus(response.ok ? "success" : "error");
      setMessage(
        response.ok
          ? "Thank you — you're on the list."
          : body.message || "We couldn't subscribe you. Please try again."
      );
      if (response.ok) setEmail("");
    } catch {
      setStatus("error");
      setMessage("We couldn't subscribe you. Please try again.");
    }
  }

  return (
    <div className="mt-5 w-full">
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Your email address"
          className="min-w-0 flex-1 rounded-[30px] border border-[#c1c1c1] bg-white px-[25px] py-3 text-sm text-ink placeholder:text-[#b3b3b3] focus:outline-none focus:border-[var(--primary)]"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="shrink-0 rounded-[30px] bg-[var(--primary)] px-[30px] py-[11px] text-sm uppercase text-white transition-colors hover:bg-[var(--primary-dark)] disabled:opacity-60"
          style={{ fontFamily: "'Raleway', sans-serif" }}
        >
          {status === "sending" ? "Subscribing…" : "Subscribe"}
        </button>
      </form>
      <p aria-live="polite" className="mt-3 min-h-5 text-xs text-muted-ink">
        {message}
      </p>
    </div>
  );
}
