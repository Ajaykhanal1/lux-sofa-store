"use client";

import { getApiUrl } from "@/lib/env";
import { useState, useMemo, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn, formatNpr } from "@/lib/utils";

type ShippingMethod = "inside_kathmandu" | "outside_valley";
type PaymentMethod = "bank_transfer" | "cod";

interface Address {
  fullName: string;
  email?: string;
  address: string;
  apartment: string;
  phone: string;
  companyName?: string;
  panVat?: string;
}

// Display rates mirror OrderService; the backend recalculates and persists the charge.
const SHIPPING_OPTIONS: { value: ShippingMethod; label: string; description: string; cost: number }[] = [
  { value: "inside_kathmandu", label: "Inside Valley", description: "Kathmandu Valley delivery", cost: 0 },
  { value: "outside_valley", label: "Outside Valley", description: "Delivery elsewhere in Nepal", cost: 3000 },
];

const PAYMENT_METHODS: { value: PaymentMethod; label: string; desc: string }[] = [
  { value: "bank_transfer", label: "Bank Transfer", desc: "Pay directly through bank transfer." },
  { value: "cod", label: "Cash on Delivery", desc: "Pay when your order is delivered." },
];

interface BankSettings {
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  whatsappNumber: string;
  qrImage: string;
}

const API_URL = getApiUrl();
const fieldClass =
  "h-12 w-full rounded-xl border-2 border-neutral-400 bg-white px-4 text-base text-neutral-900 placeholder:text-neutral-500 focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-neutral-900/10";
const sectionClass = "rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6";

interface OrderItem {
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  size?: string;
  attributes?: string;
}

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  autoComplete,
}: TextFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-800">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={fieldClass}
      />
    </div>
  );
}

export function CheckoutPage() {
  return <CheckoutContent />;
}

