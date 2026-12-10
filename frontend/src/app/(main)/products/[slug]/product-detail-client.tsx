"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { useAlert } from "@/components/ui/alert-modal";
import { WishlistButton } from "@/components/ui/wishlist-button";
import { getApiUrl } from "@/lib/env";
import type { Product } from "@/lib/products";
import { formatNpr } from "@/lib/utils";

interface ProductAttribute {
  id: number;
  attribute_id: number;
  attribute_value_id: number;
  value?: string;
  color?: string | null;
  price?: number | null;
  image?: string | null;
  attribute?: {
    id: number;
    name: string;
    type: string;
  };
}

interface PageProps {
  slug: string;
  product: Product;
  shortDescriptionHtml: string;
}

const COLOR_MAP: Record<string, string> = {
  Black: "#000000", White: "#FFFFFF", Brown: "#8B4513",
  Beige: "#F5F5DC", Navy: "#000080", Red: "#FF0000",
  Blue: "#0000FF", Green: "#008000", Yellow: "#FFFF00",
  Pink: "#FFC0CB", Grey: "#808080", Gray: "#808080",
  Orange: "#FFA500", Purple: "#800080",
};

const GalleryThumb = memo(function GalleryThumb({
  src, alt, isSelected, onClick,
}: { src: string; alt: string; isSelected: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`relative flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 overflow-hidden border-2 transition-all ${
        isSelected ? "border-black" : "border-transparent hover:border-neutral-300"
      }`}
    >
      <Image src={src} alt={alt} fill sizes="64px" loading="lazy" className="object-cover" />
    </button>
  );
});

