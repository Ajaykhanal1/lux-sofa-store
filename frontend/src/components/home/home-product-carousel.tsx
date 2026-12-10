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
  tone = "light",
  image,
  imageAspect = "aspect-[21/7]",
  id,
  arrows = false,
}: {
  products: Product[];
  title: string;
  eyebrow?: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  tone?: "light" | "dim";
  image?: string;
  imageAspect?: string;
  id?: string;
  arrows?: boolean;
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
  }, [products.length]);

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
              <p className="mt-0 max-w-[620px] text-[14px] leading-6 text-muted-ink">{description}</p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {href ? (
              <Link href={href} className="sh-pill">
                {linkLabel}
              </Link>
            ) : null}
            {arrows && !empty ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label={`Previous ${title} products`}
                  aria-controls={trackId}
                  onClick={() => scroll(-1)}
                  disabled={!canPrev}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-800 transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={`Next ${title} products`}
                  aria-controls={trackId}
                  onClick={() => scroll(1)}
                  disabled={!canNext}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-800 transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </div>
            ) : null}
          </div>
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

          </div>
        )}
      </div>
    </section>
  );
}
