export const BLOG_CATEGORIES = [
  "Sofa Buying Guides",
  "Sofa Designs",
  "Custom Furniture",
  "Furniture Materials",
  "Home & Living",
] as const;

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  category: string | null;
  excerpt: string | null;
  content?: string;
  featured_image: string | null;
  status: string;
  published_at: string;
  updated_at?: string;
  views: number;
  reading_time?: number;
  seo_title?: string | null;
  seo_description?: string | null;
  seo_keywords?: string | null;
  seo_canonical?: string | null;
  seo_og_title?: string | null;
  seo_og_description?: string | null;
  seo_og_image?: string | null;
  seo_robots?: string | null;
}

export function readingTime(words: number): number {
  return Math.max(1, Math.ceil(words / 200));
}

export function articleDate(value?: string | null): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function tableOfContents(html: string): { id: string; label: string; level: number }[] {
  const items: { id: string; label: string; level: number }[] = [];
  const heading = /<h([23])\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = heading.exec(html)) !== null) {
    items.push({
      level: Number(match[1]),
      id: match[2],
      label: match[3].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim(),
    });
  }
  return items;
}
