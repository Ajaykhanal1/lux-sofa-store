"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { adminApi } from "@/lib/admin-api";
import { AlertProvider } from "@/components/ui/alert-modal";

const navItems = [
  { href: "/superadmin/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/superadmin/media", label: "Media Library", icon: "media" },
  {
    href: "/superadmin/blog",
    label: "Blog",
    icon: "blog",
    subItems: [
      { href: "/superadmin/blog", label: "All Posts" },
      { href: "/superadmin/blog/new", label: "Add New Post" },
    ],
  },
  {
    href: "/superadmin/pages",
    label: "Pages",
    icon: "pages",
  },
  {
    href: "/superadmin/products",
    label: "Products",
    icon: "products",
    subItems: [
      { href: "/superadmin/products", label: "All Products" },
      { href: "/superadmin/products/new", label: "Add New Product" },
      { href: "/superadmin/categories", label: "Categories" },
      { href: "/superadmin/specifications", label: "Colors" },
    ],
  },
  {
    href: "/superadmin/promotion",
    label: "Promotion",
    icon: "promotion",
    subItems: [
      { href: "/superadmin/promotion/flash-sale", label: "Flash Sale" },
    ],
  },
  { href: "/superadmin/promotion/promo-codes", label: "Promo Codes", icon: "promotion" },
  { href: "/superadmin/orders", label: "Orders", icon: "orders" },
  { href: "/superadmin/reviews", label: "Reviews", icon: "reviews" },
  { href: "/superadmin/contact-messages", label: "Contact Form", icon: "reviews" },
  { href: "/superadmin/customers", label: "Customers", icon: "users" },
  { href: "/superadmin/admins", label: "Manage Admin", icon: "settings" },
  { href: "/superadmin/payment-qr", label: "Payment Methods", icon: "settings" },
  { href: "/superadmin/settings", label: "Settings", icon: "settings" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [expandedNav, setExpandedNav] = useState<Record<string, boolean>>({});

  const isLoginPage = pathname === "/superadmin" || pathname === "/superadmin/forgot-password";

  const checkAuth = useCallback(() => {
    if (!isLoginPage && !adminApi.isAuthenticated()) {
      router.push("/superadmin");
    }
  }, [router, isLoginPage]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const handleLogout = () => {
    adminApi.logout();
    router.push("/superadmin");
  };

  const user = adminApi.getUser();

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!isClient) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!adminApi.isAuthenticated()) {
    return null;
  }

  return (
    <AlertProvider>
      <div className="admin-shell min-h-screen bg-[#f3f3f3]">
        <aside className={`fixed top-0 left-0 h-full bg-[#0b2545] transition-all duration-300 z-40 flex flex-col ${sidebarOpen ? "w-64" : "w-20"} ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
          <div className="h-16 flex items-center px-4 border-b border-white/10 flex-shrink-0">
            {sidebarOpen && <span className="text-white font-semibold text-lg">LUX SOFA</span>}
          </div>

          <nav className="flex-1 overflow-y-auto mt-4 px-3 pb-4 scrollbar-hide">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const hasSubItems = "subItems" in item && item.subItems && item.subItems.length > 0;
                const isActive = hasSubItems
                  ? item.subItems!.some(sub => pathname === sub.href || pathname.startsWith(sub.href + "/"))
                  : pathname === item.href || pathname.startsWith(item.href + "/");
                const isExpanded = hasSubItems ? (expandedNav[item.href] ?? isActive) : false;

                return (
                  <li key={item.href}>
                    <div className="flex items-center">
                      <Link
                        href={item.href}
                        className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                          isActive ? "bg-white/15 text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <span className="font-medium text-sm">{item.label}</span>
                      </Link>
                      {hasSubItems && (
                        <button
                          type="button"
                          onClick={() => setExpandedNav(prev => ({ ...prev, [item.href]: !isExpanded }))}
                          className="flex h-11 w-11 shrink-0 items-center justify-center text-white/75 hover:text-white"
                          aria-label="Toggle sub-items"
                        >
                          <svg className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </button>
                      )}
                    </div>
                    {hasSubItems && isExpanded && (
                      <ul className="mt-1 ml-4 space-y-1 border-l border-white/10 pl-3">
                        {item.subItems!.map((sub) => {
                          const isSubActive = pathname === sub.href || pathname.startsWith(sub.href + "/");
                          return (
                            <li key={sub.href}>
                              <Link
                                href={sub.href}
                                className={`block px-4 py-2 rounded-lg text-sm transition-all ${
                                  isSubActive ? "bg-white/15 text-white" : "text-white/65 hover:bg-white/10 hover:text-white"
                                }`}
                                onClick={() => setMobileMenuOpen(false)}
                              >
                                {sub.label}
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
          </nav>

          <div className="px-3 pb-4 flex-shrink-0">
            <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/75 hover:bg-white/10 hover:text-white transition-all">
              <span className="font-medium text-sm">Back to Website</span>
            </Link>
          </div>
        </aside>

        {mobileMenuOpen ? (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          />
        ) : null}

        <div className={`transition-all duration-300 ${sidebarOpen ? "lg:ml-64" : "lg:ml-20"}`}>
          <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between gap-2 px-4 lg:px-8 sticky top-0 z-20">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
              >
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>
              <h2 className="min-w-0 truncate text-lg font-semibold text-slate-800 capitalize">
                {pathname.split("/").pop() || "Dashboard"}
              </h2>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-slate-700">{user?.name}</p>
                  <p className="text-xs text-slate-500">{user?.role}</p>
                </div>
                <button onClick={handleLogout} className="ml-2 flex min-h-11 items-center gap-2 px-3 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-lg" title="Logout">
                  <span className="text-sm font-medium">Log out</span>
                </button>
              </div>
            </div>
          </header>
          <main className="p-4 lg:p-8">{children}</main>
        </div>
      </div>
    </AlertProvider>
  );
}
