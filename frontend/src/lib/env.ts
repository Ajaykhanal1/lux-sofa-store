const REQUIRED_PUBLIC_ENV = ["NEXT_PUBLIC_API_URL"] as const;

const DEV_FALLBACK = "http://localhost:8000";

export function validatePublicEnv(): void {
  if (process.env.NODE_ENV !== "production") return;
  const missing = REQUIRED_PUBLIC_ENV.filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. ` +
        `Set them in .env.production before starting the server.`
    );
  }
}

export function getApiUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (url) return url.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_API_URL is required in production");
  }
  return DEV_FALLBACK;
}

export function getApiBase(): string {
  return `${getApiUrl()}/api`;
}

export function toHttpsMediaUrl(url: string): string {
  if (!/^http:\/\//i.test(url)) return url;
  const host = /^https?:\/\/([^/:]+)/i.exec(url)?.[1] ?? "";
  if (host === "localhost" || host === "127.0.0.1") return url;
  return url.replace(/^http:\/\//i, "https://");
}