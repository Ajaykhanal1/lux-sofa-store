"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { CartDrawer } from "./cart-drawer";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { getApiUrl } from "@/lib/env";

interface SearchResult {
  id: number;
  name: string;
  slug?: string;
  image?: string;
  category?: { name?: string };
}

interface CategoryData {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
  image?: string | null;
  products_count?: number;
  subcategories?: CategoryData[];
}

const COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Meet the Team", href: "/about" },
  { label: "Our Journal", href: "/blog" },
  { label: "Contact Us", href: "/contact" },
];

export function Navbar({ initialCategories = [] }: { initialCategories?: CategoryData[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [departmentsOpen, setDepartmentsOpen] = useState(false);
  const [openMobileSection, setOpenMobileSection] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const desktopSearchInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const { itemCount, setIsOpen } = useCart();
  const { isLoggedIn, user, logout } = useAuth();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || departmentsOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, departmentsOpen]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    let cancelled = false;
    const t = setTimeout(() => {
      fetch(
        `${getApiUrl()}/api/products?status=active&search=${encodeURIComponent(q)}&per_page=5`
      )
        .then((r) => (r.ok ? r.json() : []))
        .then((data) => {
          if (cancelled) return;
          setSearchResults(Array.isArray(data) ? data : (data?.data ?? []));
        })
        .catch(() => {
          if (!cancelled) setSearchResults([]);
        });
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [searchQuery]);

  useEffect(() => {
    if (!searchOpen) return;
    const t = setTimeout(() => {
      desktopSearchInputRef.current?.focus();
      searchInputRef.current?.focus();
    }, 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [searchOpen]);

  useEffect(() => {
    if (!menuOpen && !departmentsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setDepartmentsOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, departmentsOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    closeSearch();
    router.push(`/shop?search=${encodeURIComponent(query)}`);
  };

  const accountHref = mounted && isLoggedIn ? "/my-account" : "/login";

  // Keep one link per url: nav items and categories can overlap.
  const departmentLinks = Array.from(
    new Map(
      [
        { label: "Home", url: "/" },
        { label: "Shop", url: "/shop" },
        ...initialCategories.map((c) => ({ label: c.name, url: `/category/${c.slug}` })),
        ...COMPANY_LINKS.map((link) => ({ label: link.label, url: link.href })),
      ].map((item) => [item.url, item])
    ).values()
  );

  const sofa = initialCategories.find((c) => c.slug === "sofa");
  const furniture = initialCategories.filter((c) => c.slug !== "sofa");

  const dropdowns = [
    {
      key: "sofa-sets",
      label: "SOFA SETS",
      groups: sofa ? [sofa] : [],
    },
    {
      key: "furniture",
      label: "FURNITURE",
      groups: furniture,
    },
    {
      key: "company",
      label: "COMPANY",
      links: COMPANY_LINKS,
    },
  ];

  const searchField = (
    <form onSubmit={handleSearchSubmit} className="relative">
      <label htmlFor="site-search" className="sr-only">
        Search products
      </label>
      <div className="flex h-11 items-center rounded-full border border-neutral-400 bg-transparent pr-1.5 transition-colors focus-within:border-[var(--primary)] focus-within:ring-2 focus-within:ring-[var(--primary)]/15">
        <input
          ref={desktopSearchInputRef}
          id="site-search"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search products, categories and brands"
          aria-label="Search products"
          className="h-11 min-w-0 flex-1 rounded-full bg-transparent px-5 text-sm text-black placeholder:text-neutral-400 focus:outline-none"
        />
        <button
          type="submit"
          className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-[var(--primary)] pl-4 pr-5 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-[var(--primary-dark)]"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          Search
        </button>
      </div>
      {searchQuery.trim().length >= 2 ? (
        <div className="absolute left-0 right-0 top-full z-50 border border-neutral-200 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
          {searchResults.length > 0 ? (
            <>
              {searchResults.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug || product.id}`}
                  onClick={closeSearch}
                  className="flex items-center gap-3 p-2.5 transition-colors hover:bg-neutral-50"
                >
                  {product.image ? (
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden bg-neutral-100">
                      <Image src={product.image} alt={product.name} fill sizes="48px" className="object-cover" />
                    </div>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-black">{product.name}</p>
                    <p className="text-xs text-neutral-500">{product.category?.name}</p>
                  </div>
                </Link>
              ))}
              <Link
                href={`/shop?search=${encodeURIComponent(searchQuery)}`}
                onClick={closeSearch}
                className="block border-t border-neutral-200 px-4 py-3 text-center text-[11px] uppercase tracking-[0.15em] text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-black"
              >
                See all results
              </Link>
            </>
          ) : (
            <p className="px-4 py-3 text-sm text-neutral-500">No results found</p>
          )}
        </div>
      ) : null}
    </form>
  );

  return (
    <>
      {/* ===== Desktop header: Lux Sofa layout ===== */}
      <header className="sticky top-0 z-50 hidden border-b border-neutral-200 bg-white/95 backdrop-blur lg:block">
        <div className="mx-auto flex h-[68px] max-w-[1300px] items-center gap-8 px-5">
          <Link href="/" aria-label="Lux Sofa home" className="shrink-0">
            <Image
              src="/lux-sofa-brand.avif"
              alt="Lux Sofa"
              width={109}
              height={48}
              priority
              className="h-[48px] w-auto"
            />
          </Link>

          <div className="relative min-w-0 max-w-[820px] flex-1">{searchField}</div>

          <div className="ml-auto flex shrink-0 items-center gap-7">
            <Link href={accountHref} aria-label="Account" className="text-black transition-opacity hover:opacity-70">
              <svg className="h-[21px] w-[21px]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </Link>

            <Link href="/wishlist" aria-label="Wishlist" className="text-black transition-opacity hover:opacity-70">
              <svg className="h-[21px] w-[21px]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </Link>

            <button
              onClick={() => setIsOpen(true)}
              aria-label="Cart"
              className="relative text-black transition-opacity hover:opacity-70"
            >
              <svg className="h-[21px] w-[21px]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {mounted && itemCount > 0 ? (
                <span
                  className="absolute -right-2 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white"
                  style={{ backgroundColor: "var(--primary)" }}
                >
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => setDepartmentsOpen((v) => !v)}
              aria-label="Toggle departments"
              aria-expanded={departmentsOpen}
              aria-controls="departments-nav"
              className="text-black transition-opacity hover:opacity-70"
            >
              <span className="relative inline-flex h-6 w-6 items-center justify-center" aria-hidden="true">
                <span
                  className={`absolute left-0 h-[1.8px] w-6 rounded-full bg-current transition-[transform,opacity] duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${departmentsOpen ? "top-3 rotate-45" : "top-2 rotate-0"}`}
                />
                <span
                  className={`absolute left-0 h-[1.8px] w-6 rounded-full bg-current transition-[transform,opacity] duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${departmentsOpen ? "top-3 -rotate-45" : "top-3.5 rotate-0"}`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <header className="lg:hidden">        {/* ===== Tier 3: mobile bar ===== */}
        <div className="lg:hidden">
          <div className="flex items-center justify-between py-2 px-[15px]">
            <Link href="/" aria-label="Lux Sofa home">
              <Image src="/lux-sofa-brand.avif" alt="Lux Sofa" width={160} height={70} priority className="h-8 w-auto sm:h-[38px]" />
            </Link>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setSearchOpen((v) => !v)} aria-label="Search" className="flex h-11 w-11 items-center justify-center text-black">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
              <Link href="/wishlist" aria-label="Wishlist" className="flex h-11 w-11 items-center justify-center text-black">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </Link>
              <button onClick={() => setIsOpen(true)} aria-label="Cart" className="relative flex h-11 w-11 items-center justify-center text-black">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {mounted && itemCount > 0 ? (
                  <span className="absolute -right-0.5 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[9px] font-semibold text-white">
                    {itemCount > 9 ? "9+" : itemCount}
                  </span>
                ) : null}
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
                className="flex h-11 min-w-11 items-center justify-center gap-[5px] text-black"
              >
                <span className="relative inline-flex h-5 w-6 items-center justify-center" aria-hidden>
                  <span className={`absolute left-0 h-0.5 w-6 rounded bg-current transition-transform duration-300 ${menuOpen ? "top-2 rotate-45" : "top-1 rotate-0"}`} />
                  <span className={`absolute left-0 h-0.5 w-6 rounded bg-current transition-opacity duration-300 ${menuOpen ? "opacity-0" : "opacity-100 top-2"}`} />
                  <span className={`absolute left-0 h-0.5 w-6 rounded bg-current transition-transform duration-300 ${menuOpen ? "top-2 -rotate-45" : "top-3 rotate-0"}`} />
                </span>
                <span className="hidden min-[360px]:inline">Menu</span>
              </button>
            </div>
          </div>

          {searchOpen ? (
            <div className="px-[15px] pb-3">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search"
                  required
                  className="block w-full rounded-[5px] bg-white p-4 pr-12 text-sm text-ink placeholder:text-[#b3b3b3]"
                />
                <button type="submit" aria-label="Search" className="absolute bottom-0.5 end-1 flex h-11 w-11 items-center justify-center rounded-lg bg-white">
                  <svg className="h-5 w-5 text-black" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </form>
            </div>
          ) : null}

          {menuOpen ? (
            <nav aria-label="Mobile navigation" className="border-t border-[rgba(238,30,67,0.1)] px-[15px] pb-4">
              {dropdowns.map((dropdown) => (
                <div key={dropdown.key} className="border-b border-[rgba(238,30,67,0.1)] py-3">
                  <button
                    type="button"
                    onClick={() => setOpenMobileSection((v) => (v === dropdown.key ? null : dropdown.key))}
                    aria-expanded={openMobileSection === dropdown.key}
                    className="flex min-h-11 w-full items-center justify-between text-sm font-bold uppercase text-black"
                    style={{ fontFamily: "'Raleway', sans-serif" }}
                  >
                    {dropdown.label}
                    <span className="text-black">{openMobileSection === dropdown.key ? "−" : "+"}</span>
                  </button>
                  {openMobileSection === dropdown.key ? (
                    <ul className="pt-2">
                      {dropdown.groups?.map((group) => (
                        <li key={group.id}>
                          <Link
                            href={`/category/${group.slug}`}
                            onClick={() => setMenuOpen(false)}
                            className="flex min-h-11 items-center border-l-2 border-[rgba(238,30,67,0.3)] pl-3 text-sm text-ink"
                          >
                            {group.name}
                          </Link>
                          {group.subcategories?.map((sub) => (
                            <li key={sub.id}>
                              <Link
                                href={`/category/${sub.slug}`}
                                onClick={() => setMenuOpen(false)}
                                className="flex min-h-11 items-center border-l-2 border-[rgba(238,30,67,0.3)] pl-6 text-sm text-muted-ink"
                              >
                                {sub.name}
                              </Link>
                            </li>
                          ))}
                        </li>
                      ))}
                      {dropdown.links?.map((link) => (
                        <li key={link.label}>
                          <Link
                            href={link.href}
                            onClick={() => setMenuOpen(false)}
                            className="flex min-h-11 items-center border-l-2 border-[rgba(238,30,67,0.3)] pl-3 text-sm text-ink"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
              <div className="flex min-h-11 items-center justify-between gap-3 py-1">
                <Link
                  href="/shop"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center text-sm font-bold uppercase text-black"
                  style={{ fontFamily: "'Raleway', sans-serif" }}
                >
                  SHOP
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center text-sm font-bold uppercase text-black"
                  style={{ fontFamily: "'Raleway', sans-serif" }}
                >
                  CONTACT US
                </Link>
              </div>
              <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 border-t border-[rgba(238,30,67,0.1)] pt-1">
                <Link
                  href={accountHref}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 min-w-0 items-center break-words text-sm uppercase text-ink"
                >
                  {mounted && isLoggedIn ? `Hi, ${user?.name?.split(" ")[0] || "Account"}` : "Login"}
                </Link>
                {mounted && isLoggedIn ? (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                    className="flex min-h-11 items-center text-sm uppercase text-[var(--primary)]"
                  >
                    Sign Out
                  </button>
                ) : null}
              </div>
            </nav>
          ) : null}
        </div>
      </header>

      {/* Mobile search results */}
      {searchOpen ? (
        <div className="lg:hidden">
          <div className="sh-container">
            {searchQuery.trim().length >= 2 ? (
              <div className="border-t border-neutral-200 bg-white py-2">
                {searchResults.length > 0 ? (
                  searchResults.map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug || product.id}`}
                      onClick={closeSearch}
                      className="flex items-center gap-3 p-2.5 hover:bg-muted-surface"
                    >
                      {product.image ? (
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden bg-neutral-100">
                          <Image src={product.image} alt={product.name} fill sizes="48px" className="object-cover" />
                        </div>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-black">{product.name}</p>
                        <p className="text-xs text-muted-ink">{product.category?.name}</p>
                      </div>
                    </Link>
                  ))
                ) : (
                  <p className="px-2.5 py-3 text-sm text-muted-ink">No results found</p>
                )}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* ===== Departments drawer (Lux Sofa secondary menu) ===== */}
      {departmentsOpen ? (
        <>
          <div
            className="ui-fade-in fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setDepartmentsOpen(false)}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Departments"
            className="ui-slide-in-right fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-[#29251f] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <p className="home-eyebrow text-white/60">Departments</p>
              <button
                onClick={() => setDepartmentsOpen(false)}
                aria-label="Close departments"
                className="flex h-11 w-11 items-center justify-center text-white hover:opacity-60"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <nav id="departments-nav" aria-label="Departments" className="flex-1 overflow-y-auto px-6 py-2">
              {departmentLinks.map((item) => (
                <Link
                  key={item.url}
                  href={item.url}
                  onClick={() => setDepartmentsOpen(false)}
                  className="block border-b border-white/10 py-4 text-[13px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:text-white/60"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
        </>
      ) : null}

      <CartDrawer />
    </>
  );
}
