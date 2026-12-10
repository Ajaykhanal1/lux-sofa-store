"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { adminApi } from "@/lib/admin-api";
import { triggerRevalidate } from "@/lib/admin-revalidate";
import { formatNpr } from "@/lib/utils";
import { stripHtml } from "@/lib/html";

interface AdminProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  sale_price?: number;
  image: string;
  stock: number;
  sku: string;
  slug?: string;
  featured?: boolean;
  new_arrival?: boolean;
  status?: 'active' | 'inactive';
  category_id: number;
  category?: { id: number; name: string };
  categories?: { id: number; name: string }[];
  attributes?: { attribute_id: number; value: string; color?: string }[];
  gallery?: { id: number; image: string; sort_order: number }[];
}

export default function AdminProducts() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [lowStockFilter, setLowStockFilter] = useState(false);
  const [outOfStockFilter, setOutOfStockFilter] = useState(false);
  const [categories, setCategories] = useState<{id: number; name: string; slug: string}[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const productsPerPage = 50;
  const [currentPage, setCurrentPage] = useState(1);

  const buildQuery = useCallback((page: number) => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("per_page", String(productsPerPage));
    if (searchTerm.trim()) p.set("search", searchTerm.trim());
    if (statusFilter !== "all") p.set("status", statusFilter);
    if (lowStockFilter) p.set("low_stock", "1");
    if (outOfStockFilter) p.set("out_of_stock", "1");
    if (categoryFilter !== "all") p.set("category", categoryFilter);
    return p.toString();
  }, [searchTerm, statusFilter, lowStockFilter, outOfStockFilter, categoryFilter]);

  const fetchProducts = useCallback(async (page: number) => {
    setLoading(true);
    try {
      const [productsRes, categoriesData] = await Promise.all([
        adminApi.get<{ data: AdminProduct[]; current_page: number; last_page: number; total: number }>(
          `/admin/products?${buildQuery(page)}`
        ),
        adminApi.get<{id: number; name: string; slug: string}[]>('/categories'),
      ]);
      setProducts(productsRes.data);
      setTotalPages(Math.max(1, productsRes.last_page));
      setTotalProducts(productsRes.total);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, [buildQuery]);

  // A filter change resets to page 1; this also covers the initial load.
  useEffect(() => {
    setCurrentPage(1);
    fetchProducts(1);
  }, [fetchProducts]);

  // Page changes fetch on their own. The fetcher is read through a ref so a
  // filter change does not also re-request the page the user was on.
  const fetchRef = useRef(fetchProducts);
  fetchRef.current = fetchProducts;

  useEffect(() => {
    if (currentPage > 1) fetchRef.current(currentPage);
  }, [currentPage]);

  const refetch = () => fetchProducts(currentPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectAll = products.length > 0 && products.every(p => selectedIds.has(p.id));

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedIds(prev => {
        const next = new Set(prev);
        products.forEach(p => next.delete(p.id));
        return next;
      });
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        products.forEach(p => next.add(p.id));
        return next;
      });
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    setBulkDeleting(true);
    try {
      await adminApi.post('/admin/products/bulk-destroy', { ids: Array.from(selectedIds) });
      setSelectedIds(new Set());
      setShowBulkDeleteModal(false);
      refetch();
      triggerRevalidate(['/', '/shop', '/category']);
    } catch (error) {
      console.error('Error bulk deleting products:', error);
    } finally {
      setBulkDeleting(false);
    }
  };

  const toggleFeatured = async (product: AdminProduct) => {
    try {
      await adminApi.put(`/admin/products/${product.slug}`, {
        name: product.name,
        description: product.description,
        image: product.image,
        sku: product.sku,
        featured: !product.featured,
      });
      refetch();
      triggerRevalidate(['/', '/shop', '/products', '/category']);
    } catch (error) {
      console.error('Error toggling featured:', error);
    }
  };

  const toggleNewArrival = async (product: AdminProduct) => {
    try {
      await adminApi.put(`/admin/products/${product.slug}`, {
        name: product.name,
        description: product.description,
        image: product.image,
        sku: product.sku,
        new_arrival: !product.new_arrival,
      });
      refetch();
      triggerRevalidate(['/', '/shop', '/products', '/category']);
    } catch (error) {
      console.error('Error toggling new arrival:', error);
    }
  };

  const toggleStatus = async (product: AdminProduct) => {
    try {
      const newStatus = product.status === 'active' ? 'inactive' : 'active';
      await adminApi.put(`/admin/products/${product.slug}`, {
        name: product.name,
        description: product.description,
        image: product.image,
        sku: product.sku,
        status: newStatus,
      });
      refetch();
      triggerRevalidate(['/', '/shop', '/products', '/category']);
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Products</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your product inventory ({totalProducts.toLocaleString()} products{selectedIds.size > 0 ? `, ${selectedIds.size} selected` : ''})</p>
        </div>
        <div className="flex gap-2">
          {selectedIds.size > 0 && (
            <button
              onClick={() => setShowBulkDeleteModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-red-200 text-red-700 rounded-lg hover:bg-red-50 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete
              <span className="ml-1 px-1.5 py-0.5 text-xs font-medium bg-red-100 text-red-700 rounded-full">{selectedIds.size}</span>
            </button>
          )}
          <Link
            href="/superadmin/products/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Product
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 border border-slate-200">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
          <div className="flex-1">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              />
            </div>
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2.5 border border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name.toLowerCase()}>{cat.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <label className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
            <input
              type="checkbox"
              checked={lowStockFilter}
              onChange={(e) => setLowStockFilter(e.target.checked)}
              className="w-4 h-4 text-amber-600 border-slate-300 rounded focus:ring-amber-500"
            />
            <span className="text-sm text-slate-700">Low Stock (1–5)</span>
          </label>
          <label className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
            <input
              type="checkbox"
              checked={outOfStockFilter}
              onChange={(e) => setOutOfStockFilter(e.target.checked)}
              className="w-4 h-4 text-red-600 border-slate-300 rounded focus:ring-red-500"
            />
            <span className="text-sm text-slate-700">Out of Stock (0)</span>
          </label>
        </div>
      </div>

      {/* Products Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-slate-500 mt-4">Loading products...</p>
            </div>
          ) : (
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-300">
                  <tr>
                    <th className="py-4 px-6 w-10">
                      <input
                        type="checkbox"
                        checked={selectAll}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                      />
                    </th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Home</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                    <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock</th>
                    <th className="text-right py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  {products.map((product, index) => (
                    <tr key={product.id} className={`${product.stock !== undefined && product.stock <= 5 ? 'bg-red-50' : 'bg-white hover:bg-slate-50'}`}>
                      <td className="py-4 px-6">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(product.id)}
                          onChange={() => toggleSelect(product.id)}
                          className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                        />
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-4">
                          <img src={product.image} alt={product.name} className="w-14 h-14 rounded-lg object-cover bg-slate-100" />
                          <div>
                            <p className="font-medium text-slate-800">{product.name}</p>
                            <p className="text-sm text-slate-500 truncate max-w-[260px]">{stripHtml(product.description)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => toggleFeatured(product)}
                            className={`p-2 rounded-lg transition-colors ${
                              product.featured
                                ? 'text-amber-500 hover:text-amber-600 hover:bg-amber-50'
                                : 'text-slate-300 hover:text-amber-500 hover:bg-amber-50'
                            }`}
                            title={product.featured ? 'Remove from featured' : 'Add to featured'}
                          >
                            <svg className="w-6 h-6" fill={product.featured ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => toggleNewArrival(product)}
                            className={`p-2 rounded-lg transition-colors ${
                              product.new_arrival
                                ? 'text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50'
                                : 'text-slate-300 hover:text-emerald-500 hover:bg-emerald-50'
                            }`}
                            title={product.new_arrival ? 'Remove from new arrivals' : 'Add to new arrivals'}
                          >
                            <svg className="w-6 h-6" fill={product.new_arrival ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <button
                          onClick={() => toggleStatus(product)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            product.status === 'active'
                              ? 'bg-green-500'
                              : 'bg-slate-300'
                          }`}
                          title={product.status === 'active' ? 'Active - Click to deactivate' : 'Inactive - Click to activate'}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              product.status === 'active' ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <span className={`ml-2 inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${
                          product.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {product.status || 'active'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap gap-1">
                          {product.categories && product.categories.length > 0
                            ? product.categories.map((cat) => (
                              <span key={cat.name} className="inline-flex px-3 py-1 text-xs font-medium text-slate-700">
                                {cat.name}
                              </span>
                            ))
                            : (
                              <span className="inline-flex px-3 py-1 text-xs font-medium text-slate-700">
                                {product.category?.name || "—"}
                              </span>
                            )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-xs text-slate-700">
                          {formatNpr(Number(product.price))}
                          {product.sale_price && product.sale_price > 0 && (
                            <span className="text-red-500 font-semibold ml-1">→ {formatNpr(Number(product.sale_price))}</span>
                          )}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        {product.stock !== undefined ? (
                          <span className={`inline-flex px-2 py-1 text-xs font-medium ${product.stock <= 5 ? 'text-red-700' : 'text-green-700'}`}>
                            {product.stock}
                            {product.stock <= 5 && (
                              <span className="ml-1 px-1.5 py-0.5 bg-red-100 text-red-700 rounded text-xs">Low</span>
                            )}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/superadmin/products/edit/${product.slug || product.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
                          >
                            <span>Edit</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
</tbody>
              </table>
            </div>
          )}

          {!loading && (
            <div className="md:hidden divide-y divide-slate-100">
              {products.map((product, index) => (
                <div key={product.id} className={`p-4 ${product.stock !== undefined && product.stock <= 5 ? 'bg-red-50' : index % 2 === 0 ? 'bg-gray-100' : 'bg-white'}`}>
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(product.id)}
                      onChange={() => toggleSelect(product.id)}
                      className="mt-1 w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                    />
                  <div className="flex gap-4 flex-1">
                    <img src={product.image} alt={product.name} className="w-20 h-20 rounded-lg object-cover bg-slate-100" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 truncate">{product.name}</p>
                      <p className="text-sm text-slate-500 truncate">{stripHtml(product.description)}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {product.categories && product.categories.length > 0
                          ? product.categories.map((cat) => (
                            <span key={cat.name} className="inline-flex px-2 py-0.5 text-xs font-medium text-slate-700">
                              {cat.name}
                            </span>
                          ))
                          : (
                            <span className="inline-flex px-2 py-0.5 text-xs font-medium text-slate-700">
                              {product.category?.name || "—"}
                            </span>
                          )}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        <span className="inline-flex px-2 py-0.5 text-xs font-medium text-slate-700">
                          {formatNpr(Number(product.price))}{product.sale_price && product.sale_price > 0 ? ` → ${formatNpr(product.sale_price)}` : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => toggleStatus(product)}
                          className={`relative inline-flex h-11 w-11 items-center rounded-full transition-colors ${
                            product.status === 'active'
                              ? 'bg-green-500'
                              : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                              product.status === 'active' ? 'translate-x-5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <span className={`text-xs font-medium ${
                          product.status === 'active'
                            ? 'text-green-600'
                            : 'text-slate-500'
                        }`}>
                          {product.status || 'active'}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => toggleFeatured(product)}
                        className={`h-11 w-11 p-0 rounded-lg ${product.featured ? 'text-amber-500' : 'text-slate-300'}`}
                      >
                        <svg className="w-5 h-5" fill={product.featured ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => toggleNewArrival(product)}
                        className={`h-11 w-11 p-0 rounded-lg ${product.new_arrival ? 'text-emerald-500' : 'text-slate-300'}`}
                        title={product.new_arrival ? 'Remove from new arrivals' : 'Add to new arrivals'}
                      >
                        <svg className="w-5 h-5" fill={product.new_arrival ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </button>
                      <Link
                        href={`/superadmin/products/edit/${product.slug || product.id}`}
                        className="inline-flex items-center gap-1 min-h-11 px-2 py-2 text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg"
                      >
                        <span>Edit</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Showing {(currentPage - 1) * productsPerPage + 1} to {Math.min(currentPage * productsPerPage, totalProducts)} of {totalProducts.toLocaleString()} products
        </p>
        <div className="flex flex-wrap gap-1">
          <button 
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="min-h-11 px-3 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            Previous
          </button>
          {currentPage > 2 && (
            <>
              <button onClick={() => handlePageChange(1)} className="min-h-11 px-3 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 text-sm">1</button>
              {currentPage > 3 && <span className="px-2 py-1.5 text-slate-400">...</span>}
            </>
          )}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(page => page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1))
            .map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`min-h-11 px-3 py-2 rounded-lg text-sm ${
                  currentPage === page
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {page}
              </button>
            ))}
          {currentPage < totalPages - 1 && (
            <>
              {currentPage < totalPages - 2 && <span className="px-2 py-1.5 text-slate-400">...</span>}
              <button onClick={() => handlePageChange(totalPages)} className="min-h-11 px-3 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 text-sm">{totalPages}</button>
            </>
          )}
          <button 
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="min-h-11 px-3 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            Next
          </button>
        </div>
      </div>

      {/* Bulk Delete Confirmation Modal */}
      {showBulkDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">Delete {selectedIds.size} Product{selectedIds.size !== 1 ? 's' : ''}</h3>
              <p className="text-slate-500 mb-6">
                Are you sure you want to delete {selectedIds.size} selected product{selectedIds.size !== 1 ? 's' : ''}? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowBulkDeleteModal(false)}
                  disabled={bulkDeleting}
                  className="flex-1 px-6 py-3 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkDelete}
                  disabled={bulkDeleting}
                  className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {bulkDeleting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.216A8 8 0 0120 12h4c0 6.627-5.373 12-12 12v-4z" />
                      </svg>
                      Deleting...
                    </span>
                  ) : (
                    `Delete ${selectedIds.size}`
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
