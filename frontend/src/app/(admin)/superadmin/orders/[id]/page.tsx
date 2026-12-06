"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { adminApi } from "@/lib/admin-api";
import { formatNpr } from "@/lib/utils";

interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price: number;
  size?: string;
  attributes?: string;
  product?: { name: string; image?: string };
}

interface Order {
  id: number;
  user_id: number;
  total: number;
  status: string;
  cancellation_reason?: string;
  country_id: number;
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
  full_name?: string | null;
  billing_first_name?: string | null;
  billing_last_name?: string | null;
  billing_full_name?: string | null;
  billing_email?: string | null;
  billing_address?: string | null;
  billing_apartment?: string | null;
  billing_city?: string | null;
  billing_postal_code?: string | null;
  billing_phone?: string | null;
  billing_company_name?: string | null;
  billing_pan_vat?: string | null;
  shipping_method: string;
  payment_method: string;
  payment_screenshot?: string;
  promo_code?: string | null;
  discount?: number;
  subtotal: number;
  shipping_cost: number;
  order_number: string;
  device_type?: string;
  user?: { name: string; email: string };
  items?: OrderItem[];
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function paymentLabel(method?: string): string {
  if (method === "bank_transfer" || method === "bank_qr") return "Bank Transfer";
  if (method === "cod" || method === "cash_on_delivery") return "Cash on Delivery";
  if (!method) return "-";
  return method.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [editStatus, setEditStatus] = useState("");
  const [cancellationReason, setCancellationReason] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");
  const [editSuccess, setEditSuccess] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const data = await adminApi.get<Order>(`/admin/orders/${orderId}`);
      setOrder(data);
      setEditStatus(data.status);
      setCancellationReason(data.cancellation_reason || "");
    } catch (err) {
      console.error("Error fetching order:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const token = localStorage.getItem("admin_token");
      const res = await fetch(`${baseUrl}/api/admin/orders/${orderId}/pdf`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (err) {
      console.error("PDF error:", err);
    } finally {
      setPdfLoading(false);
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError("");
    setEditSuccess("");
    setEditLoading(true);

    try {
      const updateData: { status: string; cancellation_reason?: string } = { status: editStatus };
      if (editStatus === "cancelled" && cancellationReason) {
        updateData.cancellation_reason = cancellationReason;
      }
      const updated = await adminApi.put<Order>(`/admin/orders/${orderId}`, updateData);
      setOrder(updated as Order);
      setEditSuccess("Order status updated successfully!");
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Failed to update order");
    } finally {
      setEditLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Order not found</p>
        <button onClick={() => router.push("/superadmin/orders")} className="mt-4 text-indigo-600 hover:underline">
          Back to Orders
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <button onClick={() => router.push("/superadmin/orders")} className="h-11 w-11 p-0 hover:bg-slate-100 rounded-lg">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold text-slate-800">Order #{order.order_number || order.id}</h1>
        <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${statusColors[order.status] || "bg-slate-100 text-slate-700"}`}>
          {statusLabels[order.status] || order.status}
        </span>
        <div className="ml-auto">
          <button
            onClick={handleDownloadPdf}
            disabled={pdfLoading}
            className="inline-flex items-center gap-2 min-h-11 px-4 py-2 bg-slate-800 text-white text-sm font-medium rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {pdfLoading ? "Loading..." : "Download PDF"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main Content - Order Details */}
        <div className="lg:col-span-2 space-y-4">
          {/* Order Items */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200">
              <h2 className="font-semibold text-slate-800">Order Items</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {order.items?.map((item) => (
                <div key={item.id} className="p-4 flex gap-4">
                  <img 
                    src={item.product?.image || "/placeholder.jpg"} 
                    alt={item.product?.name} 
                    className="w-16 h-16 rounded-lg object-cover bg-slate-100"
                  />
                  <div className="flex-1">
                    {item.product_id ? (
                      <Link
                        href={`/products/${item.product_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-slate-800 hover:text-blue-600 transition-colors"
                      >
                        {item.product?.name || `Product #${item.product_id}`}
                      </Link>
                    ) : (
                      <p className="font-medium text-slate-800">{item.product?.name || `Product #${item.product_id}`}</p>
                    )}
                    <p className="text-sm text-slate-500">Qty: {item.quantity} × {formatNpr(Number(item.price || 0))}</p>
                     {item.attributes ? (
                       <p className="text-xs text-slate-400">{item.attributes}</p>
                     ) : item.size ? (
                       <p className="text-xs text-slate-400">Size: {item.size}</p>
                     ) : null}
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatNpr((item.quantity * Number(item.price || 0)))}</p>
                  </div>
                </div>
              ))}
              {(!order.items || order.items.length === 0) && (
                <div className="p-8 text-center text-slate-500">No items found</div>
              )}
            </div>
            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span>{formatNpr(Number(order.subtotal || 0))}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Shipping</span>
                  <span>{formatNpr(Number(order.shipping_cost || 0))}</span>
                </div>
                {Number(order.discount || 0) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Discount{order.promo_code ? ` (${order.promo_code})` : ""}</span>
                    <span className="text-green-600">-{formatNpr(Number(order.discount || 0))}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold text-lg pt-2 border-t border-slate-200">
                  <span>Total</span>
                  <span>{formatNpr(Number(order.total || 0))}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Billing Address */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-800 mb-3 pb-3 border-b border-slate-200">Billing Address</h2>
            <div className="space-y-3">
              <div>
                <p className="text-base font-bold text-slate-600">Full Name:</p>
                <p className="font-medium text-[15px] font-normal">
                  {order.billing_full_name || `${order.billing_first_name || ""} ${order.billing_last_name || ""}`.trim() || (order.full_name || `${order.first_name} ${order.last_name}`.trim()) || "-"}
                </p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Email Address:</p>
                <p className="text-slate-600 text-[15px] font-normal">{order.billing_email || order.email || "-"}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Phone:</p>
                <p className="text-slate-600 text-[15px] font-normal">{order.billing_phone || order.phone || "-"}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Full Address:</p>
                <p className="text-slate-600 text-[15px] font-normal">{order.billing_address || order.address || "-"}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Nearest Landmark:</p>
                <p className="text-slate-600 text-[15px] font-normal">{order.billing_apartment || order.apartment || "-"}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Company Name:</p>
                <p className="text-slate-600 text-[15px] font-normal">{order.billing_company_name || "-"}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">PAN / VAT:</p>
                <p className="text-slate-600 text-[15px] font-normal">{order.billing_pan_vat || "-"}</p>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-800 mb-3 pb-3 border-b border-slate-200">Shipping Address</h2>
            <div className="space-y-3">
              <div>
                <p className="text-base font-bold text-slate-600">Full Name:</p>
                <p className="font-medium text-[15px] font-normal">{order.full_name || `${order.first_name} ${order.last_name}`.trim() || "-"}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Phone:</p>
                <p className="text-slate-600 text-[15px] font-normal">{order.phone || "-"}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Full Address:</p>
                <p className="text-slate-600 text-[15px] font-normal">{order.address || "-"}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Nearest Landmark:</p>
                <p className="text-slate-600 text-[15px] font-normal">{order.apartment || "-"}</p>
              </div>
            </div>
          </div>

          {/* Order Info */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-800 mb-3 pb-3 border-b border-slate-200">Order Information</h2>
          <div className="space-y-3">
              <div>
                <p className="text-base font-bold text-slate-600">Order Number:</p>
                <p className="text-[15px] font-normal text-slate-600">#{order.id}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Order ID:</p>
                <p className="text-[15px] font-normal text-slate-600">{order.order_number || "-"}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Date:</p>
                <p className="text-[15px] font-normal text-slate-600">{new Date(order.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Last Updated:</p>
                <p className="text-[15px] font-normal text-slate-600">{new Date(order.updated_at).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })}</p>
              </div>
              <div>
                <p className="text-base font-bold text-slate-600">Device:</p>
                <p className="text-[15px] font-normal text-slate-600">{order.device_type || "Desktop"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar - Status & Screenshot */}
        <div className="space-y-4">
          {/* Order Status */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-800 mb-3 pb-3 border-b border-slate-200">Update Status</h2>
            {editSuccess && (
              <div className="mb-4 p-3 bg-green-50 text-green-600 text-sm rounded-lg">{editSuccess}</div>
            )}
            {editError && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{editError}</div>
            )}
            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-sm text-slate-600 mb-1">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full min-h-11 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              {editStatus === "cancelled" && (
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Cancellation Reason</label>
                  <textarea
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    rows={3}
                    placeholder="Reason for cancellation..."
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={editLoading}
                className="w-full min-h-11 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 text-sm font-medium"
              >
                {editLoading ? "Updating..." : "Update Status"}
              </button>
            </form>
          </div>

          {/* Payment Info */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-800 mb-3 pb-3 border-b border-slate-200">Payment Information</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method</span>
                <span className="font-medium">{paymentLabel(order.payment_method)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Shipping Method</span>
                <span className="font-medium capitalize">{order.shipping_method || "-"}</span>
              </div>
            </div>
          </div>

          {/* Payment Screenshot */}
          {order.payment_screenshot && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="font-semibold text-slate-800 mb-3 pb-3 border-b border-slate-200">Historical Payment Screenshot</h2>
              <a href={encodeURI(order.payment_screenshot)} target="_blank" rel="noopener noreferrer">
                <img src={encodeURI(order.payment_screenshot)} alt="Payment proof" className="w-full h-auto object-contain rounded-lg border border-slate-200" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}