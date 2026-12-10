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
  const [latest, featured, flashSale, sofas, beds, wardrobes, categories] = await Promise.all([
    getJson<Product[]>("/api/products/latest?limit=10", []),
    getJson<Product[]>("/api/products/featured?limit=10", []),
    getJson<Product[]>("/api/flash-sale?limit=10", []),
    getJson<Product[]>("/api/products?category=sofa&per_page=10&sort=created_at_desc", []),
    getJson<Product[]>("/api/products?category=bed&per_page=10&sort=created_at_desc", []),
    getJson<Product[]>("/api/products?category=wardrobe&per_page=10&sort=created_at_desc", []),
    fetch(`${getApiUrl()}/api/categories`, { next: { revalidate: 300 } })
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => [] as HomeCategory[]),
  ]);

  const topLevelCategories = (categories as HomeCategory[]).filter(
    (category) => !category.parent_id
  );

  return (
    <div className="home-page home-landing flex-1 bg-white">
      <HomeHero />
      <HomeCategories categories={topLevelCategories} />

      {flashSale.length > 0 && (
        <ProductCarousel
          id="flash-sale"
          title="Flash Sale"
          description="Limited-time deals on selected furniture."
          href="/flash-sale"
          linkLabel="View All Deals"
          products={flashSale}
        />
      )}

      <ProductCarousel
        id="featured-products"
        title="Featured Products"
        description="A considered edit of the pieces our customers come back for."
        tone="dim"
        arrows
        products={featured}
      />

      <ProductCarousel
        id="new-arrivals"
        title="New Arrivals"
        description="Fresh pieces for every room, added weekly."
        arrows
        products={latest}
      />

      <HomeAbout />


      <ProductCarousel
        id="sofas"
        title="Sofas"
        description="Comfort-first sofas built for everyday living."
        href="/category/sofa"
        linkLabel="View All Sofas"
        products={sofas}
      />

      <ProductCarousel
        id="beds"
        title="Beds"
        description="Restful beds crafted from solid wood for every bedroom."
        href="/category/bed"
        linkLabel="View All Beds"
        products={beds}
      />

      <ProductCarousel
        id="wardrobes"
        title="Wardrobes"
        description="Smart storage wardrobes that keep every room organised."
        href="/category/wardrobe"
        linkLabel="View All Wardrobes"
        products={wardrobes}
      />

      <HomeWhyUs />
    </div>
  );
}
