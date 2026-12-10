"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export interface HomeCategory {
  id: number;
  name: string;
  slug: string;
  parent_id?: number | null;
  image?: string | null;
  products_count?: number;
}

/** Round category tiles with the product count underneath. */
export function HomeCategories({ categories }: { categories: HomeCategory[] }) {
  const [expanded, setExpanded] = useState(false);
  if (!categories.length) return null;

  return (
    <section aria-labelledby="home-categories-heading" className="home-categories common-box bg-white">
      <div className="sh-container">
        <div className="home-section-head">
          <h2 id="home-categories-heading" className="sh-title">
            Categories
          </h2>
          <button
            type="button"
            className="sh-pill"
            aria-expanded={expanded}
            aria-controls="home-categories-grid"
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "Show Less" : "View All Categories"}
          </button>
        </div>

        <div
          id="home-categories-grid"
          className="grid grid-cols-2 gap-[var(--home-gap)] sm:grid-cols-3 lg:grid-cols-5"
        >
          {categories.map((category, index) => {
            const visibility = expanded
              ? ""
              : index >= 5
                ? "hidden"
                : index >= 3
                  ? "hidden lg:block"
                  : index >= 2
                    ? "hidden sm:block"
                    : "";
            return (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className={`group flex flex-col items-start text-left ${visibility}`}
              >
                <span className="relative block aspect-square w-full max-w-[180px] overflow-hidden rounded-[5px] bg-muted-surface">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      loading="lazy"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : null}
                </span>
                <h3 className="mt-4 text-[14px] font-bold uppercase tracking-[0.05em] text-black transition-colors group-hover:text-[var(--primary)] lg:text-[15px]">
                  {category.name}
                </h3>
                <p className="mt-1 text-[14px] text-muted-ink">{category.products_count ?? 0}+</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
