"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { formatNpr } from "@/lib/utils";

export function CartDrawer() {
  const router = useRouter();
  const pathname = usePathname();
  const { items, isOpen, setIsOpen, removeItem, updateQuantity, subtotal, itemCount } = useCart();

  const handleViewCart = () => {
    setIsOpen(false);
    router.push("/cart");
  };

  useEffect(() => {
    setIsOpen(false);
  }, [pathname, setIsOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, setIsOpen]);

  return (
    isOpen && (
        <>
          <div
            className="ui-fade-in fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <aside role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" className="ui-slide-in-right fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col font-['Poppins']">
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
              <h2 id="cart-drawer-title" className="text-lg font-semibold">
                Shopping Cart ({itemCount})
              </h2>
              <div className="flex items-center gap-2">
                {items.length > 0 && (
                  <button
                    onClick={handleViewCart}
                    className="flex min-h-11 items-center text-xs uppercase font-semibold underline underline-offset-4 mr-2"
                  >
                    View Cart
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="h-11 w-11 flex items-center justify-center -mr-2"
                  aria-label="Close cart"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center px-6">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-neutral-300 mb-4">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                <p className="text-[var(--muted-foreground)] text-sm mb-6">Your cart is empty</p>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-xs uppercase font-semibold underline underline-offset-4"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-4">
                  <div className="space-y-6">
                    {items.filter(item => item.product).map((item) => (
                      <div key={item.product!.id} className="flex gap-4">
                        <div className="w-24 h-32 bg-[var(--muted)] flex-shrink-0 overflow-hidden relative">
                          <Image
                            src={item.product!.image || "/lux-sofa-logo.webp"}
                            alt={item.product!.name}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/products/${item.product!.slug || item.product!.id}`}
                            onClick={() => setIsOpen(false)}
                            className="text-sm font-semibold text-black hover:opacity-50 transition-opacity line-clamp-2"
                          >
                            {item.product!.name}
                          </Link>
                          {item.variant && (
                            <p className="text-xs text-neutral-500 mt-0.5">{item.variant}</p>
                          )}
                          {(() => {
                            const salePrice = item.product!.sale_price ? Number(item.product!.sale_price) : 0;
                            const hasSale = salePrice > 0;
                            const unitPrice = hasSale ? salePrice : Number(item.product!.price);
                            return (
                              <p className="text-sm font-medium mt-2">
                                {hasSale && (
                                  <span className="line-through text-neutral-400 mr-2">
                                    {formatNpr(item.product!.price)}
                                  </span>
                                )}
                                {formatNpr(unitPrice)}
                              </p>
                            );
                          })()}
<div className="flex items-center justify-between mt-3">
                            <div className="flex items-center border border-[var(--border)]">
                              <button
                                onClick={() => updateQuantity(item.product!.id, item.quantity - 1)}
                                className="h-11 w-11 flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                                aria-label="Decrease quantity"
                              >
                                −
                              </button>
                              <span className="w-8 text-center text-sm">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.product!.id, item.quantity + 1)}
                                className="h-11 w-11 flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                                aria-label="Increase quantity"
                              >
                                +
                              </button>
                            </div>
                              <button
                                onClick={() => removeItem(item.product!.id)}
                                className="min-h-11 px-1 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors underline underline-offset-2"
                              >
                                Remove
                              </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[var(--border)] px-6 py-6 bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-[var(--muted-foreground)]">Subtotal</span>
                    <span className="text-lg font-semibold">{formatNpr(subtotal)}</span>
                  </div>
                  <p className="text-xs font-medium text-[var(--muted-foreground)] mb-6">
                    Shipping calculated at checkout
                  </p>
                  <Link
                    href="/checkout"
                    onClick={() => setIsOpen(false)}
                    className="block w-full h-12 text-white text-xs uppercase font-semibold transition-colors text-center leading-[48px]"
                    style={{ backgroundColor: "var(--primary)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")}
                    onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                  >
                    Checkout
                  </Link>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="w-full h-12 mt-2 text-xs uppercase font-semibold underline underline-offset-4"
                  >
                    Continue Shopping
                  </button>
                </div>
              </>
            )}
          </aside>
        </>
      )
  );
}
