"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getApiUrl } from "@/lib/env";

const media = (file: string) =>
  `${getApiUrl()}/storage/uploads/media/2026/10/home/${file}.webp`;

const SLIDES = [
  {
    image: media("hero-1"),
    alt: "Modern sofa collection at Lux Sofa",
    href: "/category/sofa",
    title: ["Sofa made for", "everyday life"],
    subtitle: "Handcrafted comfort, designed to last.",
    cta: "Explore sofas",
  },
  {
    image: media("hero-2"),
    alt: "Handcrafted bedroom furniture at Lux Sofa",
    href: "/category/bed",
    title: ["A bedroom made", "for coming home"],
    subtitle: "Solid wood pieces with a softer side.",
    cta: "Shop bedrooms",
  },
  {
    image: media("hero-3"),
    alt: "Dining and living room furniture at Lux Sofa",
    href: "/shop",
    title: ["Dining and living", "in harmony"],
    subtitle: "Furniture that brings every room together.",
    cta: "Shop the collection",
  },
];

// Keep in sync with the duration-700 class on the track.
const DURATION = 700;

// Clones of the last and first slide let the track wrap without a visible jump.
const TRACK = [
  { ...SLIDES[SLIDES.length - 1], clone: true },
  ...SLIDES.map((slide) => ({ ...slide, clone: false })),
  { ...SLIDES[0], clone: true },
];
const FIRST = 1;
const LAST = TRACK.length - 2;
const CLONE_LAST = 0;
const CLONE_FIRST = TRACK.length - 1;

export function HomeHero() {
  const [pos, setPos] = useState(FIRST);
  const [snap, setSnap] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setPos((p) => Math.min(CLONE_FIRST, p + 1)), 3000);
    return () => clearInterval(t);
  }, [paused]);

  // Landed on a clone: once the slide finishes, jump onto the real slide with no animation.
  useEffect(() => {
    if (pos !== CLONE_FIRST && pos !== CLONE_LAST) return;
    const t = setTimeout(() => {
      setSnap(true);
      setPos(pos === CLONE_FIRST ? FIRST : LAST);
    }, DURATION);
    return () => clearTimeout(t);
  }, [pos]);

  useEffect(() => {
    if (!snap) return;
    const id = requestAnimationFrame(() => setSnap(false));
    return () => cancelAnimationFrame(id);
  }, [snap]);

  const go = (dir: 1 | -1) =>
    setPos((p) => Math.min(CLONE_FIRST, Math.max(CLONE_LAST, p + dir)));

  return (
    <section className="homepage__banner" aria-label="Featured collections">
      <h1 className="sr-only">Sofas built for everyday life</h1>
      <div className="sh-container">
        <div
          className="sh-banner group"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="relative h-[280px] w-full overflow-hidden md:h-auto md:aspect-[1400/600]">
            {/* Track slides right-to-left: each slide is full width, track shifts by -pos * 100% */}
            <div
              className={`flex h-full ${
                snap
                  ? "transition-none"
                  : "transition-transform duration-700 ease-out motion-reduce:transition-none"
              }`}
              style={{ transform: `translateX(-${pos * 100}%)` }}
            >
              {TRACK.map((slide, i) => {
                const active = pos === i;
                return (
                  <div
                    key={`${slide.href}-${i}`}
                    className="relative h-full w-full shrink-0"
                    aria-hidden={slide.clone || !active}
                  >
                    <Link
                      href={slide.href}
                      className={`absolute inset-0 ${active ? "" : "pointer-events-none"}`}
                      tabIndex={active ? 0 : -1}
                    >
                      <Image
                        src={slide.image}
                        alt={slide.alt}
                        fill
                        priority={i === FIRST}
                        loading={i === FIRST ? undefined : "eager"}
                        sizes="(max-width: 768px) 100vw, 1400px"
                        className="object-cover"
                      />
                      <span className="absolute inset-0 -translate-y-4 bg-gradient-to-r from-black/60 via-black/25 to-transparent" aria-hidden />
                      <span className="absolute bottom-6 left-4 right-4 text-white md:bottom-14 md:left-12 md:right-auto md:max-w-[520px]">
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-white/80">
                          Lux Sofa
                        </span>
                        <span className="mt-3 block font-[family-name:var(--font-display)] text-[22px] font-extrabold uppercase leading-tight tracking-[0.04em] xs:text-[26px] md:text-[42px]">
                          {slide.title.map((line) => <span key={line} className="block whitespace-nowrap">{line}</span>)}
                        </span>
                        <span className="mt-3 block text-[14px] leading-6 text-white/85 md:text-[16px]">
                          {slide.subtitle}
                        </span>
                        <span className="mt-5 inline-flex items-center gap-2 border-b border-white pb-1 text-[12px] font-semibold uppercase tracking-[0.16em]">
                          {slide.cta} <span aria-hidden>→</span>
                        </span>
                      </span>
                    </Link>
                  </div>
                );
              })}
            </div>

            {/* Arrows fade in on hover */}
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 rotate-90 items-center justify-center rounded-full bg-black/60 text-white opacity-70 transition-opacity duration-300 hover:opacity-100 md:opacity-0 md:group-hover:opacity-70"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next slide"
              className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 -rotate-90 items-center justify-center rounded-full bg-black/60 text-white opacity-70 transition-opacity duration-300 hover:opacity-100 md:opacity-0 md:group-hover:opacity-70"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
