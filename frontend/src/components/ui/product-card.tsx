"use client";

import Link from "next/link";
import { memo } from "react";
import Image from "next/image";
import { Eye, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/products";
import { formatNpr } from "@/lib/utils";
import { useCart } from "@/context/cart-context";
import { WishlistButton } from "@/components/ui/wishlist-button";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

function firstColor(product: Product): string | undefined {
  const attr = product.attributes?.find((a) => {
    const name = a.attribute?.name?.toLowerCase();
    return name === "color" || name === "colour";
  });
  return attr?.value ?? undefined;
}

export const ProductCard = memo(function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addItem, setIsOpen } = useCart();

  const stock = Number(product.stock ?? 0);
  const regular = Number(product.price);
  const sale = Number(product.sale_price ?? 0);
  const hasSale = sale > 0 && regular > sale;
  const price = hasSale ? sale : regular;
  const discount = hasSale ? Math.round(((regular - sale) / regular) * 100) : 0;
  const productHref = `/products/${product.slug || product.id}`;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (stock <= 0) return;
    addItem(product, 1, firstColor(product));
    setIsOpen(true);
  };

  return (
    <article className="sh-card group">
      <div className="sh-card__media">
        {discount > 0 ? (
          <span className="absolute left-0 top-3 z-[5] rounded-[5px] bg-[var(--primary)] px-2 py-1 text-xs text-white">
            {discount}% off
          </span>
        ) : null}

        <Link href={productHref} aria-label={product.name} className="block h-full w-full">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={priority}
              className="object-cover"
            />
          ) : null}
          {stock <= 0 ? (
            <span className="absolute inset-0 z-[3] flex items-center justify-center bg-black/50 text-xs uppercase text-white">
              Out of stock
            </span>
          ) : null}
        </Link>

        <div className="sh-card__actions">
          <Link href={productHref} aria-label={`View ${product.name}`} className="relative z-[2] flex h-11 w-11 items-center justify-center text-3xl text-white transition-colors duration-500 hover:text-[var(--primary)]">
            <Eye className="h-7 w-7" />
          </Link>
          <WishlistButton
            productId={product.id}
            size="sm"
            className="relative z-[2] border-transparent! bg-transparent! text-white hover:bg-transparent! hover:text-[var(--primary)]"
          />
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={stock <= 0}
            aria-label={`Add ${product.name} to cart`}
            title="Add to cart"
            className="relative z-[2] flex h-11 w-11 items-center justify-center text-2xl text-white transition-colors duration-500 hover:text-[var(--primary)] disabled:opacity-40"
          >
            <ShoppingBag className="h-6 w-6" />
          </button>
        </div>
      </div>

      <div className="py-2">
        <h3 className="mb-2">
          <Link
            href={productHref}
            className="text-lg font-bold leading-6 text-black transition-colors hover:text-[var(--primary)]"
          >
            {product.name}
          </Link>
        </h3>
        <div className="product-price flex flex-wrap items-baseline">
          <span className="text-black">{formatNpr(Math.round(price))}</span>
          {hasSale ? <span className="sh-strike ml-1">{formatNpr(Math.round(regular))}</span> : null}
        </div>
      </div>
    </article>
  );
});
