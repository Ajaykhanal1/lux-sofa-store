"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import type { Product } from "@/lib/products";

export interface CartItem {
  product: Product | null;
  quantity: number;
  variant?: string | null;
  attributes?: Record<string, string> | null;
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (
    product: Product | null,
    quantity?: number,
    variant?: string | null,
    attributes?: Record<string, string> | null
  ) => void;
  removeItem: (productId: number | string) => void;
  updateQuantity: (productId: number | string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  mounted: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'sofa_house_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load cart:', e);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch (e) {
        console.error('Failed to save cart:', e);
      }
    }
  }, [items, mounted]);

  // ponytail: one colour per product in the cart - last picked wins.
  // Composite key (id + colour) if multi-colour carts are needed.
  const addItem = useCallback((product: Product | null, quantity = 1, variant?: string | null, attributes?: Record<string, string> | null) => {
    if (!product) return;
    setItems((currentItems) => {
      const existingIndex = currentItems.findIndex(
        (item) => item.product && String(item.product.id) === String(product.id)
      );

      if (existingIndex >= 0) {
        const updated = [...currentItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          product,
          variant: variant ?? updated[existingIndex].variant,
          attributes: attributes ?? updated[existingIndex].attributes,
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }

      return [...currentItems, { product, quantity, variant: variant ?? null, attributes: attributes ?? null }];
    });
  }, []);

  const removeItem = useCallback((productId: number | string) => {
    setItems((currentItems) =>
      currentItems.filter(
        (item) => !(item.product && String(item.product.id) === String(productId))
      )
    );
  }, []);

  const updateQuantity = useCallback((productId: number | string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.product && String(item.product.id) === String(productId)
          ? { ...item, quantity }
          : item
      )
    );
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => {
    const p = item.product;
    if (!p) return sum;
    const sale = p.sale_price ? Number(p.sale_price) : 0;
    const unit = sale > 0 ? sale : Number(p.price);
    return sum + unit * item.quantity;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        itemCount,
        subtotal,
        mounted,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
