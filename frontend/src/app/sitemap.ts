import type { MetadataRoute } from "next";
import { getApiUrl } from "@/lib/env";

interface Product { slug: string; updated_at?: string }
interface Category { slug: string; updated_at?: string }
interface Blog { slug: string; updated_at?: string }

const API_URL = getApiUrl();

async function getJson<T>(path: string): Promise<T[] | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data)) return data as T[];
    if (data && Array.isArray(data.data)) return data.data as T[];
    return null;
  } catch {
    return null;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://www.luxsofa.com.np";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
  ];

  const [products, categories, blogs] = await Promise.all([
    getJson<Product>("/api/products?status=active&per_page=200&page=1"),
    getJson<Category>("/api/categories"),
    getJson<Blog>("/api/blog?per_page=500&page=1"),
  ]);

  const productUrls = (products || []).map((p) => ({
    url: `${base}/products/${p.slug}`,
    lastModified: p.updated_at ? new Date(p.updated_at) : now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const categoryUrls = (categories || []).map((c) => ({
    url: `${base}/category/${c.slug}`,
    lastModified: c.updated_at ? new Date(c.updated_at) : now,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const blogUrls = (blogs || []).map((b) => ({
    url: `${base}/blog/${b.slug}`,
    lastModified: b.updated_at ? new Date(b.updated_at) : now,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...productUrls, ...categoryUrls, ...blogUrls];
}