import { getApiUrl } from "@/lib/env";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_SUBJECTS = new Set(["order", "product", "warranty", "delivery", "other"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^(\+977[\s-]?)?9[6-9][0-9]{8}$/;

function sanitize(value: string): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[<>"'`]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// ponytail: in-memory rate limit per IP, 5/min. Swap for Redis if this runs on multiple instances.
const hits = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (now - (times[times.length - 1] || 0) > RATE_LIMIT_WINDOW_MS) hits.delete(key);
    }
  }
  return recent.length > RATE_LIMIT_MAX;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ message: "Too many requests. Please try again later." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  const honeypot = String(body.website || "").trim();
  if (honeypot) {
    return NextResponse.json({ ok: true });
  }

  const name = sanitize(String(body.name || "")).slice(0, 120);
  const email = sanitize(String(body.email || "")).slice(0, 200);
  const phone = sanitize(String(body.phone || "")).slice(0, 40);
  const subject = sanitize(String(body.subject || "")).slice(0, 40);
  const message = sanitize(String(body.message || "")).slice(0, 4000);

  if (!name || name.length < 2 || !email || !phone || !subject || !message) {
    return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ message: "Invalid email" }, { status: 400 });
  }
  if (!PHONE_RE.test(phone)) {
    return NextResponse.json({ message: "Invalid phone number" }, { status: 400 });
  }
  if (!ALLOWED_SUBJECTS.has(subject)) {
    return NextResponse.json({ message: "Invalid subject" }, { status: 400 });
  }
  if (message.length < 5) {
    return NextResponse.json({ message: "Message too short" }, { status: 400 });
  }

  const API_URL = getApiUrl();
  const res = await fetch(`${API_URL}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ name, email, phone, subject, message }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(
      { message: data.message || "Failed to send message" },
      { status: res.status },
    );
  }

  return NextResponse.json({ ok: true });
}
