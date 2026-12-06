"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CreditCard,
  Heart,
  LayoutGrid,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  UserRound,
  X,
} from "lucide-react";

import { Container } from "@/components/ui/container";
import { useAlert } from "@/components/ui/alert-modal";
import { PasswordVisibilityButton } from "@/components/ui/password-visibility-button";
import { useAuth, type User } from "@/context/auth-context";
import { useWishlist } from "@/context/wishlist-context";
import { api } from "@/lib/api";
import { toHttpsMediaUrl } from "@/lib/env";
import type { Product } from "@/lib/products";
import { formatNpr } from "@/lib/utils";
import styles from "./my-account.module.css";

type Section = "overview" | "profile" | "orders" | "addresses" | "wishlist" | "security";
type AddressKind = "shipping" | "billing";

interface AccountUser extends User {
  phone?: string | null;
  created_at?: string;
  email_verified_at?: string | null;
}

interface OrderItem {
  id: number;
  product_id?: number | null;
  quantity: number;
  price: string | number;
  name?: string;
  image?: string | null;
  product?: { id: number; name: string; image?: string | null; slug?: string } | null;
}

interface Order {
  id: number;
  order_number?: string;
  total: string | number;
  subtotal?: string | number | null;
  shipping_cost?: string | number | null;
  tax?: string | number | null;
  status: string;
  created_at: string;
  updated_at?: string;
  items: OrderItem[];
  cancellation_reason?: string;
  payment_screenshot?: string | null;
  payment_method?: string;
  shipping_method?: string;
  full_name?: string;
  address?: string;
  apartment?: string;
  city?: string;
  postal_code?: string;
  phone?: string;
  email?: string;
  billing_full_name?: string;
  billing_company_name?: string;
  billing_pan_vat?: string;
  billing_address?: string;
}

interface Address {
  id: string;
  fullName: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  email: string;
  companyName: string;
  panVat: string;
}

interface SavedAddress extends Address {
  source?: string;
}

const emptyAddress: Address = {
  id: "",
  fullName: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  zip: "",
  phone: "",
  email: "",
  companyName: "",
  panVat: "",
};

const legacySections: Record<string, Section> = {
  dashboard: "overview",
  shipping: "addresses",
  billing: "addresses",
  "account-info": "profile",
  "change-password": "security",
};

const sections: Section[] = ["overview", "profile", "orders", "addresses", "wishlist", "security"];

const sectionLabels: Record<Section, string> = {
  overview: "Overview",
  profile: "My profile",
  orders: "My orders",
  addresses: "My addresses",
  wishlist: "Wishlist",
  security: "Security",
};

