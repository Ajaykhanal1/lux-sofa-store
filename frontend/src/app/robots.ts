import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://www.luxsofa.com.np";
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/superadmin", "/my-account", "/checkout", "/cart"] },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}