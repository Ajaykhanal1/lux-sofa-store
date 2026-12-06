import type { Metadata } from "next";

import { getApiUrl } from "@/lib/env";
import type { Product } from "@/lib/products";
import { HomeHero } from "@/components/home/home-hero";
import { ProductCarousel } from "@/components/home/home-product-carousel";
import { HomeCategories, type HomeCategory } from "@/components/home/home-categories";
import { HomeAbout } from "@/components/home/home-about";
import { HomeWhyUs } from "@/components/home/home-why-us";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Lux Sofa | Premium Sofas & Furniture in Nepal",
  description:
    "Shop handcrafted sofas, beds, wardrobes and dining furniture in Nepal. Solid wood, honest prices and delivery across the country.",
};

async function getJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${getApiUrl()}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return fallback;
    const data = await res.json();
    return (Array.isArray(data) ? data : (data?.data ?? fallback)) as T;
  } catch {
    return fallback;
  }
}

export default async function Home() {
  const [latest, featured, sofas, trending, categories] = await Promise.all([
    getJson<Product[]>("/api/products/latest?limit=10", []),
    getJson<Product[]>("/api/products/featured?limit=10", []),
    getJson<Product[]>("/api/products?category=sofa&per_page=10&sort=created_at_desc", []),
    getJson<Product[]>("/api/products?per_page=10&sort=top_selling", []),
    fetch(`${getApiUrl()}/api/categories`, { next: { revalidate: 300 } })
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => [] as HomeCategory[]),
  ]);

  const featuredIds = new Set(featured.map((product) => product.id));
  const justForYou = [...latest, ...sofas]
    .filter((product, index, all) => all.findIndex((p) => p.id === product.id) === index)
    .filter((product) => !featuredIds.has(product.id))
    .slice(0, 10);

  const topLevelCategories = (categories as HomeCategory[]).filter(
    (category) => !category.parent_id
  );

  return (
    <div className="home-page home-landing flex-1 bg-white">
      <HomeHero />
      <HomeCategories categories={topLevelCategories} />

      <ProductCarousel
        id="new-arrivals"
        title="New Arrivals"
        description="Fresh pieces for every room, added weekly."
        products={latest}
      />

      <ProductCarousel
        id="featured-products"
        title="Featured Products"
        description="A considered edit of the pieces our customers come back for."
        href="/shop"
        linkLabel="View All Products"
        variant="grid"
        tone="dim"
        products={featured}
      />

      <HomeAbout />


      <ProductCarousel
        id="trending-products"
        title="Trending Products"
        description="Most loved by our customers this season."
        href="/shop"
        linkLabel="View All Products"
        variant="grid"
        tone="dim"
        products={trending}
      />

      <ProductCarousel
        id="just-for-you"
        title="Just For You"
        description="Picked from what you have been browsing."
        products={justForYou}
      />

      <HomeWhyUs />
    </div>
  );
}
