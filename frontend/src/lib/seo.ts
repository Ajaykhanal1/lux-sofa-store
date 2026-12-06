import sanitizeHtml from "sanitize-html";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.luxsofa.com.np";

const strip = (value: string): string =>
  sanitizeHtml(value ?? "", {
    allowedTags: [],
    allowedAttributes: {},
  })
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// ponytail: meta descriptions capped at 155 chars; strip tags first so products don't leak HTML
export function metaDescription(html: string, fallback: string, max = 155): string {
  const text = strip(html);
  if (!text) return fallback;
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

/**
 * JSON-LD is injected into a <script> element, where "</script>" would end the
 * element early. Escaping "<" and "&" as unicode escapes keeps the JSON valid
 * and the payload inert.
 */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/&/g, "\\u0026");
}

// ponytail: long product names truncate in the SERP anyway; cap titles at 60 chars
export function metaTitle(title: string, brand: string, max = 60): string {
  const part = title.length > max ? `${title.slice(0, max).trimEnd()}…` : title;
  return `${part} | ${brand}`;
}