function CheckoutContent() {
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const submittingRef = useRef(false);
  const { items, subtotal, clearCart } = useCart();
  const { user, isLoggedIn: authLoggedIn, loading: authLoading } = useAuth();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loggedInEmail, setLoggedInEmail] = useState("");

  const [billingData, setBillingData] = useState<Address>({
    fullName: "",
    email: "",
    address: "",
    apartment: "",
    phone: "",
    companyName: "",
    panVat: "",
  });
  const [shippingAddress, setShippingAddress] = useState<Address>({
    fullName: "",
    address: "",
    apartment: "",
    phone: "",
  });
  const [shipToDifferentAddress, setShipToDifferentAddress] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("inside_kathmandu");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bank_transfer");
  const [bankSettings, setBankSettings] = useState<BankSettings | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoError, setPromoError] = useState("");
  const [promoApplying, setPromoApplying] = useState(false);
  const [promoMessage, setPromoMessage] = useState("");

  const shipping = useMemo(
    () => SHIPPING_OPTIONS.find((option) => option.value === shippingMethod)?.cost ?? 0,
    [shippingMethod]
  );
  const discount = appliedPromo?.discount || 0;
  const total = useMemo(() => Math.max(0, subtotal - discount) + shipping, [subtotal, discount, shipping]);
  const whatsappDigits = bankSettings?.whatsappNumber.replace(/\D/g, "") || "";
  const whatsappHref = whatsappDigits ? `https://wa.me/${whatsappDigits}` : null;

  useEffect(() => {
    if (!showQrModal) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowQrModal(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [showQrModal]);

  const updateBilling = (field: keyof Address, value: string) =>
    setBillingData((current) => ({ ...current, [field]: value }));
  const updateShipping = (field: keyof Address, value: string) =>
    setShippingAddress((current) => ({ ...current, [field]: value }));

  useEffect(() => {
    fetch(`${API_URL}/api/global-settings/payment`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setBankSettings({
          bankName: data.bank_name || "",
          accountHolder: data.bank_account_holder || "",
          accountNumber: data.bank_account_number || "",
          whatsappNumber: data.whatsapp_number || "",
          qrImage: data.bank_qr_image || "",
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (authLoading || !authLoggedIn) return;
    setIsLoggedIn(true);
    setLoggedInEmail(user?.email || "");

    try {
      const userId = user?.id;
      if (!userId) return;

      const savedShipping = localStorage.getItem(`shipping_addresses_${userId}`);
      if (savedShipping) {
        const list = JSON.parse(savedShipping);
        const address = Array.isArray(list) && list.length > 0 ? list[0] : null;
        if (address) {
          setShippingAddress((current) => ({
            ...current,
            fullName: address.fullName || current.fullName,
            address: address.address1 || current.address,
            apartment: address.address2 || current.apartment,
            phone: address.phone || current.phone,
          }));
        }
      }

      const savedBilling = localStorage.getItem(`billing_addresses_${userId}`);
      if (savedBilling) {
        const list = JSON.parse(savedBilling);
        const address = Array.isArray(list) && list.length > 0 ? list[0] : null;
        if (address) {
          setBillingData({
            fullName: address.fullName || "",
            email: address.email || user?.email || "",
            address: address.address1 || "",
            apartment: address.address2 || "",
            phone: address.phone || "",
            companyName: address.companyName || "",
            panVat: address.panVat || "",
          });
        }
      }
    } catch (error) {
      console.error("Failed to load saved addresses:", error);
    }
  }, [authLoading, authLoggedIn, user]);

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    setPromoApplying(true);
    setPromoError("");
    setPromoMessage("");

    try {
      const response = await fetch(`${API_URL}/api/promo-codes/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await response.json();

      if (!response.ok) {
        setPromoError(data.error || "Invalid promo code");
        setAppliedPromo(null);
        return;
      }

      setAppliedPromo({ code: data.code, discount: Number(data.discount) });
      setPromoInput(data.code);
      setPromoMessage(`Promo code applied! You saved ${formatNpr(data.discount)}`);
      setTimeout(() => setPromoMessage(""), 4000);
    } catch {
      setPromoError("Could not validate the promo code. Please try again.");
    } finally {
      setPromoApplying(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput("");
    setPromoError("");
    setPromoMessage("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setLoading(true);
    setSubmitError("");

    try {
      const orderItems: OrderItem[] = items
        .filter((item) => item.product)
        .map((item) => {
          const sale = item.product!.sale_price ? Number(item.product!.sale_price) : 0;
          const unit = sale > 0 ? sale : Number(item.product!.price);
          const attributes = item.attributes ?? undefined;
          const sizeEntry = attributes
            ? Object.entries(attributes).find(([name]) => name.toLowerCase() === "size")
            : undefined;
          return {
            product_id: item.product!.id,
            name: item.variant ? `${item.product!.name} (${item.variant})` : item.product!.name,
            price: unit,
            quantity: item.quantity,
            image: item.product!.image,
            size: sizeEntry?.[1],
            attributes: attributes ? JSON.stringify(attributes) : undefined,
          };
        });

      const userAgent = typeof navigator === "undefined" ? "" : navigator.userAgent.toLowerCase();
      const deviceType = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile|touch/.test(userAgent)
        ? "Mobile"
        : "Desktop";
      const token = localStorage.getItem("auth_token");
      const ship = shipToDifferentAddress ? shippingAddress : billingData;

      let response: Response;
      if (isLoggedIn && token) {
        response = await fetch(`${API_URL}/api/orders`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            items: orderItems,
            shipping_method: shippingMethod,
            payment_method: paymentMethod,
            promo_code: appliedPromo?.code || null,
            device_type: deviceType,
            email: billingData.email || loggedInEmail || null,
            ship_to_different_address: shipToDifferentAddress,
            full_name: ship.fullName,
            address: ship.address,
            apartment: ship.apartment,
            phone: ship.phone,
            billing_full_name: billingData.fullName,
            billing_email: billingData.email || loggedInEmail || null,
            billing_address: billingData.address,
            billing_apartment: billingData.apartment,
            billing_phone: billingData.phone,
            billing_company_name: billingData.companyName || null,
            billing_pan_vat: billingData.panVat || null,
          }),
        });
      } else {
        response = await fetch(`${API_URL}/api/guest-orders`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            items: orderItems,
            shippingMethod,
            paymentMethod,
            promo_code: appliedPromo?.code || null,
            device_type: deviceType,
            email: billingData.email || null,
            shipToDifferentAddress,
            fullName: ship.fullName,
            address: ship.address,
            apartment: ship.apartment,
            phone: ship.phone,
            billingFullName: billingData.fullName,
            billingEmail: billingData.email || null,
            billingAddress: billingData.address,
            billingApartment: billingData.apartment,
            billingPhone: billingData.phone,
            billingCompanyName: billingData.companyName || null,
            billingPanVat: billingData.panVat || null,
          }),
        });
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Order API error:", response.status, errorText);
        throw new Error(`Failed to place order: ${response.status}`);
      }

      const result = await response.json();
      setOrderNumber(result.order_number || `ORD-${Date.now()}`);
      setOrderPlaced(true);
      window.scrollTo(0, 0);
      clearCart();
    } catch (error) {
      console.error("Order placement failed:", error);
      setSubmitError("We couldn't place your order. Please check your details and try again.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  if (!mounted || authLoading) {
    return (
      <main className="flex-1">
        <Container>
          <div className="py-20 text-center">
            <div className="mx-auto h-3 w-40 animate-pulse rounded-full bg-neutral-200" />
          </div>
        </Container>
      </main>
    );
  }

  if (items.length === 0 && !orderPlaced) {
    return (
      <main className="flex-1">
        <Container>
          <div className="py-16 text-center sm:py-24">
            <h1 className="text-2xl font-medium tracking-tight">Your cart is empty</h1>
            <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-500">
              Add something from the collection, then come back to complete your order.
            </p>
            <Link
              href="/shop"
              className="mt-8 inline-flex h-12 items-center rounded-xl bg-[var(--primary)] px-6 text-sm font-medium text-white hover:opacity-90"
            >
              Continue shopping
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  if (orderPlaced) {
    return (
      <main className="flex-1">
        <Container>
          <div className="mx-auto max-w-xl py-16 text-center sm:py-24">
            <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-full border border-neutral-200">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
            <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">Thank you for your order</h1>
            <p className="mt-3 text-sm text-neutral-500">
              Your order has been placed. We&apos;ll email the details and let you know when it ships.
            </p>
            {orderNumber && (
              <p className="mt-2 text-sm text-neutral-500">
                Order reference <span className="font-medium text-neutral-900">#{orderNumber}</span>
              </p>
            )}
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link href="/shop">
                <Button variant="primary" size="lg" className="w-full rounded-xl sm:w-auto">
                  Continue shopping
                </Button>
              </Link>
              <Link href="/my-account">
                <Button variant="outline" size="lg" className="w-full rounded-xl sm:w-auto">
                  View my orders
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </main>
    );
  }

  return (
    <>
    <main className="flex-1">
      <Container>
        <div className="py-8 sm:py-12">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Back to cart
            </Link>
            <h1 className="text-xl font-medium tracking-tight sm:text-2xl">Checkout</h1>
            <span className="hidden w-20 sm:block" aria-hidden="true" />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-10">
              <div className="min-w-0 space-y-5 lg:col-span-2">
                {isLoggedIn && loggedInEmail && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3">
                    <span className="text-sm text-neutral-600">
                      Logged in as <span className="font-medium text-neutral-900">{loggedInEmail}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem("auth_token");
                        localStorage.removeItem("auth_user");
                        window.dispatchEvent(new Event("storage"));
                        setIsLoggedIn(false);
                        setLoggedInEmail("");
                      }}
                      className="text-sm text-neutral-600 underline underline-offset-2 hover:text-neutral-900"
                    >
                      Log out
                    </button>
                  </div>
                )}

                <section className={sectionClass} aria-labelledby="delivery-heading">
                  <h2 id="delivery-heading" className="text-base font-medium">Delivery method</h2>
                  <p className="mt-1 text-xs text-neutral-500">Choose where we should deliver your order.</p>
                  <fieldset className="mt-5">
                    <legend className="sr-only">Delivery area</legend>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {SHIPPING_OPTIONS.map((option) => {
                        const selected = shippingMethod === option.value;
                        return (
                          <label
                            key={option.value}
                            className={cn(
                              "flex cursor-pointer flex-col gap-3 rounded-xl border p-4 transition-colors focus-within:ring-2 focus-within:ring-neutral-900/10",
                              selected ? "border-[var(--primary)]" : "border-neutral-200 hover:border-neutral-300"
                            )}
                            style={selected ? { backgroundColor: "rgba(var(--primary-rgb), 0.04)" } : undefined}
                          >
                            <input
                              type="radio"
                              name="shippingMethod"
                              value={option.value}
                              checked={selected}
                              onChange={() => setShippingMethod(option.value)}
                              className="sr-only"
                            />
                            <span className="flex items-center gap-3">
                              <span className={cn(
                                "flex h-4 w-4 items-center justify-center rounded-full border",
                                selected ? "border-[var(--primary)]" : "border-neutral-300"
                              )}>
                                {selected && <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />}
                              </span>
                              <span className="text-sm font-medium">{option.label}</span>
                            </span>
                            <span className="pl-7">
                              <span className="block text-xs text-neutral-500">{option.description}</span>
                              <span className="mt-1 block text-sm font-medium">{formatNpr(option.cost)}</span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                </section>

                <section className={sectionClass} aria-labelledby="billing-heading">
                  <h2 id="billing-heading" className="text-base font-medium">Billing address</h2>
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextField id="billingName" label="Full name" value={billingData.fullName} onChange={(v) => updateBilling("fullName", v)} placeholder="Full name" autoComplete="name" required />
                    <TextField id="billingEmail" label="Email address" type="email" value={billingData.email || ""} onChange={(v) => updateBilling("email", v)} placeholder="you@example.com" autoComplete="email" required />
                    <div className="sm:col-span-2">
                      <TextField id="billingAddress" label="Street address" value={billingData.address} onChange={(v) => updateBilling("address", v)} placeholder="House no. and street" autoComplete="street-address" required />
                    </div>
                    <TextField id="billingApartment" label="Nearest landmark (optional)" value={billingData.apartment} onChange={(v) => updateBilling("apartment", v)} placeholder="Landmark or apartment" />
                    <TextField id="billingPhone" label="Phone number" type="tel" value={billingData.phone} onChange={(v) => updateBilling("phone", v)} placeholder="98XXXXXXXX" autoComplete="tel" required />
                    <TextField id="billingCompany" label="Company name (optional)" value={billingData.companyName || ""} onChange={(v) => updateBilling("companyName", v)} placeholder="Company name" />
                    <TextField id="billingPan" label="PAN / VAT number (optional)" value={billingData.panVat || ""} onChange={(v) => updateBilling("panVat", v)} placeholder="PAN / VAT" />
                  </div>
                </section>

                <section className={sectionClass} aria-labelledby="shipping-heading">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 id="shipping-heading" className="text-base font-medium">Shipping address</h2>
                      <p className="mt-1 text-xs text-neutral-500">
                        {shipToDifferentAddress ? "Enter the recipient's details." : "We'll use your billing address."}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-sm text-neutral-700">
                      <Label htmlFor="ship-to-different-address">Ship to a different address?</Label>
                      <Switch
                        id="ship-to-different-address"
                        aria-label="Ship to a different address"
                        checked={shipToDifferentAddress}
                        onCheckedChange={setShipToDifferentAddress}
                      />
                    </div>
                  </div>

                  {shipToDifferentAddress && (
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <TextField id="shippingName" label="Recipient name" value={shippingAddress.fullName} onChange={(v) => updateShipping("fullName", v)} placeholder="Recipient name" autoComplete="name" required />
                      <TextField id="shippingPhone" label="Recipient phone" type="tel" value={shippingAddress.phone} onChange={(v) => updateShipping("phone", v)} placeholder="98XXXXXXXX" autoComplete="tel" required />
                      <div className="sm:col-span-2">
                        <TextField id="shippingAddress" label="Delivery address" value={shippingAddress.address} onChange={(v) => updateShipping("address", v)} placeholder="House no. and street" autoComplete="street-address" required />
                      </div>
                      <div className="sm:col-span-2">
                        <TextField id="shippingApartment" label="Nearest landmark (optional)" value={shippingAddress.apartment} onChange={(v) => updateShipping("apartment", v)} placeholder="Landmark or apartment" />
                      </div>
                    </div>
                  )}
                </section>

                <section className={sectionClass} aria-labelledby="payment-heading">
                  <h2 id="payment-heading" className="text-base font-medium">Payment method</h2>
                  <div className="mt-5 space-y-3">
                    {PAYMENT_METHODS.map((method) => {
                      const selected = paymentMethod === method.value;
                      return (
                        <div
                          key={method.value}
                          className={cn(
                            "rounded-xl border transition-colors",
                            selected ? "border-[var(--primary)]" : "border-neutral-200"
                          )}
                          style={selected ? { backgroundColor: "rgba(var(--primary-rgb), 0.04)" } : undefined}
                        >
                          <label className="flex cursor-pointer items-start gap-3 p-4 focus-within:ring-2 focus-within:ring-neutral-900/10">
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={method.value}
                              checked={selected}
                              onChange={() => setPaymentMethod(method.value)}
                              className="sr-only"
                            />
                            <span className={cn(
                              "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                              selected ? "border-[var(--primary)]" : "border-neutral-300"
                            )}>
                              {selected && <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />}
                            </span>
                            {selected && method.value === "bank_transfer" && bankSettings?.qrImage && (
                              <span className="mt-0.5 flex shrink-0 flex-col items-center gap-2">
                                <img
                                  src={bankSettings.qrImage}
                                  alt="Bank transfer QR code"
                                  className="h-20 w-20 rounded-lg border border-neutral-200 bg-white object-contain p-1"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowQrModal(true)}
                                  className="text-xs font-medium text-neutral-700 underline underline-offset-2 hover:text-black"
                                >
                                  View QR
                                </button>
                              </span>
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block text-xs font-medium">{method.label}</span>
                              <span className="block text-xs text-neutral-500">{method.desc}</span>
                              {selected && method.value === "bank_transfer" && (
                                <span className="mt-3 block border-t border-neutral-200 pt-3">
                                  {bankSettings?.bankName && bankSettings.accountHolder && bankSettings.accountNumber ? (
                                    <span className="grid gap-1 text-[10px] text-neutral-600 sm:grid-cols-3">
                                      <span><span className="font-medium text-neutral-900">Bank:</span> {bankSettings.bankName}</span>
                                      <span><span className="font-medium text-neutral-900">Account holder:</span> {bankSettings.accountHolder}</span>
                                      <span><span className="font-medium text-neutral-900">Account number:</span> {bankSettings.accountNumber}</span>
                                    </span>
                                  ) : (
                                    <span className="block text-[10px] text-neutral-500">
                                      Bank details have not been configured yet. Please contact support before transferring.
                                    </span>
                                  )}
                                  <span className="mt-4 block">
                                    {whatsappHref ? (
                                      <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-neutral-900 underline underline-offset-2">
                                        Send Payment Screenshot on WhatsApp
                                      </a>
                                    ) : (
                                      <span className="block text-xs font-medium">Send Payment Screenshot on WhatsApp</span>
                                    )}
                                    <span className="mt-1 block text-[10px] text-neutral-500">
                                      After completing your bank transfer, please send your payment screenshot through WhatsApp for payment verification.
                                    </span>
                                  </span>
                                </span>
                              )}
                              {selected && method.value === "cod" && (
                                <span className="mt-3 block border-t border-neutral-200 pt-3 text-xs text-neutral-600">
                                  Pay when your furniture order is delivered.
                                </span>
                              )}
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              <div className="lg:col-span-1">
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 lg:sticky lg:top-24">
                  <h2 className="text-base font-medium">Order summary</h2>
                  <div className="mt-5 space-y-4 border-b border-neutral-200 pb-5">
                    {items.filter((item) => item.product).map((item, index) => {
                      const salePrice = item.product!.sale_price ? Number(item.product!.sale_price) : 0;
                      const unitPrice = salePrice > 0 ? salePrice : Number(item.product!.price);
                      return (
                        <div key={index} className="flex gap-3">
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                            <Image src={item.product!.image || "/lux-sofa-logo.webp"} alt={item.product!.name} fill sizes="64px" className="object-cover" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-sm font-medium">{item.product!.name}</p>
                            {item.variant && <p className="text-xs text-neutral-500">{item.variant}</p>}
                            <p className="mt-0.5 text-xs text-neutral-500">
                              Qty {item.quantity} · {formatNpr(unitPrice)} each
                            </p>
                          </div>
                          <p className="shrink-0 text-sm font-medium">{formatNpr(unitPrice * item.quantity)}</p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-3 py-5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Subtotal</span>
                      <span>{formatNpr(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Delivery charge</span>
                      <span>{formatNpr(shipping)}</span>
                    </div>
                    {appliedPromo && (
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Discount ({appliedPromo.code})</span>
                        <span>-{formatNpr(appliedPromo.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-medium">
                      <span>Grand total</span>
                      <span>{formatNpr(total)}</span>
                    </div>
                  </div>

                  <div className="border-t border-neutral-200 pt-5">
                    {appliedPromo ? (
                      <div className="flex items-center justify-between rounded-xl border border-neutral-200 px-3 py-2.5">
                        <span className="text-sm font-medium">{appliedPromo.code}</span>
                        <button type="button" onClick={handleRemovePromo} className="text-xs text-neutral-500 underline underline-offset-2 hover:text-neutral-900">
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(event) => setPromoInput(event.target.value.toUpperCase())}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              handleApplyPromo();
                            }
                          }}
                          placeholder="Promo code"
                          className="h-12 min-w-0 flex-1 rounded-xl border-2 border-neutral-400 px-4 text-base uppercase text-neutral-900 placeholder:normal-case placeholder:text-neutral-500 focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
                        />
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          disabled={promoApplying || !promoInput.trim()}
                          className="h-12 shrink-0 rounded-xl border border-neutral-200 px-4 text-sm font-medium hover:border-neutral-300 disabled:opacity-50"
                        >
                          {promoApplying ? "Applying" : "Apply"}
                        </button>
                      </div>
                    )}
                    {promoError && <p className="mt-2 text-xs text-red-600">{promoError}</p>}
                    {promoMessage && <p className="mt-2 text-xs text-neutral-600">{promoMessage}</p>}
                  </div>

                  {submitError && (
                    <p className="mt-4 rounded-xl border border-red-200 px-3 py-2.5 text-xs text-red-700">
                      {submitError}
                    </p>
                  )}

                  <Button type="submit" variant="primary" size="lg" className="mt-5 w-full rounded-xl" disabled={loading}>
                    {loading ? "Placing order..." : "Place order"}
                  </Button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </Container>
    </main>
    {showQrModal && bankSettings?.qrImage && (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
        onClick={() => setShowQrModal(false)}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bank transfer QR code"
          className="relative rounded-xl bg-white p-4 shadow-xl"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setShowQrModal(false)}
            aria-label="Close QR code"
            className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-white text-2xl text-neutral-800 shadow"
          >
            &times;
          </button>
          <img
            src={bankSettings.qrImage}
            alt="Bank transfer QR code"
            className="max-h-[80vh] max-w-[90vw] object-contain"
          />
        </div>
      </div>
    )}
    </>
  );
}
