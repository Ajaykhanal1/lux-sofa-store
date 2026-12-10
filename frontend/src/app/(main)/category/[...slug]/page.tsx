import { cache } from "react";
import { notFound } from "next/navigation";
import ShopPage from "../../shop/shop-content";
import { getApiUrl } from "@/lib/env";
import { jsonLdScript, SITE_URL } from "@/lib/seo";
import type { CategoryNode, Product, ProductsPageResult } from "@/lib/products";

const API_URL = getApiUrl();

const getJson = cache(async <T,>(path: string, revalidate = 300): Promise<T | null> => {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
});

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const categories = (await getJson<CategoryNode[]>(`/api/categories`)) || [];
  const params: { slug: string[] }[] = [];
  for (const c of categories) {
    if (!c.slug) continue;
    params.push({ slug: [c.slug] });
    for (const sub of c.subcategories || []) {
      if (sub.slug) params.push({ slug: [c.slug, sub.slug] });
    }
  }
  return params;
}

async function getDefaultCategoryProducts(slug: string): Promise<{ products: Product[]; total: number; lastPage: number }> {
  if (!slug) return { products: [], total: 0, lastPage: 1 };
  const data = await getJson<ProductsPageResult>(`/api/products?status=active&category=${encodeURIComponent(slug)}&per_page=18&page=1&sort=featured`);
  return {
    products: data?.data || [],
    total: data?.total ?? 0,
    lastPage: data?.last_page ?? 1,
  };
}

async function getCategories(): Promise<CategoryNode[]> {
  return (await getJson<CategoryNode[]>(`/api/categories`, 300)) || [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const categorySlug = slug[slug.length - 1] || "";
  const categories = (await getJson<CategoryNode[]>(`/api/categories`, 300)) || [];
  const found = categories.find((c) => c.slug === categorySlug);
  const name = found?.name || humanizeSlug(categorySlug);
  const title = `${name} | Lux Sofa`;
  return {
    title,
    description: `Shop ${name} online at Lux Sofa. Compare prices and buy ${name.toLowerCase()} in Nepal with genuine products and nationwide delivery.`,
    alternates: { canonical: `/category/${slug.join("/")}` },
    openGraph: {
      title,
      description: `Shop ${name} online at Lux Sofa. Compare prices and buy ${name.toLowerCase()} in Nepal with genuine products and nationwide delivery.`,
      type: "website",
      url: `/category/${slug.join("/")}`,
    },
  };
}

function humanizeSlug(slug: string): string {
  return slug
    .split("-")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ");
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const category = slug[slug.length - 1] || "";
  const [{ products, total, lastPage }, initialCategories] = await Promise.all([
    getDefaultCategoryProducts(category),
    getCategories(),
  ]);

  const isKnownCategory = initialCategories.some(
    (c) =>
      c.slug === category ||
      (c.subcategories || []).some((s) => s.slug === category)
  );
  if (!isKnownCategory) {
    notFound();
  }

  const categoryName =
    initialCategories.find((c) => c.slug === category)?.name || humanizeSlug(category);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryName,
        item: `${SITE_URL}/category/${category}`,
      },
    ],
  };

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: categoryName,
    itemListElement: products.slice(0, 20).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: `${SITE_URL}/products/${p.slug}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(itemListJsonLd) }}
      />
      <ShopPage
        initialProducts={products}
        initialTotal={total}
        initialLastPage={lastPage}
        initialCurrentPage={1}
        initialCategories={initialCategories}
        initialCategory={category}
      />
    </>
  );
}