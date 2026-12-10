"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { adminApi } from "@/lib/admin-api";
import { formatNpr } from "@/lib/utils";

interface Order {
  id: number;
  order_number: string;
  total: number;
  status: string;
  cancellation_reason?: string;
  created_at: string;
  updated_at: string;
  email: string;
  first_name: string;
  last_name: string;
  address: string;
  apartment: string;
  city: string;
  postal_code: string;
  phone: string;
  shipping_method: string;
  payment_method: string;
  subtotal: number;
  shipping_cost: number;
  user_id: number;
  user?: { name: string; email: string };
  items?: OrderItem[];
}

interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price: number;
  size?: string;
  product?: { name: string; image?: string };
}

interface BestSeller {
  product_id: number;
  name: string;
  image?: string;
  qty_sold: number;
  revenue: number;
}

interface OutOfStockItem {
  id: number;
  name: string;
  image?: string;
  stock: number;
  sku?: string;
  slug?: string;
}

interface TopCustomer {
  id: number;
  name: string;
  email: string;
  orders_count: number;
  total_spent: number;
}

interface StatusBucket {
  status: string;
  count: number;
}

interface DailyStat {
  date: string;
  orders: number;
  revenue: number;
}

interface DashboardStats {
  period: string;
  total_orders: number;
  total_revenue: number;
  total_products: number;
  total_customers: number;
  total_customers_global: number;
  low_stock_products: number;
  out_of_stock_products: number;
  best_selling: BestSeller[];
  out_of_stock: OutOfStockItem[];
  top_customers: TopCustomer[];
  status_breakdown: StatusBucket[];
  daily_stats: DailyStat[];
  periods: Record<string, string>;
}

const periodLabels: Record<string, string> = {
  all_time: "All time",
  today: "Today",
  yesterday: "Yesterday",
  last_7_days: "Last 7 days",
  last_30_days: "Last 30 days",
  last_3_months: "Last 3 months",
  last_6_months: "Last 6 months",
  last_360_days: "Last 360 days",
  this_year: "This year",
  last_year: "Last year",
};

const isCustomPeriod = (key: string) => key.startsWith("custom_");
const periodLabel = (key: string) =>
  isCustomPeriod(key)
    ? `Custom: ${key.replace("custom_", "").replace(/_/g, " → ")}`
    : periodLabels[key] || "All time";

const periods = [
  { key: "all_time", label: "All Time" },
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "last_7_days", label: "Last 7 Days" },
];

const customPeriods = [
  { key: "last_30_days", label: "Last 30 Days" },
  { key: "last_3_months", label: "Last 3 Months" },
  { key: "last_6_months", label: "Last 6 Months" },
  { key: "last_360_days", label: "Last 360 Days" },
  { key: "this_year", label: "This Year" },
  { key: "last_year", label: "Last Year" },
];

const PRIMARY = "var(--primary)";
const PRIMARY_DARK = "var(--primary-dark)";
const SECONDARY = "var(--secondary)";
const PRIMARY_SOFT = "var(--primary-light)";

const CARD_THEMES = {
  revenue:   { gradient: "from-[var(--primary)] to-[var(--primary-dark)]", shadow: "shadow-black/20", glow: "bg-white/20" },
  orders:    { gradient: "from-[var(--secondary)] to-[var(--secondary-dark)]", shadow: "shadow-black/20", glow: "bg-white/20" },
  customers: { gradient: "from-[var(--primary)] to-[var(--primary-hover)]", shadow: "shadow-black/20", glow: "bg-white/20" },
  products:  { gradient: "from-[var(--secondary)] to-[var(--secondary-hover)]", shadow: "shadow-black/20", glow: "bg-white/20" },
  lowStock:  { gradient: "from-amber-600 to-red-700",         shadow: "shadow-amber-700/40",   glow: "bg-amber-500/30" },
  outStock:  { gradient: "from-rose-700 to-red-900",          shadow: "shadow-rose-800/40",    glow: "bg-rose-500/30" },
} as const;

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    processing: "bg-blue-100 text-blue-700 border-blue-200",
    shipped: "bg-violet-100 text-violet-700 border-violet-200",
    delivered: "bg-emerald-100 text-emerald-700 border-emerald-200",
    cancelled: "bg-red-100 text-red-700 border-red-200",
  };
  return map[status.toLowerCase()] || "bg-slate-100 text-slate-700 border-slate-200";
};

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: "Pending",
    processing: "Processing",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };
  return labels[status] || status;
};

