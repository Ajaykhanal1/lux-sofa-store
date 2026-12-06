"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { stripHtml } from "@/lib/html";
import { formatNpr } from "@/lib/utils";
import type { Product } from "@/lib/products";
import { WishlistButton } from "@/components/ui/wishlist-button";

interface ProductListCardProps {
  product: Product;
  showWishlist?: boolean;
}

export function ProductListCard({ product, showWishlist = false }: ProductListCardProps) {
  const { addItem, setIsOpen } = useCart();
  const { stock } = product;
  const price = Number(product.price);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    setIsOpen(true);
  };

  return (
    <Link
      href={`/products/${product.slug || product.id}`}
      className="flex gap-4 md:gap-6 p-4 border border-neutral-100 hover:border-neutral-300 transition-colors group"
    >
      <div className="w-24 h-32 md:w-32 md:h-44 flex-shrink-0 bg-neutral-50 overflow-hidden relative">
        <Image
          src={product.image || "/lux-sofa-logo.webp"}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 96px, 128px"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {stock === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white text-[10px] uppercase tracking-[0.15em]">Sold Out</span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between py-1">
        <div>
          <p className="text-[10px] uppercase text-neutral-600 mb-1">
            {product.category?.name || ""}
          </p>
          <h3 className="text-sm md:text-base font-medium text-black mb-2 group-hover:opacity-70 transition-opacity line-clamp-2 min-w-0 break-words">
            {product.name}
          </h3>
          <p className="text-xs md:text-sm text-neutral-500 line-clamp-2">
            {stripHtml(product.description)}
          </p>
          {(product.average_rating !== undefined && product.average_rating > 0 ||
            product.reviews_count !== undefined && product.reviews_count > 0) && (
            <div className="flex items-center gap-1 mt-2">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs text-neutral-500">
                {product.average_rating !== undefined && product.average_rating > 0
                  ? Number(product.average_rating).toFixed(1)
                  : "0"}
                {product.reviews_count !== undefined && product.reviews_count > 0 && (
                  <span className="text-neutral-400 ml-0.5">({product.reviews_count})</span>
                )}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-4">
          <p className="text-sm md:text-base font-medium text-black">{formatNpr(price)}</p>
          <div className="flex items-center gap-2" onClick={(e) => e.preventDefault()}>
            {showWishlist && <WishlistButton productId={product.id} size="sm" />}
            <button
              onClick={handleAddToCart}
              disabled={stock === 0}
              className="min-h-11 px-3 md:px-4 py-2 text-xs text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              style={{ backgroundColor: 'var(--primary)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(var(--secondary-rgb), 0.85)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--primary)')}
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
