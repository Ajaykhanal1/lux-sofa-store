"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProductCard } from "@/components/ui/product-card";
import { ProductListCard } from "@/components/ui/product-list-card";
import { Container } from "@/components/ui/container";
import { Product, getProductsPage, ProductsPageResult } from "@/lib/products";
import type { CategoryNode } from "@/lib/products";
import { formatNpr } from "@/lib/utils";

const MobileFilterDrawer = dynamic(
  () => import("./mobile-filter-drawer").then((m) => ({ default: m.MobileFilterDrawer })),
  { ssr: false }
);

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name" },
];

const PRODUCTS_PER_PAGE = 18;

function PriceSlider({
  priceRange,
  minPercent,
  maxPercent,
  sliderRef,
  handlePointerDown,
} : {
  priceRange: [number, number];
  minPercent: number;
  maxPercent: number;
  sliderRef: React.RefObject<HTMLDivElement | null>;
  handlePointerDown: (thumb: "min" | "max") => (e: React.PointerEvent) => void;
}) {
  return (
    <div className="w-full">
      <h3 className="text-sm uppercase font-medium text-black pb-3 mb-4 border-b border-b-2" style={{ borderColor: 'rgba(var(--secondary-rgb), 0.15)' }}>
        Filter by Price
      </h3>
      <div ref={sliderRef} className="relative h-5 cursor-pointer select-none w-full max-w-full overflow-hidden">
        <div className="absolute top-1/2 -translate-y-1/2 w-full h-[3px] bg-neutral-200 rounded-full" />
        <div
          className="absolute top-1/2 -translate-y-1/2 h-[3px] rounded-full"
          style={{ left: `${minPercent}%`, width: `${maxPercent - minPercent}%`, backgroundColor: 'var(--secondary)' }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 rounded-full cursor-grab shadow-sm hover:scale-110 active:cursor-grabbing transition-transform touch-none"
          style={{ left: `clamp(0px, calc(${minPercent}% - 8px), calc(100% - 16px))`, borderColor: 'rgba(var(--secondary-rgb), 0.15)' }}
          onPointerDown={handlePointerDown("min")}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 rounded-full cursor-grab shadow-sm hover:scale-110 active:cursor-grabbing transition-transform touch-none"
          style={{ left: `clamp(8px, calc(${maxPercent}% - 8px), calc(100% - 16px))`, borderColor: 'rgba(var(--secondary-rgb), 0.15)' }}
          onPointerDown={handlePointerDown("max")}
        />
      </div>
      <div className="flex items-center justify-between mt-4">
        <span className="text-base text-neutral-600">{formatNpr(priceRange[0])}</span>
        <span className="text-base text-neutral-600">{formatNpr(priceRange[1])}</span>
      </div>
    </div>
  );
}

function CategoryFilter({
  categories,
  categorySlug,
}: {
  categories: CategoryNode[];
  categorySlug: string;
}) {
  const [expandedCategories, setExpandedCategories] = useState<number[]>([]);

  const toggleExpanded = (id: number) => {
    setExpandedCategories(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="pt-8">
      <h3 className="text-sm uppercase font-medium text-black pb-3 mb-4 border-b-2" style={{ borderColor: 'rgba(var(--secondary-rgb), 0.15)' }}>
        Filter by Categories
      </h3>
      <ul className="space-y-2">
        {(() => {
          const otherCategories = categories.filter((c) => !c.parent_id);
          return (
            <>
              {otherCategories.map((category) => {
                const hasSubcategories = category.subcategories && category.subcategories.length > 0;
          const catValue = category.slug || category.name.toLowerCase();
          const catName = category.name;
          const isExpanded = expandedCategories.includes(category.id);

          return (
            <li key={category.id}>
              <div className="flex items-center w-full">
                <Link
                  href={`/category/${catValue}`}
                  className="flex-1 text-left text-base font-normal text-black transition-colors hover:opacity-70"
                >
                  {catName}
                </Link>
                {hasSubcategories && (
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleExpanded(category.id); }}
                    className="w-5 h-5 rounded-full flex items-center justify-center transition-colors"
                    style={{ color: 'var(--secondary)', border: '1px solid var(--secondary)' }}
                  >
                    <svg className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                )}
              </div>
              {hasSubcategories && isExpanded && (
                <ul className="mt-1 space-y-1 pl-4 border-l border-neutral-200 ml-2">
                  {(category.subcategories as CategoryNode[]).map((sub) => {
                    const subCatValue = sub.slug || sub.name?.toLowerCase() || "";
                    const subCatName = sub.name;
                    const isSubActive = subCatValue === categorySlug;

                    return (
                      <li key={sub.id} className="pl-3">
                        <Link href={`/category/${catValue}/${subCatValue}`} className={`flex items-center w-full text-sm py-1 transition-colors ${isSubActive ? "text-black font-medium" : "text-neutral-500 hover:text-black"}`}>
                          <span>{subCatName}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
              })}
            </>
          );
        })()}
      </ul>
    </div>
  );
}

export default function CategoryPage({ slug, initialProducts, initialTotal, initialLastPage, initialCategories, initialPage, initialMinPrice, initialMaxPrice, initialSort }: { slug: string[]; initialProducts?: Product[]; initialTotal?: number; initialLastPage?: number; initialCategories?: CategoryNode[]; initialPage?: number; initialMinPrice?: number | null; initialMaxPrice?: number | null; initialSort?: string }) {
  const segments = slug || [];
  const parentSlug = segments.length >= 2 ? segments[segments.length - 2] : "";
  const slugOrId = segments.length >= 1 ? segments[segments.length - 1] : "";
  const [categoryName, setCategoryName] = useState("");

  // The slider ceiling comes from the SSR page and is NOT a filter: products
  // priced above it stay visible until the user drags the max thumb down.
  const maxProductPrice = useMemo(
    () => (initialProducts ?? []).reduce((max, p) => Math.max(max, Number(p.price)), 0),
    [initialProducts]
  );
  const maxPrice = useMemo(() => Math.ceil(maxProductPrice / 100) * 100 + 100, [maxProductPrice]);
  const step = useMemo(() => Math.ceil(maxPrice / 2000) * 10, [maxPrice]);

  const [priceRange, setPriceRange] = useState<[number, number]>([initialMinPrice ?? 0, initialMaxPrice ?? maxPrice]);
  // ponytail: dragRange only moves the thumb; priceRange commits (and fetches) on mouseup
  const [dragRange, setDragRange] = useState<[number, number] | null>(null);
  const displayRange = dragRange ?? priceRange;
  const [activeSort, setActiveSort] = useState<string>(initialSort || "featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(initialPage ?? 1);
  const pathname = usePathname();
  const pushUrl = useCallback((params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    const url = qs ? `${pathname}?${qs}` : pathname;
    history.pushState(null, "", url);
  }, [pathname]);
  const buildUrlParams = useCallback((p: number, sort: string, pr: [number, number]) => {
    const params: Record<string, string> = {};
    if (p !== 1) params.page = String(p);
    if (sort !== "featured") params.sort = sort;
    if (pr[0] !== 0) params.min_price = String(pr[0]);
    if (pr[1] < maxPrice) params.max_price = String(pr[1]);
    return params;
  }, [maxPrice]);
  const goToPage = useCallback((p: number) => {
    ssrSyncedRef.current = false;
    setCurrentPage(p);
    pushUrl(buildUrlParams(p, activeSort, priceRange));
  }, [pushUrl, buildUrlParams, activeSort, priceRange]);
  const setSort = useCallback((s: string) => {
    ssrSyncedRef.current = false;
    setActiveSort(s);
    setCurrentPage(1);
    pushUrl(buildUrlParams(1, s, priceRange));
  }, [pushUrl, buildUrlParams, priceRange]);
  const resetFilters = useCallback(() => {
    ssrSyncedRef.current = false;
    setPriceRange([0, maxPrice]);
    setActiveSort("featured");
    setCurrentPage(1);
    pushUrl({});
  }, [pushUrl, maxPrice]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dragging, setDragging] = useState<"min" | "max" | null>(null);
  const categoriesData = initialCategories || [];
  const sliderRef = useRef<HTMLDivElement>(null);
  const ssrSyncedRef = useRef(true);
  const hasSSRData = !!(initialProducts && initialProducts.length > 0);
  const [pageData, setPageData] = useState<ProductsPageResult | null>(
    hasSSRData
      ? {
          data: initialProducts || [],
          current_page: initialPage ?? 1,
          last_page: initialLastPage ?? 1,
          total: initialTotal ?? (initialProducts?.length ?? 0),
          per_page: PRODUCTS_PER_PAGE,
        }
      : null
  );
  const [loading, setLoading] = useState(false);

  // Re-seed from SSR props when URL changed via browser nav (back/forward, links).
  // ponytail: props change identity every RSC render, so key on values, not initialProducts.
  useEffect(() => {
    setPageData(
      initialProducts && initialProducts.length > 0
        ? {
            data: initialProducts,
            current_page: initialPage ?? 1,
            last_page: initialLastPage ?? 1,
            total: initialTotal ?? initialProducts.length,
            per_page: PRODUCTS_PER_PAGE,
          }
        : { data: [], current_page: initialPage ?? 1, last_page: initialLastPage ?? 1, total: initialTotal ?? 0, per_page: PRODUCTS_PER_PAGE }
    );
    setActiveSort(initialSort || "featured");
    setPriceRange([initialMinPrice ?? 0, initialMaxPrice ?? maxPrice]);
    ssrSyncedRef.current = true;
  }, [initialPage, initialSort, initialMinPrice, initialMaxPrice, maxPrice]);

  // ponytail: server page is static (no searchParams) — sync filtered/deep-link URLs on hard load, then fetch client-side
  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    const urlPage = Math.max(1, parseInt(qs.get("page") || "1", 10) || 1);
    const urlMin = qs.get("min_price") ? parseFloat(qs.get("min_price")!) : null;
    const urlMax = qs.get("max_price") ? parseFloat(qs.get("max_price")!) : null;
    const urlSort = sortOptions.some((o) => o.value === qs.get("sort")) ? qs.get("sort")! : "featured";
    const changed = urlPage !== 1 || urlMin != null || urlMax != null || urlSort !== "featured";
    if (!changed) return;
    ssrSyncedRef.current = false;
    setCurrentPage(urlPage);
    setActiveSort(urlSort);
    setPriceRange([urlMin ?? 0, urlMax ?? maxPrice]);
  }, [maxPrice]);

  const products = pageData?.data ?? [];

  const getValueFromPosition = useCallback((clientX: number) => {
    if (!sliderRef.current) return 0;
    const rect = sliderRef.current.getBoundingClientRect();
    const percentage = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const rawValue = 0 + percentage * (maxPrice - 0);
    return Math.round(rawValue / step) * step;
  }, [maxPrice, step]);

  const handlePointerDown = (thumb: "min" | "max") => (e: React.PointerEvent) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(thumb);
  };

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragging) return;
      const value = getValueFromPosition(e.clientX);
      setDragRange((prev) => {
        const cur = prev ?? priceRange;
        if (dragging === "min") {
          return [Math.min(value, cur[1] - 50), cur[1]];
        } else {
          return [cur[0], Math.max(value, cur[0] + 50)];
        }
      });
    },
    [dragging, priceRange, getValueFromPosition]
  );

  const handlePointerUp = useCallback(() => {
    if (dragging && dragRange) {
      const next = [Math.min(dragRange[0], dragRange[1]), Math.max(dragRange[0], dragRange[1])] as [number, number];
      ssrSyncedRef.current = false;
      setPriceRange(next);
      setDragRange(null);
      setCurrentPage(1);
      pushUrl(buildUrlParams(1, activeSort, next));
    } else {
      setDragRange(null);
    }
    setDragging(null);
  }, [dragging, dragRange, activeSort, pushUrl, buildUrlParams]);

  useEffect(() => {
    if (ssrSyncedRef.current) {
      return;
    }
    let cancelled = false;
    setLoading(true);
    getProductsPage({
      page: currentPage,
      per_page: PRODUCTS_PER_PAGE,
      category: slugOrId,
      sort: ({ featured: "featured", "price-asc": "price_asc", "price-desc": "price_desc", name: "name_asc" } as Record<string, "featured" | "price_asc" | "price_desc" | "name_asc">)[activeSort] ?? "created_at_desc",
      min_price: priceRange[0] !== 0 ? priceRange[0] : undefined,
      max_price: priceRange[1] < maxPrice ? priceRange[1] : undefined,
    })
      .then((res) => {
        if (!cancelled) {
          setPageData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error fetching products page:", err);
        if (!cancelled) {
          setPageData({ data: [], current_page: 1, last_page: 1, total: 0, per_page: PRODUCTS_PER_PAGE });
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [currentPage, slugOrId, activeSort, priceRange]);

  useEffect(() => {
    if (dragging) {
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
      return () => {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
      };
    }
  }, [dragging, handlePointerMove, handlePointerUp]);

  useEffect(() => {
    if (slugOrId) {
      const decoded = decodeURIComponent(slugOrId);
      setCategoryName(decoded);
    }
  }, [slugOrId]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0 });
    }
  }, [currentPage]);

  const totalPages = pageData?.last_page ?? 1;

  const pageNumbers = useMemo(() => {
    const pages: (number | "ellipsis")[] = [];
    const window = 1;
    const showLeft = currentPage - window > 2;
    const showRight = currentPage + window < totalPages - 1;
    pages.push(1);
    if (showLeft) pages.push("ellipsis");
    for (let p = Math.max(2, currentPage - window); p <= Math.min(totalPages - 1, currentPage + window); p++) {
      pages.push(p);
    }
    if (showRight) pages.push("ellipsis");
    if (totalPages > 1) pages.push(totalPages);
    return pages;
  }, [currentPage, totalPages]);

  const minPercent = maxPrice > 0 ? (displayRange[0] / maxPrice) * 100 : 0;
  const maxPercent = maxPrice > 0 ? (displayRange[1] / maxPrice) * 100 : 100;

  const categorySlug = slugOrId.toLowerCase();
  const parentCategory = categoriesData.find((c) => c.slug === parentSlug);

  return (
    <main className="flex-1 pt-0 bg-white md:bg-[#f2f2f2]">
      <section className="py-[26px] md:py-10">
        <Container className="max-w-none mx-0 px-3 md:max-w-[1300px] md:mx-auto md:px-4 lg:px-6">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-[10px]">
            <aside className="hidden lg:block w-[350px] flex-shrink-0 sticky top-[130px] self-start">
              <div className="bg-white p-6 space-y-8 overflow-hidden">
                <div className="flex justify-end -mb-4">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-sm text-neutral-600 hover:text-[var(--primary)] underline transition-colors"
                  >
                    Reset
                  </button>
                </div>
<PriceSlider
          priceRange={displayRange}
          minPercent={minPercent}
          maxPercent={maxPercent}
          sliderRef={sliderRef}
          handlePointerDown={handlePointerDown}
        />
        {categoriesData.length > 0 && (
          <CategoryFilter
            categories={categoriesData}
            categorySlug={slugOrId}
          />
        )}
      </div>
    </aside>

            <div className="flex-1 min-w-0 bg-white px-2 py-2 md:p-6 md:border md:border-neutral-200 md:rounded-lg">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 md:mb-8">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="flex min-h-11 items-center gap-2 text-sm lg:hidden"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                    Filters
                  </button>

                  <nav className="hidden md:flex items-center gap-2 text-sm font-medium text-neutral-500">
                    <Link href="/shop" className="hover:text-black transition-colors">Shop</Link>
                    <span className="text-neutral-300">/</span>
                    <Link href={`/category/${parentSlug}`} className="hover:text-black transition-colors capitalize">
                      {parentCategory?.name || parentSlug.replace(/-/g, ' ')}
                    </Link>
                    <span className="text-neutral-300">/</span>
                    <span className="text-black capitalize">{categorySlug.replace(/-/g, ' ')}</span>
                    <span
                      className="ml-2 inline-flex items-center gap-1 text-white text-xs font-semibold px-2.5 py-1 rounded-full"
                      style={{ backgroundColor: 'var(--primary)' }}
                    >
                      {pageData?.total ?? initialTotal ?? 0} products
                    </span>
                  </nav>
                </div>

                <div className="flex items-center gap-4">
                  <div className="hidden md:flex items-center gap-1 border border-neutral-200 rounded-md p-1">
                    <button
                      onClick={() => setViewMode("grid")}
                      className={`h-11 w-11 p-0 rounded transition-colors ${
                        viewMode === "grid" ? "text-white" : "hover:bg-neutral-100"
                      }`}
                      style={viewMode === "grid" ? { backgroundColor: 'var(--primary)' } : undefined}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="3" width="7" height="7" />
                        <rect x="14" y="3" width="7" height="7" />
                        <rect x="3" y="14" width="7" height="7" />
                        <rect x="14" y="14" width="7" height="7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setViewMode("list")}
                      className={`h-11 w-11 p-0 rounded transition-colors ${
                        viewMode === "list" ? "text-white" : "hover:bg-neutral-100"
                      }`}
                      style={viewMode === "list" ? { backgroundColor: 'var(--primary)' } : undefined}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="8" y1="6" x2="21" y2="6" />
                        <line x1="8" y1="12" x2="21" y2="12" />
                        <line x1="8" y1="18" x2="21" y2="18" />
                        <line x1="3" y1="6" x2="3.01" y2="6" />
                        <line x1="3" y1="12" x2="3.01" y2="12" />
                        <line x1="3" y1="18" x2="3.01" y2="18" />
                      </svg>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-neutral-700">Sort by:</span>
                    <select
                      value={activeSort}
                      onChange={(e) => setSort(e.target.value)}
                      className="text-xs bg-white border border-neutral-300 rounded-md min-h-11 px-2 py-2 max-w-[140px] focus:outline-none focus:border-black cursor-pointer"
                    >
                      {sortOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-1.5 md:gap-2 lg:gap-2 min-w-0">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="border border-neutral-200 rounded-[10px] p-2 md:p-2.5">
                      <div className="aspect-square bg-neutral-100 rounded-[10px] mb-3 md:mb-4 animate-pulse" />
                      <div className="h-3 bg-neutral-100 rounded mb-2 w-full animate-pulse" />
                      <div className="h-3 bg-neutral-100 rounded mb-2 w-2/3 animate-pulse" />
                      <div className="h-3 bg-neutral-100 rounded w-1/3 animate-pulse" />
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="py-20 text-center">
                  <p className="text-neutral-500">No products found in this category.</p>
                </div>
              ) : viewMode === "grid" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-1.5 md:gap-2 lg:gap-2 min-w-0">
                  {products.map((product, index) => (
                    <ProductCard key={product.id} product={product} priority={index < 2} />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {products.map((product) => (
                    <ProductListCard key={product.id} product={product} showWishlist />
                  ))}
                </div>
              )}

              {products.length > 0 && totalPages > 1 && !loading && (
                <div className="flex items-center justify-center gap-2 mt-12 overflow-x-auto thin-scrollbar px-2">
                  <button
                    onClick={() => goToPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="h-11 w-11 flex items-center justify-center border border-neutral-400 text-black hover:border-[var(--primary)] hover:text-[var(--primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                  </button>
                  {pageNumbers.map((p, i) =>
                    p === "ellipsis" ? (
                      <span
                        key={`ellipsis-${i}`}
                        className="h-11 w-11 flex items-center justify-center text-sm text-neutral-500"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => goToPage(p)}
                        className={`h-11 w-11 flex items-center justify-center text-sm font-medium border transition-colors ${
                          p === currentPage
                            ? "text-white border-transparent"
                            : "border-neutral-400 text-black hover:border-[var(--primary)] hover:text-[var(--primary)]"
                        }`}
                        style={p === currentPage ? { backgroundColor: 'var(--primary)' } : undefined}
                      >
                        {p}
                      </button>
                    )
                  )}
                  <button
                    onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="w-10 h-10 flex items-center justify-center border border-neutral-400 text-black hover:border-[var(--primary)] hover:text-[var(--primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                </div>
              )}
             </div>
           </div>
</Container>
        </section>

      <MobileFilterDrawer
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onReset={resetFilters}
      >
        <PriceSlider
          priceRange={displayRange}
          minPercent={minPercent}
          maxPercent={maxPercent}
          sliderRef={sliderRef}
          handlePointerDown={handlePointerDown}
        />
        {categoriesData.length > 0 && (
          <CategoryFilter
            categories={categoriesData}
            categorySlug={slugOrId}
          />
        )}
      </MobileFilterDrawer>
    </main>
  );
}