export default function ProductDetailPage({ slug, product, shortDescriptionHtml }: PageProps) {
  const productSlug = slug;

  const { addItem, setIsOpen } = useCart();
  const { showAlert } = useAlert();
  const router = useRouter();
  const [whatsappNumber, setWhatsappNumber] = useState("");

  const productAttributes = (product?.attributes as ProductAttribute[]) || [];

  const groupedAttributes = useMemo(() => {
    const out: Record<string, ProductAttribute[]> = {};
    productAttributes.forEach((attr) => {
      const name = attr.attribute?.name || "Attribute";
      (out[name] ||= []).push(attr);
    });
    return out;
  }, [productAttributes]);

  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>(() => {
    const firstColorName = Object.keys(groupedAttributes).find(
      (name) => name.toLowerCase() === "color" || name.toLowerCase() === "colour"
    );
    const firstColor = firstColorName ? groupedAttributes[firstColorName]?.[0]?.value : undefined;
    return firstColorName && firstColor ? { [firstColorName]: firstColor } : {};
  });
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const buyingRef = useRef(false);
  const touchStart = useRef<number | null>(null);
  const touchEnd = useRef<number | null>(null);
  const minSwipeDistance = 50;

  useEffect(() => {
    fetch(`${getApiUrl()}/api/global-settings/payment`)
      .then((response) => (response.ok ? response.json() : null))
      .then((settings) => setWhatsappNumber(settings?.whatsapp_number || ""))
      .catch(() => {});
  }, []);

  const handleWhatsAppInquiry = () => {
    const phone = whatsappNumber.replace(/\D/g, "");
    if (!phone) return;

    const message = [
      "Product inquiry",
      `Product: ${product.name}`,
      `Category: ${product.category?.name || "N/A"}`,
      `Price: ${formatNpr(displaySalePrice ?? displayPrice)}`,
      `Quantity: ${quantity}`,
      `Product link: ${window.location.href}`,
    ].join("\n");

    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchEnd.current = null;
    touchStart.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEnd.current = e.targetTouches[0].clientX;
  };

  const colorName = Object.keys(groupedAttributes).find(
    (name) => name.toLowerCase() === "color" || name.toLowerCase() === "colour"
  );
  const selectedColor = colorName ? selectedAttributes[colorName] : undefined;
  const selectedVariantAttributes = Object.fromEntries(
    Object.entries(selectedAttributes).filter(([, value]) => value)
  );
  const variantLabel = Object.values(selectedVariantAttributes).join(", ");
  const activeVariant = selectedColor
    ? productAttributes.find(
        (attr) => attr.attribute?.name === colorName && attr.value === selectedColor
      )
    : undefined;
  const variantPrice = activeVariant?.price != null ? Number(activeVariant.price) : null;

  const displayPrice = variantPrice ?? Number(product?.price ?? 0);
  const displaySalePrice =
    variantPrice == null && product?.sale_price ? Number(product.sale_price) : null;
  const displayStock = product?.stock ?? 0;
  const discount = displaySalePrice && displayPrice > 0 ? Math.round(((displayPrice - displaySalePrice) / displayPrice) * 100) : 0;

  const galleryImages = useMemo(() => {
    const p = product as Product & { gallery?: { image?: string | null }[] };
    if (!p) return [];
    const list = p.gallery?.length
      ? [p.image, ...p.gallery.map((g) => g.image)]
      : [p.image];
    const base = list.filter((src): src is string => typeof src === "string" && src.length > 0);
    if (activeVariant?.image) {
      return [activeVariant.image, ...base.filter((src) => src !== activeVariant.image)];
    }
    return base;
  }, [product, activeVariant]);

  const onTouchEnd = useCallback(() => {
    if (touchStart.current === null || touchEnd.current === null) return;
    const distance = touchStart.current - touchEnd.current;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    setSelectedImage((cur) => {
      if (galleryImages.length <= 1) return cur;
      if (isLeftSwipe) return cur === galleryImages.length - 1 ? 0 : cur + 1;
      if (isRightSwipe) return cur === 0 ? galleryImages.length - 1 : cur - 1;
      return cur;
    });
  }, [galleryImages]);

  const selectedProduct = {
    ...product,
    price: displayPrice,
    sale_price: displaySalePrice,
    image: activeVariant?.image || product.image,
  };

  const handleAddToCart = () => {
    if (displayStock <= 0) {
      showAlert("This product is out of stock", "warning");
      return;
    }
    addItem(selectedProduct, quantity, variantLabel, selectedVariantAttributes);
    setAddedToCart(true);
    setIsOpen(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    if (buyingRef.current) return;
    if (displayStock <= 0) {
      showAlert("This product is out of stock", "warning");
      return;
    }
    buyingRef.current = true;
    addItem(selectedProduct, quantity, variantLabel, selectedVariantAttributes);
    router.push("/checkout");
  };

  const handleThumbnailClick = useCallback((index: number) => {
    setSelectedImage(index);
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  useEffect(() => {
    setSelectedImage(0);
  }, [productSlug, selectedColor]);

  return (
    <>
      <div className="grid md:grid-cols-2 gap-4 lg:gap-6 xl:gap-8 items-start">
        <div className="flex flex-col gap-3 overflow-hidden">
          <div className="relative group min-w-0">
            <div
              className="relative aspect-square bg-neutral-50 overflow-hidden border border-neutral-200 max-h-[70vh] md:max-h-none"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <Image
                src={galleryImages[selectedImage] || "/lux-sofa-logo.webp"}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                quality={75}
                priority
                className="object-cover cursor-grab active:cursor-grabbing transition-opacity duration-200"
                onClick={() => setIsModalOpen(true)}
              />

              {galleryImages.length > 1 && (
                <>
                  <button
                    onClick={() => handleThumbnailClick(selectedImage === 0 ? galleryImages.length - 1 : selectedImage - 1)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity shadow-lg hover:bg-white"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleThumbnailClick(selectedImage === galleryImages.length - 1 ? 0 : selectedImage + 1)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity shadow-lg hover:bg-white"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                </>
              )}
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="absolute bottom-3 right-3 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity shadow-lg hover:bg-white"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
          </div>

          {galleryImages.length > 1 && (
            <div className="relative min-w-0 w-full">
              <div
                className="flex gap-2 overflow-x-auto scrollbar-hide min-w-0 max-w-full"
              >
                {galleryImages.map((img: string, index: number) => (
                  <GalleryThumb
                    key={img + index}
                    src={img}
                    alt={`${product.name} ${index + 1}`}
                    isSelected={selectedImage === index}
                    onClick={() => handleThumbnailClick(index)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="mb-6">
            <nav className="mb-4 text-xs text-neutral-400 hidden md:block">
              <Link href="/shop" className="hover:text-black transition-colors">
                Shop
              </Link>
              <span className="mx-2">/</span>
              <span className="text-black">{product.name}</span>
            </nav>
            <p className="text-xs uppercase tracking-[0.15em] text-neutral-400 mb-2">
              {product.category?.name || ''}
            </p>
            <h1 className="text-2xl md:text-3xl font-light tracking-tight text-black mb-4">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 flex-wrap">
              {displaySalePrice && displaySalePrice < displayPrice ? (
                <>
                  <p className="text-xl md:text-2xl text-[var(--primary)] font-medium">
                    {formatNpr(displaySalePrice)}
                  </p>
                  <p className="text-lg text-neutral-400 line-through">
                    {formatNpr(displayPrice)}
                  </p>
                  {discount > 0 && (
                    <span className="text-xs font-medium text-white bg-[var(--primary)] px-2 py-1 rounded">
                      {discount}% OFF
                    </span>
                  )}
                </>
              ) : (
                <p className="text-xl md:text-2xl text-black">
                  {formatNpr(Number(displayPrice))}
                </p>
              )}
            </div>
            <p className={`text-sm mt-2 ${displayStock > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {displayStock > 0 ? 'In Stock' : 'Out of Stock'}
            </p>

            {(product.average_rating ?? 0) > 0 && (
              <div className="flex items-center gap-2 mt-3">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                      key={star}
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill={star <= Math.round(product.average_rating ?? 0) ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className={star <= Math.round(product.average_rating ?? 0) ? "text-yellow-400" : "text-neutral-300"}
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                </div>
                <span className="text-sm text-neutral-700 font-medium">
                  {Number(product.average_rating ?? 0).toFixed(1)}
                </span>
                <button
                  onClick={() => {
                    document.getElementById("reviews-section")?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="text-xs text-neutral-500 hover:text-black transition-colors"
                >
                  ({product.reviews_count || 0} reviews) See all
                </button>
              </div>
            )}
          </div>

          {shortDescriptionHtml && (
            <div className="border-t border-neutral-200 pt-3 mb-2">
              <div className="rich-text-content" dangerouslySetInnerHTML={{ __html: shortDescriptionHtml }} />
            </div>
          )}

          {Object.entries(groupedAttributes).map(([name, attrs]) => {
            const isColorAttr = name === "Color" || name === "colour" || name === "Colour";
            const selectedValue = selectedAttributes[name];
            return (
              <div className="mb-4" key={name}>
                <span className="text-sm text-neutral-500 mb-2 block">
                  {name}: {selectedValue || ''}
                </span>
                <div className="flex gap-2 flex-wrap">
                {attrs.map((attr, idx) => {
                  const isSelected = selectedAttributes[name] === attr.value;
                  if (isColorAttr) {
                    const colorValue = COLOR_MAP[attr.value?.toString() || ''] || attr.color || '#cccccc';
                    return (
                      <button
                        key={`${attr.attribute_id}-${attr.value}-${idx}`}
                        onClick={() => setSelectedAttributes(prev => ({ ...prev, [name]: attr.value || "" }))}
                        className={`h-11 w-11 rounded-[10px] border border-neutral-300 transition-all ${isSelected ? "ring-2 ring-black ring-offset-1" : "hover:ring-2 hover:ring-neutral-300 hover:ring-offset-1"}`}
                        style={{ backgroundColor: colorValue }}
                        title={attr.value}
                      />
                    );
                  }
                  return (
                    <button
                      key={`${attr.attribute_id}-${attr.value}-${idx}`}
                      onClick={() => setSelectedAttributes(prev => ({ ...prev, [name]: attr.value || "" }))}
                      className={`h-11 px-3 text-sm border transition-all rounded-[10px] ${isSelected ? "border-[var(--primary)] bg-[var(--primary)] text-white" : "border-neutral-200 hover:border-[var(--primary)]"}`}
                    >
                      {attr.value}
                    </button>
                  );
                })}
                </div>
              </div>
            );
          })}

          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm text-neutral-500">Quantity</span>
            <div className="flex items-center border border-neutral-200 overflow-hidden">
              <button
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                className="min-h-[44px] px-4 py-2 text-sm hover:bg-neutral-100 transition-colors"
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="min-h-[44px] px-5 py-2 text-sm font-medium min-w-[3rem] flex items-center justify-center border-x border-neutral-200">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(prev => prev + 1)}
                className="min-h-[44px] px-4 py-2 text-sm hover:bg-neutral-100 transition-colors"
                disabled={quantity >= displayStock}
              >
                +
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              onClick={handleAddToCart}
              disabled={displayStock === 0}
              className={`min-h-[44px] h-14 rounded-none border font-medium tracking-wide transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base px-3 sm:px-5 ${
                addedToCart
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--primary)] bg-white text-[var(--primary)] hover:bg-[var(--primary-light)]"
              }`}
            >
              {displayStock === 0 ? "Out of Stock" : addedToCart ? "Added to Cart" : "Add to Cart"}
            </button>
            <button
              onClick={handleBuyNow}
              disabled={displayStock === 0}
              className="min-h-[44px] h-14 rounded-none bg-[var(--primary)] font-medium tracking-wide text-white transition-colors hover:bg-[var(--primary-dark)] disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base px-3 sm:px-5"
            >
              {displayStock === 0 ? "Out of Stock" : "Buy Now"}
            </button>
          </div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={handleWhatsAppInquiry}
              disabled={!whatsappNumber}
              title={!whatsappNumber ? "Configure the WhatsApp number in Admin → Payment Methods" : undefined}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[#25D366] bg-[#25D366] px-3 text-sm font-semibold text-white transition-colors hover:bg-[#1ebe5d] disabled:cursor-not-allowed"
            >
              <svg aria-hidden="true" viewBox="0 0 32 32" className="h-6 w-6 shrink-0">
                <path fill="#fff" d="M16 2.5A13.4 13.4 0 0 0 4.5 22.8L2.7 29.5l6.9-1.8A13.4 13.4 0 1 0 16 2.5Z" />
                <path fill="#25D366" d="M22.1 19.1c-.3-.2-2-1-2.3-1.1-.3-.1-.5-.2-.7.2-.2.3-.8 1.1-1 1.3-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.8-1.8-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.3-.4.4-.6.1-.2 0-.4 0-.6-.1-.2-.7-1.7-1-2.3-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.4 3.7 5.8 5.1.8.3 1.4.5 1.8.6.8.2 1.5.2 2 .1.6-.1 2-.8 2.3-1.6.3-.8.3-1.4.2-1.6-.1-.2-.3-.3-.6-.5Z" />
              </svg>
              Order via WhatsApp
            </button>
            <WishlistButton productId={product.id} size="lg" showLabel={true} />
          </div>
          </div>
        </div>

      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={() => setIsModalOpen(false)}
        >
          <button
            onClick={() => setIsModalOpen(false)}
            className="absolute top-4 right-4 w-12 h-12 flex items-center justify-center text-white hover:bg-white/10 rounded-full transition-colors z-10"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          {galleryImages.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); handleThumbnailClick(selectedImage === 0 ? galleryImages.length - 1 : selectedImage - 1); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors z-10"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>

              <button
                onClick={(e) => { e.stopPropagation(); handleThumbnailClick(selectedImage === galleryImages.length - 1 ? 0 : selectedImage + 1); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors z-10"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </>
          )}

          <div 
            className="relative w-full h-full flex items-center justify-center p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={galleryImages[selectedImage] || "/lux-sofa-logo.webp"}
              alt={product.name}
              fill
              sizes="100vw"
              quality={90}
              className="object-contain"
            />
          </div>

          {galleryImages.length > 1 && (
            <>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                {galleryImages.map((img: string, index: number) => (
                  <button
                    key={index}
                    onClick={(e) => { e.stopPropagation(); handleThumbnailClick(index); }}
                    className="flex h-11 w-11 items-center justify-center"
                    aria-label={`View image ${index + 1}`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full transition-all ${
                        selectedImage === index ? "scale-125 bg-white" : "bg-white/30 hover:bg-white/50"
                      }`}
                    />
                  </button>
                ))}
              </div>

              <div className="absolute bottom-4 right-4 text-white text-sm z-10">
                {selectedImage + 1} / {galleryImages.length}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
