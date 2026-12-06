import ShopPage from "./shop-content";
import { getApiUrl } from "@/lib/env";
import type { CategoryNode, ProductsPageResult } from "@/lib/products";

export const metadata = {
  title: "Shop | Lux Sofa",
  description:
    "Browse all electronics and home appliances at Lux Sofa — TVs, refrigerators, washing machines, air conditioners and more in Nepal.",
  alternates: { canonical: "/shop" },
};

export const revalidate = 300;

const API_URL = getApiUrl();

// Client values stay hyphenated in the URL; Laravel expects snake_case.
const SORT_MAP: Record<string, string> = {
  featured: "featured",
  "price-asc": "price_asc",
  "price-desc": "price_desc",
  name: "name_asc",
};

async function getJson<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string | string[] }>;
}) {
  const { sort } = await searchParams;
  const sortKey = typeof sort === "string" && SORT_MAP[sort] ? sort : "featured";
  const [paginated, categories] = await Promise.all([
    getJson<ProductsPageResult>(`/api/products?status=active&page=1&per_page=18&sort=${SORT_MAP[sortKey]}`),
    getJson<CategoryNode[]>(`/api/categories`, 300),
  ]);

  const initialProducts = paginated?.data || [];
  const initialTotal = paginated?.total ?? initialProducts.length;
  const initialLastPage = paginated?.last_page ?? 1;
  const initialCurrentPage = paginated?.current_page ?? 1;

  return (
    <ShopPage
      initialProducts={initialProducts}
      initialTotal={initialTotal}
      initialLastPage={initialLastPage}
      initialCurrentPage={initialCurrentPage}
      initialCategories={categories || []}
      initialSort={sortKey}
    />
  );
}