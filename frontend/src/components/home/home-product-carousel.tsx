"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Product } from "@/lib/products";
import { HomeProductCard } from "@/components/home/home-product-card";

export function ProductCarousel({
  products,
  title,
  eyebrow,
  description,
  href,
  linkLabel = "View All Products",
  variant = "slider",
  tone = "light",
  image,
  imageAspect = "aspect-[21/7]",
  id,
}: {
  products: Product[];
  title: string;
  eyebrow?: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  variant?: "slider" | "grid";
  tone?: "light" | "dim";
  image?: string;
  imageAspect?: string;
  id?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const key = id || generatedId;
  const headingId = `${key}-heading`;
  const trackId = `${key}-track`;
  const empty = products.length === 0;

  const scroll = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: "smooth" });
  };

  // Hide the arrow that would not move the track.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      setCanPrev(track.scrollLeft > 1);
      setCanNext(track.scrollLeft < max - 1);
    };

    update();
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [products.length, variant]);

  const band = tone === "dim" ? "bg-muted-surface" : "bg-white";

  return (
    <section id={id} aria-labelledby={headingId} className={`${band} common-box`}>
      <div className="sh-container">
        <div className="home-section-head">
          <div>
            {eyebrow ? <p className="sh-eyebrow text-[var(--primary)]">{eyebrow}</p> : null}
            <h2 id={headingId} className="sh-title">
              {title}
            </h2>
            {description ? (
              <p className="mt-2 max-w-[620px] text-[14px] leading-6 text-muted-ink">{description}</p>
            ) : null}
          </div>

          {href ? (
            <Link href={href} className="sh-pill">
              {linkLabel}
            </Link>
          ) : null}
        </div>

        {image ? (
          <div className={`relative w-full overflow-hidden bg-muted-surface ${imageAspect}`}>
            <Image src={image} alt="" fill sizes="100vw" loading="lazy" className="object-cover object-center" />
          </div>
        ) : null}

        {empty ? (
          <p className="border border-dashed border-[#dfdfdf] px-5 py-10 text-center text-[14px] text-muted-ink">
            This collection is being prepared. Please check back soon.
          </p>
        ) : variant === "grid" ? (
          <div className="grid grid-cols-2 gap-[var(--home-gap)] sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
              <HomeProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="relative">
            <div
              id={trackId}
              ref={trackRef}
              role="group"
              aria-label={title}
              tabIndex={0}
              className="flex snap-x snap-mandatory gap-[var(--home-gap)] overflow-x-auto scrollbar-hide pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              {products.map((product) => (
                <div
                  key={product.id}
                  className="home-slide snap-start"
                >
                  <HomeProductCard product={product} />
                </div>
              ))}
            </div>

            {/* Arrows sit on the image band (card media is square, so the overlay is a square too). */}
            <div className="home-slide-frame pointer-events-none absolute left-0 top-0 aspect-square">
              {canPrev ? (
                <button
                  type="button"
                  aria-label={`Previous ${title} products`}
                  aria-controls={trackId}
                  onClick={() => scroll(-1)}
                  className="pointer-events-auto absolute left-0 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--primary)] text-white transition-colors hover:bg-[var(--primary-dark)]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
              ) : null}
            </div>
            <div className="home-slide-frame pointer-events-none absolute right-0 top-0 aspect-square">
              {canNext ? (
                <button
                  type="button"
                  aria-label={`Next ${title} products`}
                  aria-controls={trackId}
                  onClick={() => scroll(1)}
                  className="pointer-events-auto absolute right-0 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--primary)] text-white transition-colors hover:bg-[var(--primary-dark)]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
