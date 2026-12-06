"use client";

import { useRef, useState } from "react";

type Status = "idle" | "submitting" | "sent" | "error";

type FieldErrors = Partial<Record<"name" | "email" | "phone" | "subject" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^(\+977[\s-]?)?9[6-9][0-9]{8}$/;

function inputClass(hasError?: string): string {
  return `w-full rounded-none border bg-white px-4 py-3 text-[14px] text-ink outline-none transition-colors placeholder:text-muted-ink focus:border-brand focus:ring-2 focus:ring-brand/15 ${
    hasError ? "border-[#ef4444]" : "border-line"
  }`;
}

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const submittingRef = useRef(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submittingRef.current) return;

    setError("");
    const form = e.currentTarget;
    const data = new FormData(form);

    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const subject = String(data.get("subject") || "");
    const message = String(data.get("message") || "").trim();

    const errors: FieldErrors = {};
    if (name.length < 2) errors.name = "Please enter your full name.";
    if (!EMAIL_RE.test(email)) errors.email = "Please enter a valid email address.";
    if (!PHONE_RE.test(phone)) errors.phone = "Enter a valid mobile number, e.g. 98XXXXXXXX.";
    if (!subject) errors.subject = "Please choose a topic.";
    if (message.length < 5) errors.message = "Message must be at least 5 characters.";

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    submittingRef.current = true;
    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || "We couldn't send your enquiry.");
      setStatus("sent");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't send your enquiry.");
      setStatus("error");
    } finally {
      submittingRef.current = false;
    }
  }

  if (status === "sent") {
    return (
      <div className="border border-muted-surface bg-muted-surface p-7 text-center">
        <h3 className="text-[18px] font-semibold text-brand">Enquiry sent</h3>
        <p className="mt-2 text-[14px] leading-7 text-brand">
          Thank you for reaching out. Our team will reply within one business day.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-5 text-[13px] font-medium text-brand underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-2 block text-[13px] font-medium text-ink">
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            maxLength={120}
            placeholder="Your name"
            className={inputClass(fieldErrors.name)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
          />
          {fieldErrors.name && (
            <p id="contact-name-error" role="alert" className="mt-1.5 text-[12px] text-[#ef4444]">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="mb-2 block text-[13px] font-medium text-ink">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={200}
            placeholder="Your email"
            className={inputClass(fieldErrors.email)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
          />
          {fieldErrors.email && (
            <p id="contact-email-error" role="alert" className="mt-1.5 text-[12px] text-[#ef4444]">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-phone" className="mb-2 block text-[13px] font-medium text-ink">
            Phone number
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            required
            maxLength={40}
            placeholder="98XXXXXXXX"
            className={inputClass(fieldErrors.phone)}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? "contact-phone-error" : undefined}
          />
          {fieldErrors.phone && (
            <p id="contact-phone-error" role="alert" className="mt-1.5 text-[12px] text-[#ef4444]">
              {fieldErrors.phone}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-subject" className="mb-2 block text-[13px] font-medium text-ink">
            Subject
          </label>
          <select
            id="contact-subject"
            name="subject"
            required
            defaultValue=""
            className={inputClass(fieldErrors.subject)}
            aria-invalid={Boolean(fieldErrors.subject)}
            aria-describedby={fieldErrors.subject ? "contact-subject-error" : undefined}
          >
            <option value="" disabled>
              Select a topic
            </option>
            <option value="order">Order inquiry</option>
            <option value="product">Product question</option>
            <option value="warranty">Warranty / service</option>
            <option value="delivery">Delivery</option>
            <option value="other">Other</option>
          </select>
          {fieldErrors.subject && (
            <p id="contact-subject-error" role="alert" className="mt-1.5 text-[12px] text-[#ef4444]">
              {fieldErrors.subject}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-2 block text-[13px] font-medium text-ink">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          maxLength={4000}
          placeholder="How can we help you?"
          className={`${inputClass(fieldErrors.message)} min-h-[130px] resize-y`}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? "contact-message-error" : undefined}
        />
        {fieldErrors.message && (
          <p id="contact-message-error" role="alert" className="mt-1.5 text-[12px] text-[#ef4444]">
            {fieldErrors.message}
          </p>
        )}
      </div>

      {status === "error" && (
        <div role="alert" className="border border-[#fee2e2] bg-muted-surface p-3 text-[13px] text-[#ef4444]">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex min-h-12 items-center bg-brand px-7 text-[13px] font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "submitting" ? "Sending…" : "Send Enquiry"}
      </button>
    </form>
  );
}