const formatRs = (n: number) => formatNpr(n);

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState("all_time");
  const [showCustomDropdown, setShowCustomDropdown] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({ start: "", end: "" });
  const [animatedStats, setAnimatedStats] = useState({
    orders: 0, products: 0, customers: 0, revenue: 0,
    lowStock: 0, outOfStock: 0,
  });

  useEffect(() => {
    fetchDashboardData();
  }, [selectedPeriod]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".custom-dropdown")) setShowCustomDropdown(false);
    };
    if (showCustomDropdown) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [showCustomDropdown]);

  useEffect(() => {
    if (!stats) return;
    const duration = 1400;
    const steps = 30;
    const interval = duration / steps;
    let step = 0;
    const animate = () => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 4);
      setAnimatedStats({
        orders: Math.floor((stats.total_orders || 0) * eased),
        products: stats.total_products || 0,
        customers: stats.total_customers || 0,
        revenue: Math.floor((stats.total_revenue || 0) * eased),
        lowStock: stats.low_stock_products || 0,
        outOfStock: stats.out_of_stock_products || 0,
      });
      if (step < steps) setTimeout(animate, interval);
    };
    animate();
  }, [stats]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [ordersRes, statsRes] = await Promise.all([
        adminApi.get<{ data: Order[] }>("/admin/orders", { per_page: "8" }),
        adminApi.get<DashboardStats>(`/admin/dashboard/stats?period=${selectedPeriod}`),
      ]);
      setRecentOrders(ordersRes.data);
      setStats(statsRes);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const goToOrder = (order: Order) => router.push(`/superadmin/orders/${order.id}`);

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="relative">
          <div className="w-16 h-16 border-4 rounded-full animate-spin" style={{ borderColor: "#E5E7EB", borderTopColor: PRIMARY }} />
        </div>
      </div>
    );
  }

  const periodText = periodLabel(selectedPeriod);
  const totalOrders = stats?.total_orders || 0;
  const totalRevenue = stats?.total_revenue || 0;
  const totalProducts = stats?.total_products || 0;
  const totalCustomers = stats?.total_customers || 0;
  const lowStock = stats?.low_stock_products || 0;
  const outOfStock = stats?.out_of_stock_products || 0;
  const bestSelling = stats?.best_selling || [];
  const outOfStockList = stats?.out_of_stock || [];
  const topCustomers = stats?.top_customers || [];
  const statusBreakdown = stats?.status_breakdown || [];
  const dailyStats = stats?.daily_stats || [];

  const maxDailyOrders = Math.max(1, ...dailyStats.map((d) => d.orders));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg"
            style={{ backgroundColor: PRIMARY, boxShadow: "0 10px 25px -10px rgba(var(--primary-rgb), 0.35)" }}
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Analytics Overview</h1>
            <p className="text-sm text-slate-500">Track performance across all regions</p>
          </div>
        </div>

        {/* Period filters */}
        <div className="relative custom-dropdown flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
          {periods.map((p) => {
            const active = selectedPeriod === p.key && !showCustomDropdown;
            return (
              <button
                key={p.key}
                onClick={() => { setSelectedPeriod(p.key); setShowCustomDropdown(false); }}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  active ? "text-white shadow-md" : "text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                }`}
                style={active ? { backgroundColor: PRIMARY } : {}}
              >
                {p.label}
              </button>
            );
          })}
          <div className="relative">
            <button
              onClick={() => setShowCustomDropdown(!showCustomDropdown)}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 flex items-center gap-1 ${
                showCustomDropdown ? "text-white shadow-md" : "text-slate-600 hover:bg-slate-50 hover:text-slate-800"
              }`}
              style={showCustomDropdown ? { backgroundColor: PRIMARY } : {}}
            >
              Custom
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showCustomDropdown && (
              <div className="absolute right-0 top-full z-50 mt-1 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                <div className="p-3 border-b border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Quick Select</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {customPeriods.map((p) => (
                      <button
                        key={p.key}
                        onClick={() => { setSelectedPeriod(p.key); setShowCustomDropdown(false); }}
                        className="px-3 py-2 text-sm text-left text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium"
                        style={{ "--hover-color": PRIMARY } as React.CSSProperties}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-3 bg-slate-50">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Custom Range</p>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1">
                      <label className="text-[10px] text-slate-400 block mb-1 ml-0.5">Start Date</label>
                      <input
                        type="date"
                        value={customDateRange.start}
                        onChange={(e) => setCustomDateRange({ ...customDateRange, start: e.target.value })}
                        className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:border-transparent cursor-pointer"
                        style={{ outlineColor: PRIMARY }}
                      />
                    </div>
                    <span className="text-slate-400 mt-4">→</span>
                    <div className="flex-1">
                      <label className="text-[10px] text-slate-400 block mb-1 ml-0.5">End Date</label>
                      <input
                        type="date"
                        value={customDateRange.end}
                        onChange={(e) => setCustomDateRange({ ...customDateRange, end: e.target.value })}
                        className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:border-transparent cursor-pointer"
                        style={{ outlineColor: PRIMARY }}
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (customDateRange.start && customDateRange.end) {
                        setSelectedPeriod(`custom_${customDateRange.start}_${customDateRange.end}`);
                        setShowCustomDropdown(false);
                      }
                    }}
                    disabled={!customDateRange.start || !customDateRange.end}
                    className="w-full py-2 text-white text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    style={{ backgroundColor: PRIMARY }}
                  >
                    Apply Custom Range
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Primary stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ColorStatCard
          label="Total Revenue"
          value={formatRs(animatedStats.revenue)}
          sublabel={periodText}
          icon="revenue"
          theme="revenue"
        />
        <ColorStatCard
          label="Total Orders"
          value={animatedStats.orders.toLocaleString()}
          sublabel={periodText}
          icon="orders"
          theme="orders"
        />
        <ColorStatCard
          label="Total Customers"
          value={animatedStats.customers.toLocaleString()}
          sublabel="Registered customers"
          icon="customers"
          theme="customers"
        />
        <ColorStatCard
          label="Total Products"
          value={animatedStats.products.toLocaleString()}
          sublabel="In inventory"
          icon="products"
          theme="products"
        />
      </div>

      {/* Inventory alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ColorStatCard
          label="Low Stock Products"
          value={lowStock.toLocaleString()}
          sublabel="Stock ≤ 5 — restock soon"
          icon="alert"
          theme="lowStock"
          href="/superadmin/products"
          cta="View →"
        />
        <ColorStatCard
          label="Out of Stock Products"
          value={outOfStock.toLocaleString()}
          sublabel="Need immediate attention"
          icon="outStock"
          theme="outStock"
          href="/superadmin/products"
          cta="View →"
        />
      </div>

      {/* Sales activity + Status breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Sales Activity</h2>
              <p className="text-sm text-slate-500">Last 7 days — {periodText.toLowerCase()}</p>
            </div>
          </div>
          <div className="relative w-full">
            {(() => {
              const W = 700;
              const H = 180;
              const padL = 36, padR = 12, padT = 12, padB = 28;
              const innerW = W - padL - padR;
              const innerH = H - padT - padB;
              const maxVal = Math.max(1, ...dailyStats.map((d) => d.orders));
              const stepX = dailyStats.length > 1 ? innerW / (dailyStats.length - 1) : 0;
              const points = dailyStats.map((d, i) => ({
                x: padL + i * stepX,
                y: padT + innerH - (d.orders / maxVal) * innerH,
                raw: d,
              }));
              const pathLine = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
              const pathArea = points.length
                ? `${pathLine} L ${points[points.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
                : "";
              const ticks = 4;
              const tickVals = Array.from({ length: ticks + 1 }, (_, i) => Math.round((maxVal / ticks) * i));
              return (
                <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
                  <defs>
                    <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={PRIMARY} stopOpacity="0.35" />
                      <stop offset="100%" stopColor={PRIMARY} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {tickVals.map((v, i) => {
                    const y = padT + innerH - (v / maxVal) * innerH;
                    return (
                      <g key={i}>
                        <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" strokeWidth="0.5" />
                        <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9" fill="#94A3B8">{v}</text>
                      </g>
                    );
                  })}
                  {pathArea && <path d={pathArea} fill="url(#lineFill)" />}
                  {pathLine && <path d={pathLine} fill="none" stroke={PRIMARY} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
                  {points.map((p, i) => (
                    <g key={i} className="group">
                      <circle cx={p.x} cy={p.y} r="4" fill="white" stroke={PRIMARY} strokeWidth="2" />
                      <text x={p.x} y={H - 10} textAnchor="middle" fontSize="10" fill="#64748B" fontWeight="500">
                        {new Date(p.raw.date).toLocaleDateString("en-US", { weekday: "short" })}
                      </text>
                      <g className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ pointerEvents: "none" }}>
                        <rect x={p.x - 50} y={p.y - 36} width="100" height="26" rx="6" fill={PRIMARY_DARK} />
                        <text x={p.x} y={p.y - 23} textAnchor="middle" fontSize="10" fill="white" fontWeight="600">
                          {p.raw.orders} orders · {formatRs(p.raw.revenue)}
                        </text>
                      </g>
                    </g>
                  ))}
                </svg>
              );
            })()}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <h2 className="text-lg font-bold text-slate-800 mb-1">Order Status</h2>
          <p className="text-sm text-slate-500 mb-4">{periodText}</p>
          <div className="space-y-3">
            {statusBreakdown.length === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center">No orders in this period.</p>
            ) : (
              statusBreakdown.map((s) => {
                const pct = totalOrders > 0 ? (s.count / totalOrders) * 100 : 0;
                return (
                  <div key={s.status}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`inline-flex px-2.5 py-0.5 text-xs font-medium rounded-full border ${getStatusColor(s.status)}`}>
                        {getStatusLabel(s.status)}
                      </span>
                      <span className="text-sm font-semibold text-slate-700">{s.count}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: PRIMARY }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Product performance + top customers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div
            className="p-5 text-white"
            style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)" }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Product Performance</h2>
                <p className="text-sm text-white/75 mt-0.5">All time — by units sold</p>
              </div>
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: SECONDARY }}
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
            </div>
          </div>
          {bestSelling.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center" style={{ backgroundColor: PRIMARY_SOFT }}>
                <svg className="w-7 h-7" style={{ color: PRIMARY }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-700">No sales data yet</p>
              <p className="text-xs text-slate-400 mt-1">Order items will appear here as sales come in.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {bestSelling.map((p, i) => {
                const maxRev = Math.max(...bestSelling.map((x) => x.revenue));
                const pct = maxRev > 0 ? (p.revenue / maxRev) * 100 : 0;
                const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : null;
                return (
                  <li key={p.product_id} className="group relative p-4 hover:bg-slate-50/60 transition-colors">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                        style={{
                          background: i === 0
                            ? "linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)"
                            : i === 1
                            ? "linear-gradient(135deg, #94A3B8 0%, #64748B 100%)"
                            : i === 2
                            ? "linear-gradient(135deg, #D97706 0%, #B45309 100%)"
                            : `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`,
                        }}
                      >
                        {medal ?? (i + 1)}
                      </span>
                      {p.image ? (
                        <img src={p.image} alt={p.name} className="w-12 h-12 rounded-lg object-cover bg-slate-100 flex-shrink-0" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 text-xs flex-shrink-0">N/A</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">{p.name}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: PRIMARY }} />
                          </div>
                          <span className="text-xs text-slate-500 flex-shrink-0">{p.qty_sold} units</span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-bold" style={{ color: PRIMARY }}>{formatRs(p.revenue)}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div
            className="p-5 text-white"
            style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)" }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Top Customers</h2>
                <p className="text-sm text-white/75 mt-0.5">All time — by orders</p>
              </div>
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: SECONDARY }}
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
          </div>
          {topCustomers.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center" style={{ backgroundColor: PRIMARY_SOFT }}>
                <svg className="w-7 h-7" style={{ color: PRIMARY }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-700">No customer orders yet</p>
              <p className="text-xs text-slate-400 mt-1">Top spenders will appear here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {topCustomers.map((c, i) => {
                const maxSpent = Math.max(...topCustomers.map((x) => x.total_spent));
                const pct = maxSpent > 0 ? (c.total_spent / maxSpent) * 100 : 0;
                const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : null;
                return (
                  <li key={c.id} className="group relative p-4 hover:bg-slate-50/60 transition-colors">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                        style={{
                          background: i === 0
                            ? "linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)"
                            : i === 1
                            ? "linear-gradient(135deg, #94A3B8 0%, #64748B 100%)"
                            : i === 2
                            ? "linear-gradient(135deg, #D97706 0%, #B45309 100%)"
                            : "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)",
                        }}
                      >
                        {medal ?? (i + 1)}
                      </span>
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                        style={{
                          background: `linear-gradient(135deg, hsl(${(c.id * 37) % 360}, 65%, 55%) 0%, hsl(${(c.id * 37 + 40) % 360}, 65%, 45%) 100%)`,
                        }}
                      >
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">{c.name}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "linear-gradient(90deg, var(--primary) 0%, var(--primary-dark) 100%)" }} />
                          </div>
                          <span className="text-xs text-slate-500 flex-shrink-0">{c.orders_count} orders</span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-bold" style={{ color: PRIMARY }}>{formatRs(c.total_spent)}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Out of Stock list */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Out of Stock Products</h2>
            <p className="text-sm text-slate-500">{outOfStock.toLocaleString()} product(s) currently unavailable</p>
          </div>
          <Link href="/superadmin/products" className="text-sm font-medium" style={{ color: PRIMARY }}>
            Manage products →
          </Link>
        </div>
        {outOfStockList.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">All products are in stock. 🎉</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="text-left py-3 px-5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Product</th>
                  <th className="text-left py-3 px-5 text-xs font-semibold text-slate-600 uppercase tracking-wider">SKU</th>
                  <th className="text-right py-3 px-5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Stock</th>
                  <th className="text-right py-3 px-5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody>
                {outOfStockList.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        {p.image ? (
                          <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-slate-100" />
                        )}
                        <p className="text-sm font-medium text-slate-800 line-clamp-2 max-w-md">{p.name}</p>
                      </div>
                    </td>
                    <td className="py-3 px-5 text-sm text-slate-500 font-mono">{p.sku || "—"}</td>
                    <td className="py-3 px-5 text-right">
                      <span className="inline-flex px-2.5 py-0.5 text-xs font-semibold rounded-full" style={{ backgroundColor: "#FEE2E2", color: SECONDARY }}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <a href={`/superadmin/products`} className="text-sm font-medium" style={{ color: PRIMARY }}>
                        Restock →
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Recent Orders</h2>
              <p className="text-sm text-slate-500">Latest transactions across all regions</p>
            </div>
            <Link href="/superadmin/orders" className="inline-flex items-center gap-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors">
              View All
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left py-3 px-5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Order</th>
                <th className="text-left py-3 px-5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Customer</th>
                <th className="text-left py-3 px-5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Date</th>
                <th className="text-left py-3 px-5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Amount</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.slice(0, 10).map((order) => (
                <tr
                  key={order.id}
                  onClick={() => goToOrder(order)}
                  className="border-b border-slate-100 hover:bg-slate-50/60 cursor-pointer transition-colors"
                >
                  <td className="py-4 px-5">
                    <span className="font-semibold text-slate-800">#{order.id}</span>
                  </td>
                  <td className="py-4 px-5">
                    <div>
                      <p className="font-medium text-slate-800">{order.first_name} {order.last_name}</p>
                      <p className="text-xs text-slate-500">{order.user?.email || order.email}</p>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-sm text-slate-500">
                    {new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="py-4 px-5">
                    <span className="text-sm font-semibold text-slate-800">{formatRs(order.total)}</span>
                  </td>
                  <td className="py-4 px-3">
                    <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ColorStatCard({
  label,
  value,
  sublabel,
  icon,
  theme,
  href,
  cta,
}: {
  label: string;
  value: string;
  sublabel: string;
  icon: string;
  theme: keyof typeof CARD_THEMES;
  href?: string;
  cta?: string;
}) {
  const t = CARD_THEMES[theme];
  const icons: Record<string, React.ReactElement> = {
    revenue: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    orders: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>,
    customers: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
    products: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>,
    alert: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
    outStock: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>,
  };
  const content = (
    <div
      className={`relative overflow-hidden rounded-none p-5 shadow-xl ${t.shadow} bg-gradient-to-br ${t.gradient} text-white group hover:scale-[1.02] transition-transform duration-200`}
    >
      <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full ${t.glow} blur-2xl pointer-events-none`} />
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white bg-white/20 backdrop-blur-sm ring-1 ring-white/30">
            {icons[icon]}
          </div>
          {cta ? (
            <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm ring-1 ring-white/30 px-2.5 py-1 rounded-full text-white">{cta}</span>
          ) : (
            <div className="w-2 h-2 rounded-full bg-white/70" />
          )}
        </div>
        <p className="text-sm text-white/90 mb-1 font-medium">{label}</p>
        <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
        <p className="text-xs text-white/85 mt-1">{sublabel}</p>
      </div>
    </div>
  );
  return href ? (
    <a href={href} className="block">{content}</a>
  ) : (
    content
  );
}