function labelFromValue(value?: string | null): string {
  if (!value) return "Not provided";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusText(status?: string): string {
  return labelFromValue(status);
}

function statusClass(status?: string): string {
  switch (status) {
    case "cancelled":
      return styles.statusCancelled;
    case "processing":
    case "shipped":
    case "delivered":
      return styles.statusProcessing;
    default:
      return "";
  }
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function shippingLabel(order: Order): string {
  const method = order.shipping_method;
  if (method === "inside_kathmandu") return "Inside Kathmandu Valley";
  if (method === "outside_valley") return "Outside the valley";
  return labelFromValue(method);
}

function paymentLabel(order: Order): string {
  const method = order.payment_method?.toLowerCase();
  if (method === "bank_transfer" || method === "bank_qr") return "Bank Transfer";
  if (method === "cod" || method === "cash_on_delivery") return "Cash on Delivery";
  return labelFromValue(order.payment_method);
}

function proofLabel(order: Order): string {
  return order.payment_screenshot ? "Uploaded" : "Not required";
}

function trackingSteps(order: Order) {
  if (order.status === "cancelled") {
    return [
      { label: "Order placed", note: formatDate(order.created_at), state: "done" as const },
      {
        label: "Cancelled",
        note: order.cancellation_reason || "This order was cancelled.",
        state: "current" as const,
      },
    ];
  }

  const current = { pending: 1, processing: 2, shipped: 3, delivered: 4 }[order.status] ?? 1;
  const steps = [
    { label: "Order placed", note: formatDate(order.created_at) },
    { label: "Processing", note: "Your pieces are being prepared." },
    { label: "On the way", note: shippingLabel(order) },
    {
      label: "Delivered",
      note: order.status === "delivered" ? formatDate(order.updated_at) : "After dispatch",
    },
  ];

  return steps.map((step, index) => ({
    ...step,
    state: (index + 1 < current ? "done" : index + 1 === current ? "current" : "todo") as
      | "done"
      | "current"
      | "todo",
  }));
}

// shortcut: saved addresses stay in the per-user keys checkout already reads; upgrade to a user_addresses table only if cross-device sync is needed.
function readAddresses(kind: AddressKind, userId: number): Address[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(`${kind}_addresses_${userId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Address[]) : [];
  } catch {
    return [];
  }
}

function writeAddresses(kind: AddressKind, userId: number, addresses: Address[]) {
  localStorage.setItem(`${kind}_addresses_${userId}`, JSON.stringify(addresses));
}

function SectionHeading({
  title,
  note,
  action,
}: {
  title: string;
  note?: string;
  action?: ReactNode;
}) {
  return (
    <div className={styles.panelHead}>
      <div>
        <h2 className={styles.panelTitle}>{title}</h2>
        {note ? <p className={styles.panelNote}>{note}</p> : null}
      </div>
      {action}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>{icon}</span>
      <p className={styles.emptyTitle}>{title}</p>
      <p className={styles.emptyText}>{text}</p>
      {action}
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className={styles.empty} role="alert">
      <CircleAlert className={styles.emptyIcon} size={28} strokeWidth={1.4} />
      <p className={styles.emptyTitle}>We couldn&apos;t load this section</p>
      <p className={styles.emptyText}>{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className={styles.secondaryButton}>
          <RefreshCw size={14} strokeWidth={1.6} />
          Try again
        </button>
      ) : null}
    </div>
  );
}

function ProductThumb({ product }: { product: OrderItem["product"] }) {
  const image = product?.image;
  return (
    <div className={styles.itemImage}>
      {image ? (
        <Image
          src={toHttpsMediaUrl(image)}
          alt={product?.name || "Product"}
          fill
          sizes="72px"
          loading="lazy"
          className="object-cover"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-muted-ink">
          <Package size={22} strokeWidth={1.3} />
        </span>
      )}
    </div>
  );
}

export function AccountPage() {
  const router = useRouter();
  const { user: authUser, logout, isLoggedIn, loading: authLoading } = useAuth();
  const { showAlert } = useAlert();
  const { wishlist, loading: wishlistLoading, removeFromWishlist, refreshWishlist } = useWishlist();

  const [activeSection, setActiveSection] = useState<Section>("overview");
  const [profile, setProfile] = useState<AccountUser | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [orderFilter, setOrderFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [wishlistError, setWishlistError] = useState("");

  const [addressTab, setAddressTab] = useState<AddressKind>("shipping");
  const [shippingAddresses, setShippingAddresses] = useState<Address[]>([]);
  const [billingAddresses, setBillingAddresses] = useState<Address[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<Address>(emptyAddress);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [cancellingOrderId, setCancellingOrderId] = useState<number | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelReasonOther, setCancelReasonOther] = useState("");

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewProduct, setReviewProduct] = useState<{ id: number; name: string } | null>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const refreshWishlistRef = useRef(refreshWishlist);
  refreshWishlistRef.current = refreshWishlist;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("my_account_section");
    if (!saved) return;
    const section = legacySections[saved] ?? (sections.includes(saved as Section) ? (saved as Section) : null);
    if (section) {
      setActiveSection(section);
    }
  }, []);

  useEffect(() => {
    if (!authUser?.id) return;
    setShippingAddresses(readAddresses("shipping", authUser.id));
    setBillingAddresses(readAddresses("billing", authUser.id));
  }, [authUser?.id]);

  const fetchProfile = useCallback(async () => {
    if (!isLoggedIn || !authUser) return;
    setProfileLoading(true);
    setProfileError("");
    try {
      const data = await api.get<AccountUser>("/user");
      setProfile(data);
    } catch (error) {
      setProfile((current) => current ?? authUser);
      setProfileError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setProfileLoading(false);
    }
  }, [authUser, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn || authLoading) return;
    void fetchProfile();
  }, [authLoading, fetchProfile, isLoggedIn]);

  const fetchOrders = useCallback(async () => {
    if (!isLoggedIn) return;
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const data = await api.get<Order[]>("/orders");
      setOrders(Array.isArray(data) ? data : []);
      const savedOrderId = localStorage.getItem("my_account_order_id");
      if (savedOrderId) {
        const savedOrder = (Array.isArray(data) ? data : []).find((order) => order.id === Number(savedOrderId));
        if (savedOrder) setSelectedOrder(savedOrder);
      }
    } catch (error) {
      setOrdersError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setOrdersLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn || authLoading) return;
    if (activeSection === "overview" || activeSection === "orders") {
      void fetchOrders();
    }
    if (activeSection === "wishlist") {
      setWishlistError("");
      void refreshWishlistRef.current().catch((error: unknown) => {
        setWishlistError(error instanceof Error ? error.message : "Please try again.");
      });
    }
  }, [activeSection, authLoading, fetchOrders, isLoggedIn]);

  const displayName = profile?.name || authUser?.name || "Customer";
  const orderCount = orders.length;
  const inProgressCount = orders.filter((order) => order.status === "pending" || order.status === "processing").length;
  const deliveredCount = orders.filter((order) => order.status === "delivered").length;
  const totalSpent = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + (Number(order.total) || 0), 0);

  const orderAddresses = useMemo<SavedAddress[]>(() => {
    const seen = new Set<string>();
    return orders.flatMap((order) => {
      if (!order.address && !order.city && !order.full_name) return [];
      const key = [order.full_name, order.address, order.apartment, order.city, order.postal_code, order.phone]
        .filter(Boolean)
        .join("|");
      if (!key || seen.has(key)) return [];
      seen.add(key);
      return [
        {
          id: `order-${order.id}`,
          fullName: order.full_name || "",
          address1: order.address || "",
          address2: order.apartment || "",
          city: order.city || "",
          state: "",
          zip: order.postal_code || "",
          phone: order.phone || "",
          email: order.email || "",
          companyName: "",
          panVat: "",
          source: order.order_number || `Order #${order.id}`,
        },
      ];
    });
  }, [orders]);

  const currentAddresses = addressTab === "shipping" ? shippingAddresses : billingAddresses;
  const counts: Partial<Record<Section, number>> = {
    orders: orderCount,
    addresses: shippingAddresses.length + billingAddresses.length,
    wishlist: wishlist.length,
  };

  const navigation = sections.map((section) => ({
    id: section,
    label: sectionLabels[section],
    icon:
      section === "overview" ? (
        <LayoutGrid className={styles.navIcon} />
      ) : section === "profile" ? (
        <UserRound className={styles.navIcon} />
      ) : section === "orders" ? (
        <Package className={styles.navIcon} />
      ) : section === "addresses" ? (
        <MapPin className={styles.navIcon} />
      ) : section === "wishlist" ? (
        <Heart className={styles.navIcon} />
      ) : (
        <ShieldCheck className={styles.navIcon} />
      ),
  }));

  const goToSection = (section: Section) => {
    setActiveSection(section);
    setSelectedOrder(null);
    setShowAddressForm(false);
    setEditingAddressId(null);
    setOrderFilter("all");
    localStorage.setItem("my_account_section", section);
    localStorage.removeItem("my_account_order_id");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const openOrder = (order: Order) => {
    setActiveSection("orders");
    setSelectedOrder(order);
    localStorage.setItem("my_account_section", "orders");
    localStorage.setItem("my_account_order_id", String(order.id));
  };

  const closeOrder = () => {
    setSelectedOrder(null);
    localStorage.removeItem("my_account_order_id");
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem("registration_name");
    localStorage.removeItem("my_account_section");
    localStorage.removeItem("my_account_order_id");
    router.push("/");
  };

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;
    setProfileError("");
    try {
      const updated = await api.put<AccountUser>("/user/profile", {
        name: profile.name.trim(),
        phone: profile.phone?.trim() || null,
      });
      setProfile(updated);
      const stored = localStorage.getItem("auth_user");
      if (stored) {
        const previous = JSON.parse(stored) as Record<string, unknown>;
        localStorage.setItem(
          "auth_user",
          JSON.stringify({ ...previous, name: updated.name, email: updated.email, phone: updated.phone }),
        );
      }
      window.dispatchEvent(new Event("storage"));
      showAlert("Profile saved", "success");
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "Could not save your profile.");
    }
  };

  const submitCancelOrder = async () => {
    if (!cancelReason || cancellingOrderId === null) return;
    const reason = cancelReason === "Other" ? cancelReasonOther.trim() : cancelReason;
    if (!reason) return;

    try {
      await api.put(`/orders/${cancellingOrderId}`, { cancellation_reason: reason });
      setOrders((current) =>
        current.map((order) =>
          order.id === cancellingOrderId ? { ...order, status: "cancelled", cancellation_reason: reason } : order,
        ),
      );
      setSelectedOrder((current) =>
        current && current.id === cancellingOrderId
          ? { ...current, status: "cancelled", cancellation_reason: reason }
          : current,
      );
      showAlert("Order cancelled", "success");
      setShowCancelModal(false);
      setCancellingOrderId(null);
      setCancelReason("");
      setCancelReasonOther("");
      void fetchOrders();
    } catch (error) {
      showAlert(error instanceof Error ? error.message : "Could not cancel this order.", "error");
    }
  };

  const submitReview = async () => {
    if (!reviewProduct || reviewRating === 0) return;
    setReviewLoading(true);
    try {
      await api.post(`/products/${reviewProduct.id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewSubmitted(true);
      window.setTimeout(() => {
        setReviewModalOpen(false);
        setReviewProduct(null);
        setReviewSubmitted(false);
        setReviewRating(0);
        setReviewComment("");
      }, 1800);
    } catch (error) {
      showAlert(error instanceof Error ? error.message : "Could not submit your review.", "error");
    } finally {
      setReviewLoading(false);
    }
  };

  const openAddressForm = (kind: AddressKind, address?: Address) => {
    if (!authUser) return;
    setAddressTab(kind);
    setEditingAddressId(address?.id ?? null);
    setAddressForm(
      address ?? {
        ...emptyAddress,
        fullName: profile?.name || authUser.name || "",
        email: profile?.email || authUser.email || "",
      },
    );
    setShowAddressForm(true);
  };

  const saveAddress = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!authUser?.id) return;
    const next: Address = {
      ...addressForm,
      id: editingAddressId ?? String(Date.now()),
      fullName: addressForm.fullName.trim(),
      address1: addressForm.address1.trim(),
      address2: addressForm.address2.trim(),
      phone: addressForm.phone.trim(),
    };
    const existing = addressTab === "shipping" ? shippingAddresses : billingAddresses;
    const updated = editingAddressId
      ? existing.map((item) => (item.id === editingAddressId ? next : item))
      : [next, ...existing];
    writeAddresses(addressTab, authUser.id, updated);
    if (addressTab === "shipping") setShippingAddresses(updated);
    else setBillingAddresses(updated);
    setShowAddressForm(false);
    setEditingAddressId(null);
    showAlert("Address saved", "success");
  };

  const removeAddress = (kind: AddressKind, id: string) => {
    if (!authUser?.id) return;
    const existing = kind === "shipping" ? shippingAddresses : billingAddresses;
    const updated = existing.filter((item) => item.id !== id);
    writeAddresses(kind, authUser.id, updated);
    if (kind === "shipping") setShippingAddresses(updated);
    else setBillingAddresses(updated);
    showAlert("Address removed", "success");
  };

  const confirmRemoveAddress = (kind: AddressKind, address: Address) => {
    showAlert(`Remove the address for ${address.fullName || "this recipient"}?`, "confirm", () =>
      removeAddress(kind, address.id),
    );
  };

  const changePassword = async () => {
    setPasswordError("");
    setPasswordMessage("");
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    if (passwordData.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    setPasswordLoading(true);
    try {
      await api.put("/user/update-password", {
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
        new_password_confirmation: passwordData.confirmPassword,
      });
      setPasswordMessage("Password updated. Other signed-in devices have been signed out.");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      showAlert("Password updated", "success");
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : "Could not update your password.");
    } finally {
      setPasswordLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className={styles.page}>
        <Container>
          <div className={styles.loading}>
            <LoaderCircle className="animate-spin" size={26} strokeWidth={1.5} />
            <p className={styles.emptyText}>Checking your account…</p>
          </div>
        </Container>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className={styles.page}>
        <Container>
          <div className={styles.loading}>
            <UserRound className={styles.emptyIcon} size={32} strokeWidth={1.3} />
            <p className={styles.emptyTitle}>Sign in to see your account</p>
            <p className={styles.emptyText}>Your orders, addresses and wishlist are tied to your Lux Sofa account.</p>
            <div className={styles.buttonRow}>
              <Link href="/login" className={styles.button}>
                Sign in
              </Link>
              <Link href="/register" className={styles.secondaryButton}>
                Create account
              </Link>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  const renderOverview = () => (
    <div>
      <SectionHeading title="Account overview" note="Your recent activity and the details we hold for you." />
      <div className={styles.stats}>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Orders</p>
          <p className={styles.statValue}>{orderCount}</p>
          <p className={styles.statHint}>All time</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>In progress</p>
          <p className={styles.statValue}>{inProgressCount}</p>
          <p className={styles.statHint}>Pending or processing</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Delivered</p>
          <p className={styles.statValue}>{deliveredCount}</p>
          <p className={styles.statHint}>Received orders</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Total spent</p>
          <p className={styles.statValue}>{formatNpr(totalSpent)}</p>
          <p className={styles.statHint}>Excludes cancelled orders</p>
        </div>
      </div>

      <div className={styles.twoColumn}>
        <div className={styles.detailCard}>
          <h3 className={styles.sectionTitle}>Account details</h3>
          <dl className={styles.metaList}>
            <div className={styles.metaRow}>
              <dt>Name</dt>
              <dd>{displayName}</dd>
            </div>
            <div className={styles.metaRow}>
              <dt>Email</dt>
              <dd>{profile?.email || authUser?.email || "—"}</dd>
            </div>
            <div className={styles.metaRow}>
              <dt>Phone</dt>
              <dd>{profile?.phone || "Not provided"}</dd>
            </div>
            <div className={styles.metaRow}>
              <dt>Email status</dt>
              <dd>{profile?.email_verified_at ? "Verified" : "Not verified"}</dd>
            </div>
            <div className={styles.metaRow}>
              <dt>Member since</dt>
              <dd>{formatDate(profile?.created_at)}</dd>
            </div>
          </dl>
          <div className={styles.buttonRow}>
            <button type="button" onClick={() => goToSection("profile")} className={styles.secondaryButton}>
              Edit profile
            </button>
          </div>
        </div>

        <div className={styles.detailCard}>
          <h3 className={styles.sectionTitle}>Quick actions</h3>
          <div className={styles.quickList}>
            <button type="button" className={styles.quickLink} onClick={() => goToSection("orders")}>
              View my orders
              <ArrowRight size={15} strokeWidth={1.5} />
            </button>
            <button type="button" className={styles.quickLink} onClick={() => goToSection("addresses")}>
              Manage addresses
              <ArrowRight size={15} strokeWidth={1.5} />
            </button>
            <button type="button" className={styles.quickLink} onClick={() => goToSection("wishlist")}>
              Saved pieces
              <ArrowRight size={15} strokeWidth={1.5} />
            </button>
            <button type="button" className={styles.quickLink} onClick={() => goToSection("security")}>
              Change password
              <ArrowRight size={15} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div>
      <SectionHeading title="My profile" note="Your name and contact details are used for orders and delivery updates." />
      {profileError ? <p className={styles.errorMessage} role="alert">{profileError}</p> : null}
      {!profile || profileLoading ? (
        <div className={styles.loading}>
          <LoaderCircle className="animate-spin" size={24} strokeWidth={1.5} />
          <p className={styles.emptyText}>Loading your details…</p>
        </div>
      ) : (
        <form className={styles.formGrid} onSubmit={handleProfileSubmit}>
          <label className={`${styles.field} ${styles.fieldWide}`}>
            <span className={styles.label}>Full name</span>
            <input
              className={styles.input}
              type="text"
              value={profile.name}
              onChange={(event) => setProfile({ ...profile, name: event.target.value })}
              maxLength={255}
              required
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Email address</span>
            <input className={`${styles.input} ${styles.inputReadOnly}`} type="email" value={profile.email} readOnly />
            <span className={styles.hint}>Your sign-in email cannot be changed here.</span>
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Phone number</span>
            <input
              className={styles.input}
              type="tel"
              value={profile.phone ?? ""}
              onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
              pattern="[0-9+\s-]{7,20}"
              placeholder="Add a phone number"
            />
          </label>
          <div className={styles.fieldWide}>
            <p className={styles.hint}>
              {profile.email_verified_at ? "Email verified." : "Email not verified yet."} Member since{" "}
              {formatDate(profile.created_at)}.
            </p>
          </div>
          <div className={`${styles.buttonRow} ${styles.fieldWide}`}>
            <button type="submit" className={styles.button} disabled={profileLoading}>
              Save changes
            </button>
            <button type="button" className={styles.secondaryButton} onClick={() => void fetchProfile()}>
              Reload from account
            </button>
          </div>
        </form>
      )}
    </div>
  );

  const renderOrderList = () => {
    const filters = [
      { id: "all", label: "All", count: orders.length },
      { id: "pending", label: "Pending", count: orders.filter((order) => order.status === "pending").length },
      {
        id: "processing",
        label: "Processing",
        count: orders.filter((order) => order.status === "processing").length,
      },
      { id: "shipped", label: "Shipped", count: orders.filter((order) => order.status === "shipped").length },
      { id: "delivered", label: "Delivered", count: deliveredCount },
      { id: "cancelled", label: "Cancelled", count: orders.filter((order) => order.status === "cancelled").length },
    ];
    const filtered = orderFilter === "all" ? orders : orders.filter((order) => order.status === orderFilter);

    return (
      <div>
        <SectionHeading title="My orders" note="Payment and delivery status for each order." />
        <div className={styles.tabs}>
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setOrderFilter(filter.id)}
              className={`${styles.tab} ${orderFilter === filter.id ? styles.tabActive : ""}`}
            >
              {filter.label}
              <span className={styles.tabCount}>{filter.count}</span>
            </button>
          ))}
        </div>
        {ordersError ? (
          <ErrorState message={ordersError} onRetry={() => void fetchOrders()} />
        ) : ordersLoading ? (
          <div className={styles.loading}>
            <LoaderCircle className="animate-spin" size={24} strokeWidth={1.5} />
            <p className={styles.emptyText}>Loading your orders…</p>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Package size={30} strokeWidth={1.3} />}
            title={orderFilter === "all" ? "No orders yet" : `No ${orderFilter} orders`}
            text={
              orderFilter === "all"
                ? "When you place an order, its payment and delivery progress will appear here."
                : "Choose another status to see the rest of your orders."
            }
            action={
              orderFilter === "all" ? (
                <Link href="/shop" className={styles.button}>
                  Browse furniture
                </Link>
              ) : (
                <button type="button" onClick={() => setOrderFilter("all")} className={styles.secondaryButton}>
                  View all orders
                </button>
              )
            }
          />
        ) : (
          <div className={styles.ordersList}>
            {filtered.map((order) => (
              <button key={order.id} type="button" className={styles.orderRow} onClick={() => openOrder(order)}>
                <div className={styles.orderTop}>
                  <div>
                    <p className={styles.orderNumber}>{order.order_number || `Order #${order.id}`}</p>
                    <p className={styles.orderDate}>Placed {formatDate(order.created_at)}</p>
                    <span className={`${styles.status} ${statusClass(order.status)}`}>
                      <span className={styles.statusDot} />
                      {statusText(order.status)}
                    </span>
                  </div>
                  <div>
                    <span className={styles.orderTotalLabel}>Total</span>
                    <p className={styles.orderTotal}>{formatNpr(order.total)}</p>
                  </div>
                </div>
                <div className={styles.thumbs}>
                  {order.items.slice(0, 4).map((item) => (
                    <div key={item.id} className={styles.thumb}>
                      {item.product?.image || item.image ? (
                        <Image
                          src={toHttpsMediaUrl(item.product?.image || item.image!)}
                          alt={item.product?.name || item.name || "Product"}
                          fill
                          sizes="44px"
                          loading="lazy"
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-muted-ink">
                          <Package size={16} strokeWidth={1.3} />
                        </span>
                      )}
                    </div>
                  ))}
                  {order.items.length > 4 ? (
                    <div className={`${styles.thumb} ${styles.thumbMore}`}>+{order.items.length - 4}</div>
                  ) : null}
                  <span className={styles.itemCount}>
                    {order.items.length} {order.items.length === 1 ? "item" : "items"}
                  </span>
                </div>
                <div className={styles.orderBottom}>
                  <span>View details and tracking</span>
                  <ChevronRight size={15} strokeWidth={1.5} />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderOrderDetail = (order: Order) => (
    <div>
      <button type="button" className={styles.backLink} onClick={closeOrder}>
        <ChevronLeft size={15} strokeWidth={1.6} />
        Back to orders
      </button>
      <div className={styles.detailHead}>
        <div>
          <h2 className={styles.detailTitle}>{order.order_number || `Order #${order.id}`}</h2>
          <p className={styles.detailMeta}>Placed {formatDate(order.created_at)}</p>
          <span className={`${styles.status} ${statusClass(order.status)}`}>
            <span className={styles.statusDot} />
            {statusText(order.status)}
          </span>
        </div>
        {(order.status === "pending" || order.status === "processing") && (
          <button
            type="button"
            className={styles.dangerButton}
            onClick={() => {
              setCancellingOrderId(order.id);
              setCancelReason("");
              setCancelReasonOther("");
              setShowCancelModal(true);
            }}
          >
            Cancel order
          </button>
        )}
      </div>

      <div className={styles.detailGrid}>
        <div>
          <div className={styles.block}>
            <h3 className={styles.sectionTitle}>Items</h3>
            {order.items.map((item) => (
              <div key={item.id} className={styles.itemRow}>
                <ProductThumb product={item.product} />
                <div className="min-w-0 flex-1">
                  {item.product?.id ? (
                    <Link href={`/products/${item.product.slug || item.product.id}`} className={styles.itemName}>
                      {item.product.name || item.name || "Product"}
                    </Link>
                  ) : (
                    <p className={styles.itemName}>{item.product?.name || item.name || "Product"}</p>
                  )}
                  <p className={styles.itemDetail}>Quantity {item.quantity}</p>
                  <p className={styles.itemPrice}>{formatNpr(Number(item.price || 0) * item.quantity)}</p>
                  {order.status === "delivered" && item.product?.id ? (
                    <button
                      type="button"
                      className={styles.textButton}
                      onClick={() => {
                        setReviewProduct({ id: item.product!.id, name: item.product!.name });
                        setReviewRating(0);
                        setReviewComment("");
                        setReviewSubmitted(false);
                        setReviewModalOpen(true);
                      }}
                    >
                      Write a review
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          {order.payment_screenshot && (
            <div className={styles.block}>
              <h3 className={styles.sectionTitle}>Historical payment proof</h3>
              <div className={styles.proofPreview}>
                <Image
                  src={encodeURI(toHttpsMediaUrl(order.payment_screenshot))}
                  alt="Historical payment screenshot"
                  width={400}
                  height={520}
                  sizes="(max-width: 640px) 90vw, 260px"
                  loading="lazy"
                />
              </div>
            </div>
          )}
        </div>

        <div>
          <div className={styles.block}>
            <h3 className={styles.sectionTitle}>Tracking</h3>
            <ol className={styles.timeline}>
              {trackingSteps(order).map((step) => (
                <li key={step.label} className={styles.timelineStep}>
                  <span
                    className={`${styles.timelineDot} ${
                      step.state === "done"
                        ? styles.timelineDone
                        : step.state === "current"
                          ? styles.timelineCurrent
                          : ""
                    }`}
                  />
                  <div>
                    <p className={styles.timelineLabel}>{step.label}</p>
                    <p className={styles.timelineNote}>{step.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.block}>
            <h3 className={styles.sectionTitle}>Order details</h3>
            <dl className={styles.metaList}>
              <div className={styles.metaRow}>
                <dt>Payment</dt>
                <dd>{paymentLabel(order)}</dd>
              </div>
              <div className={styles.metaRow}>
                <dt>Payment proof</dt>
                <dd>{proofLabel(order)}</dd>
              </div>
              <div className={styles.metaRow}>
                <dt>Delivery</dt>
                <dd>{shippingLabel(order)}</dd>
              </div>
              <div className={styles.metaRow}>
                <dt>Recipient</dt>
                <dd>{order.full_name || "—"}</dd>
              </div>
              <div className={styles.metaRow}>
                <dt>Delivery address</dt>
                <dd>
                  {[order.address, order.apartment, order.city, order.postal_code].filter(Boolean).join(", ") || "—"}
                </dd>
              </div>
              <div className={styles.metaRow}>
                <dt>Contact</dt>
                <dd>{order.phone || order.email || "—"}</dd>
              </div>
              {order.billing_company_name || order.billing_pan_vat ? (
                <div className={styles.metaRow}>
                  <dt>Billing</dt>
                  <dd>
                    {[order.billing_company_name, order.billing_pan_vat].filter(Boolean).join(" · ")}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div className={styles.totals}>
            <div className={styles.totalRow}>
              <span>Subtotal</span>
              <strong>{formatNpr(order.subtotal ?? order.total)}</strong>
            </div>
            <div className={styles.totalRow}>
              <span>Shipping</span>
              <strong>{Number(order.shipping_cost || 0) === 0 ? "Free" : formatNpr(order.shipping_cost)}</strong>
            </div>
            {Number(order.tax || 0) > 0 ? (
              <div className={styles.totalRow}>
                <span>Tax</span>
                <strong>{formatNpr(order.tax)}</strong>
              </div>
            ) : null}
            <div className={`${styles.totalRow} ${styles.totalFinal}`}>
              <span>Total</span>
              <strong>{formatNpr(order.total)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAddresses = () => (
    <div>
      <SectionHeading
        title="My addresses"
        note="Addresses saved for checkout, plus delivery details from your orders."
        action={
          showAddressForm ? undefined : (
            <button type="button" className={styles.button} onClick={() => openAddressForm(addressTab)}>
              <Plus size={14} strokeWidth={1.6} />
              Add address
            </button>
          )
        }
      />

      <div className={styles.tabs}>
        {(["shipping", "billing"] as AddressKind[]).map((kind) => (
          <button
            key={kind}
            type="button"
            className={`${styles.tab} ${addressTab === kind ? styles.tabActive : ""}`}
            onClick={() => {
              setAddressTab(kind);
              setShowAddressForm(false);
              setEditingAddressId(null);
            }}
          >
            {kind === "shipping" ? "Delivery" : "Billing"}
            <span className={styles.tabCount}>
              {kind === "shipping" ? shippingAddresses.length : billingAddresses.length}
            </span>
          </button>
        ))}
      </div>

      {showAddressForm ? (
        <form className={styles.formGrid} onSubmit={saveAddress}>
          <label className={styles.field}>
            <span className={styles.label}>Full name</span>
            <input
              className={styles.input}
              value={addressForm.fullName}
              onChange={(event) => setAddressForm({ ...addressForm, fullName: event.target.value })}
              required
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Phone</span>
            <input
              className={styles.input}
              type="tel"
              value={addressForm.phone}
              onChange={(event) => setAddressForm({ ...addressForm, phone: event.target.value })}
              pattern="[0-9+\s-]{7,20}"
              required
            />
          </label>
          {addressTab === "billing" ? (
            <label className={styles.field}>
              <span className={styles.label}>Email</span>
              <input
                className={styles.input}
                type="email"
                value={addressForm.email}
                onChange={(event) => setAddressForm({ ...addressForm, email: event.target.value })}
              />
            </label>
          ) : null}
          <label className={`${styles.field} ${styles.fieldWide}`}>
            <span className={styles.label}>Street address</span>
            <input
              className={styles.input}
              value={addressForm.address1}
              onChange={(event) => setAddressForm({ ...addressForm, address1: event.target.value })}
              required
            />
          </label>
          <label className={`${styles.field} ${styles.fieldWide}`}>
            <span className={styles.label}>Nearby landmark, apartment or ward (optional)</span>
            <input
              className={styles.input}
              value={addressForm.address2}
              onChange={(event) => setAddressForm({ ...addressForm, address2: event.target.value })}
            />
          </label>
          {addressTab === "billing" ? (
            <>
              <label className={styles.field}>
                <span className={styles.label}>Company (optional)</span>
                <input
                  className={styles.input}
                  value={addressForm.companyName}
                  onChange={(event) => setAddressForm({ ...addressForm, companyName: event.target.value })}
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>PAN / VAT (optional)</span>
                <input
                  className={styles.input}
                  value={addressForm.panVat}
                  onChange={(event) => setAddressForm({ ...addressForm, panVat: event.target.value })}
                />
              </label>
            </>
          ) : null}
          <div className={`${styles.buttonRow} ${styles.fieldWide}`}>
            <button type="submit" className={styles.button}>
              {editingAddressId ? "Save address" : "Add address"}
            </button>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => {
                setShowAddressForm(false);
                setEditingAddressId(null);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <h3 className={styles.sectionTitle}>Saved {addressTab === "shipping" ? "delivery" : "billing"} addresses</h3>
          {currentAddresses.length === 0 ? (
            <EmptyState
              icon={<MapPin size={28} strokeWidth={1.3} />}
              title="No saved addresses yet"
              text="Add an address to use it again at checkout."
              action={
                <button type="button" className={styles.secondaryButton} onClick={() => openAddressForm(addressTab)}>
                  Add your first address
                </button>
              }
            />
          ) : (
            <div className={styles.addressGrid}>
              {currentAddresses.map((address) => (
                <div key={address.id} className={styles.addressCard}>
                  <div className={styles.addressTop}>
                    <p className={styles.addressName}>{address.fullName}</p>
                    <span className={styles.addressTag}>Saved</span>
                  </div>
                  <p className={styles.addressLines}>
                    {[address.address1, address.address2, address.city, address.zip].filter(Boolean).join(", ")}
                    <br />
                    {address.phone ? `Phone: ${address.phone}` : null}
                    {address.email ? <><br />{address.email}</> : null}
                    {address.companyName ? <><br />{address.companyName}</> : null}
                    {address.panVat ? <><br />PAN/VAT: {address.panVat}</> : null}
                  </p>
                  <div className={styles.addressActions}>
                    <button
                      type="button"
                      className={styles.textButton}
                      onClick={() => openAddressForm(addressTab, address)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={styles.textButton}
                      onClick={() => confirmRemoveAddress(addressTab, address)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <h3 className={`${styles.sectionTitle} mt-9`}>From your order history</h3>
          {orderAddresses.length === 0 ? (
            <p className={styles.hint}>Delivery details from past orders will appear here.</p>
          ) : (
            <div className={styles.addressGrid}>
              {orderAddresses.map((address) => (
                <div key={address.id} className={styles.addressCard}>
                  <div className={styles.addressTop}>
                    <p className={styles.addressName}>{address.fullName || "Delivery recipient"}</p>
                    <span className={styles.addressTag}>{address.source}</span>
                  </div>
                  <p className={styles.addressLines}>
                    {[address.address1, address.address2, address.city, address.zip].filter(Boolean).join(", ")}
                    <br />
                    {address.phone ? `Phone: ${address.phone}` : null}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );

  const renderWishlist = () => (
    <div>
      <SectionHeading title="Wishlist" note="The pieces you saved, straight from your account." />
      {wishlistError ? (
        <ErrorState
          message={wishlistError}
          onRetry={() => {
            setWishlistError("");
            void refreshWishlist().catch((error: unknown) => {
              setWishlistError(error instanceof Error ? error.message : "Please try again.");
            });
          }}
        />
      ) : wishlistLoading ? (
        <div className={styles.loading}>
          <LoaderCircle className="animate-spin" size={24} strokeWidth={1.5} />
          <p className={styles.emptyText}>Loading your saved pieces…</p>
        </div>
      ) : wishlist.length === 0 ? (
        <EmptyState
          icon={<Heart size={28} strokeWidth={1.3} />}
          title="Your wishlist is empty"
          text="Save furniture you love while you browse and it will be waiting here."
          action={
            <Link href="/shop" className={styles.button}>
              Explore the collection
            </Link>
          }
        />
      ) : (
        <div className={styles.wishlistGrid}>
          {wishlist.map((product: Product) => (
            <div key={product.id} className={styles.wishCard}>
              <Link href={`/products/${product.slug || product.id}`} className={styles.wishImage}>
                {product.image ? (
                  <Image
                    src={toHttpsMediaUrl(product.image)}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 46vw, 220px"
                    loading="lazy"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-muted-ink">
                    <Package size={24} strokeWidth={1.3} />
                  </span>
                )}
              </Link>
              <div className={styles.wishBody}>
                <Link href={`/products/${product.slug || product.id}`} className={styles.wishName}>
                  {product.name}
                </Link>
                <div className={styles.wishFoot}>
                  <span className={styles.wishPrice}>
                    {formatNpr(product.sale_price && Number(product.sale_price) > 0 ? product.sale_price : product.price)}
                  </span>
                  <button
                    type="button"
                    className={styles.removeLink}
                    onClick={() => {
                      void removeFromWishlist(product.id)
                        .then(() => showAlert("Removed from wishlist", "success"))
                        .catch((error: unknown) =>
                          showAlert(error instanceof Error ? error.message : "Could not remove this item.", "error"),
                        );
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderSecurity = () => (
    <div>
      <SectionHeading title="Account security" note="Keep your sign-in details private and up to date." />
      <div className={styles.securityList}>
        <div className={styles.securityItem}>
          <span className={styles.securityIcon}>
            <LockKeyhole size={17} strokeWidth={1.5} />
          </span>
          <div>
            <p className={styles.securityTitle}>Password</p>
            <p className={styles.securityText}>Changing it signs out other devices that use this account.</p>
          </div>
        </div>
        <div className={styles.securityItem}>
          <span className={styles.securityIcon}>
            <ShieldCheck size={17} strokeWidth={1.5} />
          </span>
          <div>
            <p className={styles.securityTitle}>Email address</p>
            <p className={styles.securityText}>
              {profile?.email || authUser?.email || "—"} ·{" "}
              {profile?.email_verified_at ? "Verified" : "Not verified"}
            </p>
          </div>
        </div>
        <div className={styles.securityItem}>
          <span className={styles.securityIcon}>
            <CreditCard size={17} strokeWidth={1.5} />
          </span>
          <div>
            <p className={styles.securityTitle}>Order records</p>
            <p className={styles.securityText}>Only you can see the orders and addresses attached to this account.</p>
          </div>
        </div>
      </div>

      <h3 className={`${styles.sectionTitle} mt-9`}>Change password</h3>
      {passwordMessage ? (
        <p className={styles.message} role="status">
          {passwordMessage}
        </p>
      ) : null}
      {passwordError ? (
        <p className={styles.errorMessage} role="alert">
          {passwordError}
        </p>
      ) : null}
      <div className={styles.formGrid}>
        <label className={`${styles.field} ${styles.fieldWide}`}>
          <span className={styles.label}>Current password</span>
          <span className="relative block">
            <input
              className={styles.input}
              type={showCurrentPassword ? "text" : "password"}
              value={passwordData.currentPassword}
              onChange={(event) => setPasswordData({ ...passwordData, currentPassword: event.target.value })}
              autoComplete="current-password"
              required
            />
            <PasswordVisibilityButton
              visible={showCurrentPassword}
              onToggle={() => setShowCurrentPassword(!showCurrentPassword)}
            />
          </span>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>New password</span>
          <span className="relative block">
            <input
              className={styles.input}
              type={showNewPassword ? "text" : "password"}
              value={passwordData.newPassword}
              onChange={(event) => setPasswordData({ ...passwordData, newPassword: event.target.value })}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <PasswordVisibilityButton
              visible={showNewPassword}
              onToggle={() => setShowNewPassword(!showNewPassword)}
            />
          </span>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Confirm new password</span>
          <span className="relative block">
            <input
              className={styles.input}
              type={showConfirmPassword ? "text" : "password"}
              value={passwordData.confirmPassword}
              onChange={(event) => setPasswordData({ ...passwordData, confirmPassword: event.target.value })}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <PasswordVisibilityButton
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
            />
          </span>
        </label>
        <div className={`${styles.buttonRow} ${styles.fieldWide}`}>
          <button
            type="button"
            className={styles.button}
            onClick={() => void changePassword()}
            disabled={
              passwordLoading ||
              !passwordData.currentPassword ||
              !passwordData.newPassword ||
              !passwordData.confirmPassword
            }
          >
            {passwordLoading ? "Updating…" : "Update password"}
          </button>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case "overview":
        return renderOverview();
      case "profile":
        return renderProfile();
      case "orders":
        return selectedOrder ? renderOrderDetail(selectedOrder) : renderOrderList();
      case "addresses":
        return renderAddresses();
      case "wishlist":
        return renderWishlist();
      case "security":
        return renderSecurity();
      default:
        return null;
    }
  };

  return (
    <div className={styles.page}>
      <Container>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <p className={styles.eyebrow}>Lux Sofa &amp; Furniture</p>
            <h1 className={styles.heading}>My account</h1>
            <p className={styles.intro}>
              Manage your details, follow your orders and keep your favourite pieces close.
            </p>
          </div>
          <div className={styles.identity}>
            <div className={styles.avatar} aria-hidden="true">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className={styles.identityName}>{displayName}</p>
              <p className={styles.identityMeta}>
                {profile?.created_at ? `Member since ${formatDate(profile.created_at)}` : "Customer account"}
              </p>
            </div>
          </div>
        </header>

        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <nav className={styles.nav} aria-label="Account navigation">
              {navigation.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToSection(item.id)}
                  className={`${styles.navItem} ${activeSection === item.id ? styles.navItemActive : ""}`}
                  aria-current={activeSection === item.id ? "page" : undefined}
                >
                  {item.icon}
                  {item.label}
                  {counts[item.id] !== undefined ? (
                    <span className={styles.navCount}>{counts[item.id]}</span>
                  ) : null}
                </button>
              ))}
              <div className={styles.navDivider} />
              <button type="button" onClick={handleLogout} className={styles.logout}>
                <LogOut className={styles.navIcon} />
                Log out
              </button>
            </nav>
          </aside>

          <div className={styles.main}>
            <nav className={styles.mobileNav} aria-label="Account sections">
              {navigation.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToSection(item.id)}
                  className={`${styles.mobileNavItem} ${
                    activeSection === item.id ? styles.mobileNavItemActive : ""
                  }`}
                  aria-current={activeSection === item.id ? "page" : undefined}
                >
                  {item.label}
                </button>
              ))}
              <button type="button" onClick={handleLogout} className={styles.mobileNavItem}>
                Log out
              </button>
            </nav>

            <section className={styles.panel}>{renderContent()}</section>
          </div>
        </div>
      </Container>

      {showCancelModal ? (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={() => setShowCancelModal(false)}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className={styles.modalClose}
              aria-label="Close"
              onClick={() => setShowCancelModal(false)}
            >
              <X size={18} strokeWidth={1.5} />
            </button>
            <h2 id="cancel-order-title" className={styles.modalTitle}>
              Cancel this order?
            </h2>
            <p className={styles.modalText}>Tell us why so we can improve. Stock from a cancelled order is restored.</p>
            <div className={styles.formGrid}>
              <label className={`${styles.field} ${styles.fieldWide}`}>
                <span className={styles.label}>Reason</span>
                <select
                  className={styles.input}
                  value={cancelReason}
                  onChange={(event) => setCancelReason(event.target.value)}
                  required
                >
                  <option value="">Select a reason</option>
                  <option value="Changed my mind">Changed my mind</option>
                  <option value="Found a different piece">Found a different piece</option>
                  <option value="Ordered by mistake">Ordered by mistake</option>
                  <option value="Delivery timing">Delivery timing</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              {cancelReason === "Other" ? (
                <label className={`${styles.field} ${styles.fieldWide}`}>
                  <span className={styles.label}>Please explain</span>
                  <input
                    className={styles.input}
                    value={cancelReasonOther}
                    onChange={(event) => setCancelReasonOther(event.target.value)}
                    required
                  />
                </label>
              ) : null}
            </div>
            <div className={styles.buttonRow}>
              <button type="button" className={styles.button} onClick={() => void submitCancelOrder()} disabled={!cancelReason}>
                Cancel order
              </button>
              <button type="button" className={styles.secondaryButton} onClick={() => setShowCancelModal(false)}>
                Keep order
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {reviewModalOpen ? (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={() => setReviewModalOpen(false)}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className={styles.modalClose}
              aria-label="Close"
              onClick={() => setReviewModalOpen(false)}
            >
              <X size={18} strokeWidth={1.5} />
            </button>
            {reviewSubmitted ? (
              <div className={styles.loading}>
                <Check className={styles.emptyIcon} size={30} strokeWidth={1.4} />
                <p className={styles.emptyTitle}>Thank you for your review</p>
              </div>
            ) : (
              <>
                <h2 id="review-title" className={styles.modalTitle}>
                  Write a review
                </h2>
                <p className={styles.modalText}>Share your experience with {reviewProduct?.name}.</p>
                <div className={styles.stars}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} star${star === 1 ? "" : "s"}`}
                      className={`${styles.starButton} ${star <= reviewRating ? styles.starActive : ""}`}
                      onClick={() => setReviewRating(star)}
                    >
                      <Star size={28} strokeWidth={1.4} fill={star <= reviewRating ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
                <label className={`${styles.field} mt-5`}>
                  <span className={styles.label}>Your comment (optional)</span>
                  <textarea
                    className={styles.textarea}
                    value={reviewComment}
                    onChange={(event) => setReviewComment(event.target.value)}
                    placeholder="How does it look and feel in your home?"
                  />
                </label>
                <div className={styles.buttonRow}>
                  <button
                    type="button"
                    className={styles.button}
                    onClick={() => void submitReview()}
                    disabled={reviewLoading || reviewRating === 0}
                  >
                    {reviewLoading ? "Submitting…" : "Submit review"}
                  </button>
                  <button type="button" className={styles.secondaryButton} onClick={() => setReviewModalOpen(false)}>
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
