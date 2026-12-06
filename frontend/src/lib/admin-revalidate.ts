"use client";

export function triggerRevalidate(paths: string[]): void {
  if (typeof window === "undefined") return;
  const token = localStorage.getItem("admin_token");
  if (!token) return;
  fetch("/api/admin-revalidate", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-token": token },
    body: JSON.stringify({ paths }),
  }).catch(() => {});
}
