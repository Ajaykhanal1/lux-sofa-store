import Image from "next/image";
import Link from "next/link";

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
  if (!categories.length) return null;

  // Show four tiles, picked at random so the row mixes different categories.
  const picks = [...categories].sort(() => Math.random() - 0.5).slice(0, 4);

  return (
    <section aria-labelledby="home-categories-heading" className="common-box bg-white">
      <div className="sh-container">
        <div className="home-section-head">
          <h2 id="home-categories-heading" className="sh-title">
            Categories
          </h2>
          <Link href="/categories" className="sh-pill">
            View All Categories
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-[var(--home-gap)] sm:grid-cols-4">
          {picks.map((category) => (
            <Link
              key={category.id}
              href={`/category/${category.slug}`}
              className="group flex flex-col items-center text-center"
            >
              <span className="relative mx-auto block aspect-square w-full max-w-[180px] overflow-hidden rounded-[5px] bg-muted-surface">
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    loading="lazy"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                ) : null}
              </span>
              <h3 className="mt-4 text-[15px] font-bold uppercase tracking-[0.05em] text-black transition-colors group-hover:text-[var(--primary)] lg:text-[17px]">
                {category.name}
              </h3>
              <p className="mt-1 text-[14px] text-muted-ink">{category.products_count ?? 0}+</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
