"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from "react";
import { useAuth } from "./auth-context";
import { api } from "@/lib/api";
import { Product } from "@/lib/products";

interface WishlistContextType {
  wishlist: Product[];
  loading: boolean;
  addToWishlist: (productId: number) => Promise<void>;
  removeFromWishlist: (productId: number) => Promise<void>;
  isInWishlist: (productId: number) => boolean;
  toggleWishlist: (productId: number) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = "sofa_house_wishlist";

function isUnauthenticated(err: unknown): boolean {
  return err instanceof Error &&
    (err.message.startsWith("HTTP 401") || err.message.toLowerCase().includes("unauthenticated"));
}

function isOffline(err: unknown): boolean {
  return err instanceof TypeError && /failed to fetch|networkerror|load failed/i.test(err.message);
}

function readLocal(): Product[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function writeLocal(items: Product[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn, loading: authLoading } = useAuth();
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const wishlistRef = useRef<Product[]>([]);
  wishlistRef.current = wishlist;

  useEffect(() => {
    setWishlist(readLocal());
    setHydrated(true);
  }, []);

  const fetchWishlist = useCallback(async () => {
    if (!isLoggedIn) {
      return;
    }
    setLoading(true);
    try {
      const data = await api.get<Product[]>("/wishlist");
      setWishlist(data);
    } catch (err) {
      // shortcut: API may still be booting; keep the local wishlist instead of logging a network error
      if (!isUnauthenticated(err) && !isOffline(err)) {
        console.error("Error fetching wishlist:", err);
      }
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (!authLoading && hydrated && isLoggedIn) {
      fetchWishlist();
    }
  }, [authLoading, hydrated, isLoggedIn, fetchWishlist]);

  const addToWishlist = async (productId: number) => {
    try {
      if (isLoggedIn) {
        try {
          await api.post("/wishlist", { product_id: productId });
          await fetchWishlist();
        } catch (err) {
          if (isUnauthenticated(err)) {
            const productData = await api.get<Product>(`/products/${productId}`);
            const current = wishlistRef.current;
            if (!current.some(p => p.id === productId)) {
              const newList = [...current, productData];
              setWishlist(newList);
              writeLocal(newList);
            }
            return;
          }
          throw err;
        }
      } else {
        const productData = await api.get<Product>(`/products/${productId}`);
        const current = wishlistRef.current;
        if (!current.some(p => p.id === productId)) {
          const newList = [...current, productData];
          setWishlist(newList);
          writeLocal(newList);
        }
      }
    } catch (err) {
      console.error("Error adding to wishlist:", err);
      throw err;
    }
  };

  const removeFromWishlist = async (productId: number) => {
    try {
      if (isLoggedIn) {
        try {
          await api.delete(`/wishlist/${productId}`);
          setWishlist(prev => prev.filter(p => p.id !== productId));
        } catch (err) {
          if (isUnauthenticated(err)) {
            const newList = wishlistRef.current.filter(p => p.id !== productId);
            setWishlist(newList);
            writeLocal(newList);
            return;
          }
          throw err;
        }
      } else {
        const newList = wishlistRef.current.filter(p => p.id !== productId);
        setWishlist(newList);
        writeLocal(newList);
      }
    } catch (err) {
      console.error("Error removing from wishlist:", err);
      throw err;
    }
  };

  const isInWishlist = (productId: number) => {
    return wishlist.some(p => p.id === productId);
  };

  const toggleWishlist = async (productId: number) => {
    if (isInWishlist(productId)) {
      await removeFromWishlist(productId);
    } else {
      await addToWishlist(productId);
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        toggleWishlist,
        refreshWishlist: fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
