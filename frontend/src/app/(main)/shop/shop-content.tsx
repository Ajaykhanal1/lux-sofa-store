"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProductCard } from "@/components/ui/product-card";
import { ProductListCard } from "@/components/ui/product-list-card";
import { getProductsPage, ProductsPageResult } from "@/lib/products";
import type { CategoryNode, Product } from "@/lib/products";
import { Container } from "@/components/ui/container";
import { getApiUrl } from "@/lib/env";
import { formatNpr } from "@/lib/utils";
import { ChevronDown, ChevronLeft, ChevronRight, LayoutGrid, LayoutList, RotateCcw, SlidersHorizontal, X } from "lucide-react";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8F1424]";
const lightFocusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

const categories: CategoryNode[] = [
  { id: 0, name: "All", slug: "all" },
];

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name" },
];

interface SidebarFiltersProps {
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  priceRange: [number, number];
  minPercent: number;
  maxPercent: number;
  sliderRef: React.RefObject<HTMLDivElement | null>;
  handlePointerDown: (thumb: "min" | "max") => (e: React.PointerEvent) => void;
  dynamicCategories?: CategoryNode[];
  onReset?: () => void;
}

function SidebarFilters({
  activeCategory,
  setActiveCategory,
  priceRange,
  minPercent,
  maxPercent,
  sliderRef,
  handlePointerDown,
  dynamicCategories,
  onReset,
}: SidebarFiltersProps) {
  const categoryList = dynamicCategories && dynamicCategories.length > 0
    ? dynamicCategories.filter((c) => !c.parent_id)
    : categories;

  const otherCategories = categoryList;

  const [expandedCategories, setExpandedCategories] = useState<number[]>([]);

  const toggleExpanded = (id: number) => {
    setExpandedCategories(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="w-full min-w-0">
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className={`mb-10 inline-flex items-center gap-2 font-lux text-[10px] font-medium uppercase tracking-[0.18em] text-[#7A7369] transition-colors hover:text-[#8F1424] ${focusRing}`}
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
          Clear filters
        </button>
      )}

      <div>
        <div className="flex items-baseline justify-between border-b border-[#DCD5CB] pb-4">
          <h3 className="font-display text-[13px] font-semibold uppercase tracking-[0.16em] text-[#1F1C19]">
            Budget
          </h3>
          <span className="font-lux text-[10px] uppercase tracking-[0.18em] text-[#8A8278]">NPR</span>
        </div>
        <div
          ref={sliderRef}
          className="relative mt-7 h-5 w-full max-w-full cursor-pointer select-none overflow-hidden"
        >
          <div className="absolute top-1/2 h-px w-full -translate-y-1/2 bg-[#DCD5CB]" />
          <div
            className="absolute top-1/2 h-[2px] -translate-y-1/2 bg-[#8F1424]"
            style={{ left: `${minPercent}%`, width: `${maxPercent - minPercent}%` }}
          />
          <div
            className="absolute top-1/2 h-4 w-4 -translate-y-1/2 cursor-grab touch-none rounded-[2px] border border-[#1F1C19] bg-[#F7F5F1] transition-transform hover:scale-110 active:cursor-grabbing"
            style={{ left: `clamp(0px, calc(${minPercent}% - 8px), calc(100% - 16px))` }}
            onPointerDown={handlePointerDown("min")}
          />
          <div
            className="absolute top-1/2 h-4 w-4 -translate-y-1/2 cursor-grab touch-none rounded-[2px] border border-[#1F1C19] bg-[#F7F5F1] transition-transform hover:scale-110 active:cursor-grabbing"
            style={{ left: `clamp(8px, calc(${maxPercent}% - 8px), calc(100% - 16px))` }}
            onPointerDown={handlePointerDown("max")}
          />
        </div>
        <div className="mt-5 flex items-baseline justify-between gap-3">
          <span className="font-display text-[16px] font-semibold tracking-[-0.01em] text-[#1F1C19]">
            {formatNpr(priceRange[0])}
          </span>
          <span className="font-display text-[16px] font-semibold tracking-[-0.01em] text-[#1F1C19]">
            {formatNpr(priceRange[1])}
          </span>
        </div>
      </div>

      <div className="mt-12">
        <h3 className="border-b border-[#DCD5CB] pb-4 font-display text-[13px] font-semibold uppercase tracking-[0.16em] text-[#1F1C19]">
          Collection
        </h3>
        <ul className="mt-1">
          {otherCategories.map((category) => {
            const hasSubcategories = category.subcategories && category.subcategories.length > 0;
            const catValue = category.slug || category.name.toLowerCase();
            const catName = category.name;
            const isExpanded = expandedCategories.includes(category.id);
            const isActive = catValue === activeCategory;

            return (
              <li key={category.id} className="border-b border-[#E8E2D9] last:border-b-0">
                <div className="group flex items-center gap-3 py-3.5">
                  <span className={`h-px w-3 shrink-0 transition-colors ${isActive ? "bg-[#8F1424]" : "bg-transparent group-hover:bg-[#8F1424]"}`} />
                  {catValue === "all" ? (
                    <button
                      onClick={() => setActiveCategory(catValue)}
                      className={`flex-1 text-left font-display text-[14px] transition-colors ${isActive ? "font-semibold text-[#1F1C19]" : "text-[#6F6960] hover:text-[#1F1C19]"} ${focusRing}`}
                    >
                      {catName}
                    </button>
                  ) : (
                    <Link
                      href={`/category/${catValue}`}
                      className={`flex-1 text-left font-display text-[14px] text-[#6F6960] transition-colors hover:text-[#1F1C19] ${focusRing}`}
                    >
                      {catName}
                    </Link>
                  )}
                  {hasSubcategories && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpanded(category.id);
                      }}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center border border-[#DCD5CB] text-[#6F6960] transition-colors hover:border-[#8F1424] hover:text-[#8F1424] ${focusRing}`}
                      aria-label="Toggle subcategories"
                    >
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} strokeWidth={1.5} />
                    </button>
                  )}
                </div>
                {hasSubcategories && isExpanded && (
                  <ul className="mb-4 ml-[15px] space-y-3 border-l border-[#E8E2D9] pl-6">
                    {(category.subcategories as CategoryNode[]).map((sub) => {
                      const subCatValue = sub.slug || sub.name?.toLowerCase() || "";
                      const subCatName = sub.name;
                      return (
                        <li key={sub.id}>
                          <Link
                            href={`/category/${catValue}/${subCatValue}`}
                            className={`block text-left font-display text-[13px] transition-colors ${activeCategory === subCatValue ? "font-semibold text-[#8F1424]" : "text-[#6F6960] hover:text-[#1F1C19]"} ${focusRing}`}
                          >
                            {subCatName}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default function ShopPage({ initialProducts, initialTotal, initialLastPage, initialCurrentPage, initialCategories, initialSearch, initialMinPrice, initialMaxPrice, initialSort }: {
  initialProducts?: Product[];
  initialTotal?: number;
  initialLastPage?: number;
  initialCurrentPage?: number;
  initialCategories?: CategoryNode[];
  initialSearch?: string;
  initialMinPrice?: number | null;
  initialMaxPrice?: number | null;
  initialSort?: string;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activeSort, setActiveSort] = useState<string>(initialSort || "featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dragging, setDragging] = useState<"min" | "max" | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [pageData, setPageData] = useState<ProductsPageResult>(
    initialProducts && initialProducts.length > 0
      ? {
          data: initialProducts,
          current_page: initialCurrentPage ?? 1,
          last_page: initialLastPage ?? 1,
          total: initialTotal ?? initialProducts.length,
          per_page: initialProducts.length,
        }
      : { data: [], current_page: initialCurrentPage ?? 1, last_page: initialLastPage ?? 1, total: initialTotal ?? 0, per_page: 18 }
  );
  const [productsLoading, setProductsLoading] = useState(false);
  // ponytail: true = pageData mirrors latest SSR props (skip client fetch); any user filter interaction clears it
  const ssrSyncedRef = useRef(true);

  // The slider ceiling comes from the SSR page. It is NOT a filter: products
  // priced above it must stay visible until the user drags the max thumb down.
  const FALLBACK_MAX_PRICE = 500000;
  const maxProductPrice = (initialProducts ?? []).reduce((max: number, p) => {
    const price = Number(p.price);
    return price > max ? price : max;
  }, 0);
  const maxPrice = maxProductPrice > 0
    ? Math.ceil(maxProductPrice / 100) * 100 + 100
    : FALLBACK_MAX_PRICE;
  const step = Math.ceil(maxPrice / 2000) * 10;

  // ponytail: priceRange drives the fetch (committed on mouseup); dragRange only moves the thumbs visually
  const [priceRange, setPriceRange] = useState<[number, number]>([initialMinPrice ?? 0, initialMaxPrice ?? maxPrice]);
  const [dragRange, setDragRange] = useState<[number, number] | null>(null);
  const productsPerPage = 18;
  const [dynamicCategories, setDynamicCategories] = useState<CategoryNode[]>(initialCategories || []);
  const pathname = usePathname();

  const currentPage = pageData.current_page;
  const [searchTerm, setSearchTerm] = useState<string>(initialSearch || "");
  const displayRange = dragRange ?? priceRange;

  const pushUrl = useCallback((params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    const url = qs ? `${pathname}?${qs}` : pathname;
    history.pushState(null, "", url);
  }, [pathname]);
  const buildUrlParams = useCallback((p: number, sort: string, pr: [number, number], search?: string) => {
    const params: Record<string, string> = {};
    if (p !== 1) params.page = String(p);
    if (sort !== "featured") params.sort = sort;
    if (pr[0] !== 0) params.min_price = String(pr[0]);
    if (pr[1] < maxPrice) params.max_price = String(pr[1]);
    if (search) params.search = search;
    return params;
  }, [maxPrice]);
  const goToPage = useCallback((p: number) => {
    ssrSyncedRef.current = false;
    setPageData((prev) => ({ ...prev, current_page: p }));
    pushUrl(buildUrlParams(p, activeSort, priceRange, searchTerm));
  }, [pushUrl, buildUrlParams, activeSort, priceRange, searchTerm]);
  const setSort = useCallback((s: string) => {
    ssrSyncedRef.current = false;
    setActiveSort(s);
    setPageData((prev) => ({ ...prev, current_page: 1 }));
    pushUrl(buildUrlParams(1, s, priceRange, searchTerm));
  }, [pushUrl, buildUrlParams, priceRange, searchTerm]);

  const resetFilters = useCallback(() => {
    ssrSyncedRef.current = false;
    setActiveCategory("all");
    setActiveSort("featured");
    setPriceRange([0, maxPrice]);
    setPageData((prev) => ({ ...prev, current_page: 1 }));
    pushUrl({});
  }, [pushUrl, maxPrice]);

  // Re-seed from SSR props when the URL changed via browser nav (back/forward, links).
  // ponytail: props change identity on every RSC render, so key on values, not initialProducts.
  useEffect(() => {
    setPageData({
      data: initialProducts ?? [],
      current_page: initialCurrentPage ?? 1,
      last_page: initialLastPage ?? 1,
      total: initialTotal ?? (initialProducts?.length ?? 0),
      per_page: initialProducts?.length ?? 18,
    });
    setActiveSort(initialSort || "featured");
    setPriceRange([initialMinPrice ?? 0, initialMaxPrice ?? maxPrice]);
    setActiveCategory("all");
    setSearchTerm(initialSearch || "");
    ssrSyncedRef.current = true;
  }, [initialCurrentPage, initialSort, initialMinPrice, initialMaxPrice, initialSearch, maxPrice]);

  // ponytail: server page is static (no searchParams) — sync filtered/deep-link URLs on hard load, then fetch client-side
  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    const validSorts = ["featured", "price-asc", "price-desc", "name"];
    const urlPage = Math.max(1, parseInt(qs.get("page") || "1", 10) || 1);
    const urlMin = qs.get("min_price") ? parseFloat(qs.get("min_price")!) : null;
    const urlMax = qs.get("max_price") ? parseFloat(qs.get("max_price")!) : null;
    const urlSort = validSorts.includes(qs.get("sort") || "") ? qs.get("sort")! : "featured";
    const urlSearch = (qs.get("search") || "").trim();
    const changed = urlPage !== 1 || urlMin != null || urlMax != null || urlSort !== "featured" || urlSearch !== "";
    if (!changed) return;
    ssrSyncedRef.current = false;
    setActiveSort(urlSort);
    setPriceRange([urlMin ?? 0, urlMax ?? maxPrice]);
    setSearchTerm(urlSearch);
    setPageData((prev) => ({ ...prev, current_page: urlPage }));
  }, []);

  useEffect(() => {
    if (dynamicCategories.length > 0) return;
    const fetchCategories = async () => {
      try {
        const API_URL = getApiUrl();
        const res = await fetch(`${API_URL}/api/categories`);
        const data = await res.json();
        setDynamicCategories(data);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, [dynamicCategories.length]);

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

  // ponytail: pointermove only moves the thumb (dragRange); no fetch until pointerup commits priceRange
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
      setPageData((prev) => ({ ...prev, current_page: 1 }));
      pushUrl(buildUrlParams(1, activeSort, next, searchTerm));
    } else {
      setDragRange(null);
    }
    setDragging(null);
  }, [dragging, dragRange, activeSort, pushUrl, buildUrlParams, searchTerm]);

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
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentPage]);

  const sortMap: Record<string, "featured" | "price_asc" | "price_desc" | "name_asc"> = {
    "featured": "featured",
    "price-asc": "price_asc",
    "price-desc": "price_desc",
    "name": "name_asc",
  };

  // Single client-side data source. First run uses SSR data; every subsequent
  // filter/page/sort change fetches once here -- no redundant SSR round-trip.
  useEffect(() => {
    if (ssrSyncedRef.current) {
      setProductsLoading(false);
      return;
    }
    let cancelled = false;
    setProductsLoading(true);
    getProductsPage({
      page: currentPage,
      per_page: productsPerPage,
      category: activeCategory !== "all" ? activeCategory : undefined,
      min_price: priceRange[0] !== 0 ? priceRange[0] : undefined,
      max_price: priceRange[1] < maxPrice ? priceRange[1] : undefined,
      sort: sortMap[activeSort] ?? "created_at_desc",
      search: searchTerm || undefined,
    })
      .then((res) => {
        if (!cancelled) {
          setPageData(res);
          setProductsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProductsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, activeCategory, priceRange, activeSort, searchTerm]);

  const products = pageData.data;
  const totalPages = pageData.last_page;
  const totalCount = pageData.total;

  const pageNumbers = (() => {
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
  })();

  const minPercent = maxPrice > 0 ? (displayRange[0] / maxPrice) * 100 : 0;
  const maxPercent = maxPrice > 0 ? (displayRange[1] / maxPrice) * 100 : 100;

  return (
    <main className="min-h-screen bg-[#F7F5F1] text-[#1F1C19]">
      <section className="border-b border-[#DCD5CB] bg-[#1F1C19] text-white">
        <Container className="max-w-none mx-0 px-3 md:max-w-[1300px] md:mx-auto md:px-4 lg:px-6">
          <div className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-lux text-[9px] uppercase tracking-[0.18em] text-white/50">
                <Link href="/shop" className={`transition-colors hover:text-white ${lightFocusRing}`}>Shop</Link>
                <span aria-hidden="true">/</span>
                <span className="text-white/80">{activeCategory === "all" ? "All" : activeCategory}</span>
              </nav>
              <span aria-hidden="true" className="hidden h-3 w-px bg-white/20 sm:block" />
              <h1 className="font-display text-[16px] font-semibold tracking-[-0.01em] md:text-[18px]">
                The Collection
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-lux text-[9px] uppercase tracking-[0.18em] text-white/50">
                {totalCount} pieces
              </span>
              <div className="relative flex items-center gap-2">
                <label htmlFor="shop-sort" className="font-lux text-[9px] uppercase tracking-[0.18em] text-white/50">Sort</label>
                <select
                  id="shop-sort"
                  value={activeSort}
                  onChange={(e) => setSort(e.target.value)}
                  className={`w-[152px] cursor-pointer appearance-none border-b border-white/30 bg-transparent py-0.5 pr-6 text-xs text-white [color-scheme:dark] focus:border-white focus:outline-none [&>option]:bg-[#1F1C19] [&>option]:text-white ${lightFocusRing}`}
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-0 h-3.5 w-3.5 -translate-y-1/2 text-white/60" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-6 md:py-8">
        <Container className="max-w-none mx-0 px-3 md:max-w-[1300px] md:mx-auto md:px-4 lg:px-6">
          <div className="grid gap-12 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
            <aside className="hidden lg:block">
              <div className="sticky top-[120px]">
                <div className="mb-9 flex items-center gap-3">
                  <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.16em]">Refine</h2>
                  <span className="h-px flex-1 bg-[#DCD5CB]" />
                </div>
                <SidebarFilters
                  activeCategory={activeCategory}
                  setActiveCategory={setActiveCategory}
                  priceRange={displayRange}
                  minPercent={minPercent}
                  maxPercent={maxPercent}
                  sliderRef={sliderRef}
                  handlePointerDown={handlePointerDown}
                  dynamicCategories={dynamicCategories}
                />
              </div>
            </aside>

            <div className="min-w-0">
              <div className="mb-8 flex items-center justify-between gap-4 border-b border-[#DCD5CB] pb-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className={`inline-flex items-center gap-2 border border-[#1F1C19] min-h-11 px-3 py-2 font-lux text-[10px] uppercase tracking-[0.18em] transition-colors hover:bg-[#1F1C19] hover:text-white lg:hidden ${focusRing}`}
                  >
                    <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
                    Filters
                  </button>
                  <p className="hidden font-lux text-[10px] uppercase tracking-[0.18em] text-[#8A8278] sm:block">
                    Showing {products.length} of {totalCount}
                  </p>
                </div>

                <div className="flex items-center gap-1" role="group" aria-label="View as">
                  <button
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    aria-pressed={viewMode === "grid"}
                    className={`flex h-11 w-11 items-center justify-center border transition-colors ${viewMode === "grid" ? "border-[#1F1C19] bg-[#1F1C19] text-white" : "border-[#DCD5CB] text-[#6F6960] hover:border-[#1F1C19] hover:text-[#1F1C19]"} ${focusRing}`}
                  >
                    <LayoutGrid className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    aria-pressed={viewMode === "list"}
                    className={`flex h-11 w-11 items-center justify-center border transition-colors ${viewMode === "list" ? "border-[#1F1C19] bg-[#1F1C19] text-white" : "border-[#DCD5CB] text-[#6F6960] hover:border-[#1F1C19] hover:text-[#1F1C19]"} ${focusRing}`}
                  >
                    <LayoutList className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:gap-x-8 [&_.sh-card__media]:rounded-[2px] [&_.sh-card__media]:bg-[#EFEBE4]">
                  {products.map((product, index) => (
                    <ProductCard key={product.id} product={product} priority={index < 4} />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {products.map((product) => (
                    <ProductListCard key={product.id} product={product} />
                  ))}
                </div>
              )}

              {productsLoading ? (
                <div className="grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:gap-x-8">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="border border-[#E8E2D9] bg-white p-3">
                      <div className="mb-4 aspect-square animate-pulse bg-[#EFEBE4]" />
                      <div className="mb-2 h-3 w-full animate-pulse bg-[#EFEBE4]" />
                      <div className="mb-2 h-3 w-2/3 animate-pulse bg-[#EFEBE4]" />
                      <div className="h-3 w-1/3 animate-pulse bg-[#EFEBE4]" />
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="flex flex-col items-start border border-[#E8E2D9] bg-white px-8 py-16">
                  <h2 className="font-display text-[20px] font-semibold">Nothing matches these filters.</h2>
                  <p className="mt-2 text-sm text-[#6F6960]">
                    Try a wider budget, or clear the selection to see the full collection.
                  </p>
                  <button
                    onClick={resetFilters}
                    className={`mt-6 border-b border-[#8F1424] pb-1 font-lux text-[10px] uppercase tracking-[0.18em] text-[#8F1424] ${focusRing}`}
                  >
                    Clear filters
                  </button>
                </div>
              ) : null}

              {products.length > 0 && totalPages > 1 && !productsLoading && (
                <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCD5CB] pt-6">
                  <button
                    onClick={() => goToPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className={`inline-flex min-h-11 items-center gap-2 font-lux text-[10px] uppercase tracking-[0.18em] text-[#6F6960] transition-colors hover:text-[#8F1424] disabled:cursor-not-allowed disabled:opacity-30 ${focusRing}`}
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
                    Previous
                  </button>
                  <div className="flex min-w-0 items-center gap-1 overflow-x-auto thin-scrollbar">
                    {pageNumbers.map((p, i) =>
                      p === "ellipsis" ? (
                        <span key={`ellipsis-${i}`} className="flex h-11 min-w-11 items-center justify-center px-2 font-display text-sm text-[#8A8278]">
                          …
                        </span>
                      ) : (
                        <button
                          key={p}
                          onClick={() => goToPage(p)}
                          aria-current={p === currentPage ? "page" : undefined}
                          className={`flex h-11 min-w-11 items-center justify-center px-2 font-display text-sm transition-colors ${p === currentPage ? "bg-[#1F1C19] text-white" : "text-[#6F6960] hover:text-[#8F1424]"} ${focusRing}`}
                        >
                          {p}
                        </button>
                      )
                    )}
                  </div>
                  <button
                    onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className={`inline-flex min-h-11 items-center gap-2 font-lux text-[10px] uppercase tracking-[0.18em] text-[#6F6960] transition-colors hover:text-[#8F1424] disabled:cursor-not-allowed disabled:opacity-30 ${focusRing}`}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {sidebarOpen && (
        <>
          <div
            className="ui-fade-in fixed inset-0 z-40 bg-[#1F1C19]/60 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="ui-slide-in-left fixed left-0 top-0 bottom-0 z-50 w-[300px] overflow-y-auto overflow-x-hidden bg-[#F7F5F1] p-6 lg:hidden" aria-label="Filters">
            <div className="mb-9 flex items-center justify-between border-b border-[#DCD5CB] pb-5">
              <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.16em]">Refine</h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className={`flex h-11 w-11 items-center justify-center border border-[#DCD5CB] text-[#6F6960] transition-colors hover:border-[#1F1C19] hover:text-[#1F1C19] ${focusRing}`}
                aria-label="Close filters"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
            <SidebarFilters
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
              priceRange={displayRange}
              minPercent={minPercent}
              maxPercent={maxPercent}
              sliderRef={sliderRef}
              handlePointerDown={handlePointerDown}
              dynamicCategories={dynamicCategories}
              onReset={resetFilters}
            />
          </aside>
        </>
      )}
    </main>
  );
}
