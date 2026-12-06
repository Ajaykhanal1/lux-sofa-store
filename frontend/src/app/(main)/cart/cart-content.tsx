"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import Image from "next/image";
import { useCart } from "@/context/cart-context";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { formatNpr } from "@/lib/utils";

export function CartContent() {
  const { items, removeItem, updateQuantity, subtotal, clearCart, itemCount } = useCart();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <main className="flex-1 pt-0">
        <Container>
          <div className="py-20 md:py-32 text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-neutral-200 rounded w-1/3 mx-auto mb-4" />
              <div className="h-4 bg-neutral-200 rounded w-1/2 mx-auto mb-8" />
              <div className="h-10 bg-neutral-200 rounded w-40 mx-auto" />
            </div>
          </div>
        </Container>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex-1 pt-0">
        <Container>
          <div className="py-20 md:py-32 text-center">
            <h1 className="text-2xl md:text-3xl font-light mb-4">
              Your cart is empty
            </h1>
            <p className="text-neutral-600 mb-8">
              Add items to your cart to start shopping
            </p>
            <Link href="/shop">
              <Button variant="primary" size="lg">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  return (
    <main className="flex-1 pt-0">
      <Container>
        <div className="py-8 md:py-12">
          <h1 className="text-2xl md:text-3xl font-light mb-2">
            Shopping Cart
          </h1>
          <p className="text-sm text-neutral-600 mb-8">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-12">
            <div className="lg:col-span-2">
              <div className="border-t border-neutral-300">
                {items.filter(item => item.product).map((item) => (
                  <div
                    key={item.product?.id}
                    className="flex gap-3 sm:gap-4 md:gap-6 py-6 border-b border-neutral-200"
                  >
                    <div className="w-20 sm:w-24 md:w-32 aspect-square bg-[var(--muted)] flex-shrink-0 overflow-hidden relative">
                      <Image
                        src={item.product!.image || "/lux-sofa-logo.webp"}
                        alt={item.product!.name}
                        fill
                        sizes="(max-width: 768px) 80px, 128px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase text-neutral-500 mb-1 truncate">
                            {item.product!.category?.name || ''}
                          </p>
                          <Link
                            href={`/products/${item.product!.slug || item.product!.id}`}
                            className="text-sm sm:text-base font-medium text-black hover:opacity-50 transition-opacity line-clamp-2"
                          >
                            {item.product!.name}
                          </Link>
                          {item.variant && (
                            <p className="text-xs text-neutral-500 mt-1">{item.variant}</p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          {(() => {
                            const salePrice = item.product!.sale_price ? Number(item.product!.sale_price) : 0;
                            const hasSale = salePrice > 0;
                            const unitPrice = hasSale ? salePrice : Number(item.product!.price);
                            return (
                              <>
                                {item.quantity > 1 && (
                                  <p className="text-xs text-neutral-500 mb-0.5 hidden sm:block">
                                    {hasSale && (
                                      <span className="line-through mr-1 text-neutral-400">
                                        {formatNpr(item.product!.price)}
                                      </span>
                                    )}
                                    {formatNpr(unitPrice)} × {item.quantity}
                                  </p>
                                )}
                                <p className="text-sm sm:text-base font-semibold">
                                  {formatNpr((unitPrice * item.quantity))}
                                </p>
                              </>
                            );
                          })()}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-3 sm:mt-4 gap-2">
                        <div className="flex items-center border border-neutral-300">
                          <button
                            onClick={() => updateQuantity(item.product!.id, item.quantity - 1)}
                            className="flex h-11 w-11 items-center justify-center text-neutral-600 transition-colors hover:text-[var(--foreground)]"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-10 sm:w-12 text-center text-sm">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.product!.id, item.quantity + 1)}
                            className="flex h-11 w-11 items-center justify-center text-neutral-600 transition-colors hover:text-[var(--foreground)]"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.product!.id)}
                          className="inline-flex min-h-11 items-center text-xs text-neutral-500 transition-colors underline underline-offset-4 hover:text-[var(--foreground)]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={clearCart}
                className="mt-6 inline-flex min-h-11 items-center text-xs text-neutral-500 transition-colors underline underline-offset-4 hover:text-[var(--foreground)]"
              >
                Clear Cart
              </button>
            </div>

            <div>
              <div className="p-6 md:p-8" style={{ backgroundColor: 'rgba(var(--primary-rgb), 0.08)' }}>
                <h2 className="text-lg font-medium mb-6">
                  Summary
                </h2>
                <div className="space-y-4 border-b border-neutral-300 pb-6 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-600">Subtotal</span>
                    <span>{formatNpr(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-600">Shipping</span>
                    <span className="text-green-600">Free</span>
                  </div>
                </div>
                <div className="flex justify-between mb-6">
                  <span className="font-medium">Total</span>
                  <span className="text-lg">{formatNpr(subtotal)}</span>
                </div>
                <Link href="/checkout">
                  <Button variant="primary" size="lg" className="w-full">
                    Checkout
                  </Button>
                </Link>
                <Link
                  href="/shop"
                  className="block w-full h-12 mt-3 text-center leading-[48px] text-xs uppercase font-semibold underline underline-offset-4"
                >
                  Continue Shopping
                </Link>
              </div>


            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}
