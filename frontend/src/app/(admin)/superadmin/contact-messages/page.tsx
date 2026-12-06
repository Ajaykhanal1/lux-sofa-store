"use client";
import { adminApi } from "@/lib/admin-api";

import { useState, useEffect } from "react";
import {
  Mail,
  Trash2,
  Eye,
  X,
  MessageSquare,
  Package,
  ShoppingBag,
  Wrench,
  Truck,
  HelpCircle,
} from "lucide-react";

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  created_at: string;
}

interface Counts {
  total: number;
  order: number;
  product: number;
  warranty: number;
  delivery: number;
  other: number;
}

const SUBJECT_LABELS: Record<string, string> = {
  order: "Order inquiry",
  product: "Product question",
  warranty: "Warranty / service",
  delivery: "Delivery",
  other: "Other",
};

export default function ContactMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [counts, setCounts] = useState<Counts>({
    total: 0,
    order: 0,
    product: 0,
    warranty: 0,
    delivery: 0,
    other: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("");
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const data = await adminApi.get<{ messages?: ContactMessage[]; counts?: Counts }>(
        "/admin/contact-messages",
        filter ? { subject: filter } : undefined
      );
      setMessages(data.messages || []);
      setCounts(data.counts || counts);
    } catch (error) {
      console.error("Error fetching contact messages:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this message?")) return;
    setDeleting(id);
    try {
      await adminApi.delete(`/admin/contact-messages/${id}`);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selected?.id === id) {
        setShowModal(false);
        setSelected(null);
      }
      await fetchMessages();
    } catch (error) {
      console.error("Error deleting message:", error);
      alert("Failed to delete message");
    } finally {
      setDeleting(null);
    }
  };

  const filterCards = [
    { key: "", label: "Total", count: counts.total, icon: MessageSquare, bg: "from-indigo-600 to-purple-700" },
    { key: "order", label: "Order", count: counts.order, icon: ShoppingBag, bg: "from-emerald-500 to-teal-600" },
    { key: "product", label: "Product", count: counts.product, icon: Package, bg: "from-blue-500 to-cyan-600" },
    { key: "warranty", label: "Warranty", count: counts.warranty, icon: Wrench, bg: "from-amber-500 to-orange-600" },
    { key: "delivery", label: "Delivery", count: counts.delivery, icon: Truck, bg: "from-rose-500 to-pink-600" },
    { key: "other", label: "Other", count: counts.other, icon: HelpCircle, bg: "from-slate-500 to-slate-700" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Contact Form</h1>
        <p className="text-sm text-slate-500 mt-1">Submissions from the contact form on the website</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
        {filterCards.map(({ key, label, count, icon: Icon, bg }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`bg-gradient-to-br ${bg} rounded-2xl p-5 text-white text-left relative overflow-hidden transition-all hover:shadow-lg hover:scale-[1.02] ${
              filter === key ? "ring-4 ring-black/20" : ""
            }`}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mt-12" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-5 h-5 text-white/80" />
                <span className="text-white/80 text-sm font-medium">{label}</span>
              </div>
              <p className="text-4xl font-bold">{count}</p>
            </div>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : messages.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 text-center">
          <Mail className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No messages found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Message</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {messages.map((message) => (
                  <tr key={message.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-slate-800">{message.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-slate-600">{message.email}</p>
                      <p className="text-xs text-slate-400">{message.phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                        {SUBJECT_LABELS[message.subject] || message.subject}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-slate-600 truncate max-w-[240px]">{message.message}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {new Date(message.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setSelected(message);
                            setShowModal(true);
                          }}
                          className="h-11 w-11 p-0 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(message.id)}
                          disabled={deleting === message.id}
                          className="h-11 w-11 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-2xl mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-slate-800">Message Details</h3>
              <button
                onClick={() => setShowModal(false)}
                className="h-11 w-11 p-0 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 border border-slate-200 rounded-xl">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Name</p>
                  <p className="font-medium text-slate-800">{selected.name}</p>
                </div>
                <div className="p-4 border border-slate-200 rounded-xl">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Subject</p>
                  <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                    {SUBJECT_LABELS[selected.subject] || selected.subject}
                  </span>
                </div>
                <div className="p-4 border border-slate-200 rounded-xl">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email</p>
                  <a href={`mailto:${selected.email}`} className="font-medium text-slate-800 hover:underline">
                    {selected.email}
                  </a>
                </div>
                <div className="p-4 border border-slate-200 rounded-xl">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Phone</p>
                  <a href={`tel:${selected.phone}`} className="font-medium text-slate-800 hover:underline">
                    {selected.phone}
                  </a>
                </div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Message</p>
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
              </div>
              <p className="text-xs text-slate-400">Received: {new Date(selected.created_at).toLocaleString()}</p>
              <button
                onClick={() => handleDelete(selected.id)}
                className="flex items-center gap-2 min-h-11 px-5 py-2.5 border-2 border-red-200 text-red-600 font-semibold rounded-lg hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
