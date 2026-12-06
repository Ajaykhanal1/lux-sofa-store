import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/container";
import { CategoryIcon } from "@/components/ui/category-icon";
import { getApiUrl } from "@/lib/env";

export const metadata = {
  title: "Categories | Lux Sofa",
  description:
    "Shop by category at Lux Sofa — sofas, beds, wardrobes, dining tables and TV showcases in Nepal.",
  alternates: { canonical: "/categories" },
};

export const revalidate = 300;

interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
  position: number;
  image?: string;
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${getApiUrl()}/api/categories`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function CategoriesPage() {
  const categories = await getCategories();
  const parents = categories
    .filter((c) => !c.parent_id && c.slug !== 'electronics')
    .sort((a, b) => a.position - b.position);
  const flat = parents.filter((parent) => !categories.some((c) => c.parent_id === parent.id));

  return (
    <main className="flex-1 pt-[20px] md:pt-[40px] bg-white md:bg-muted-surface">
      <Container className="max-w-none mx-0 px-0 md:max-w-[1300px] md:mx-auto md:px-4 lg:px-6">
        <div className="bg-white py-4 px-4 md:px-6 md:py-[40px] mb-[10px]">
          <div className="space-y-10">
            {flat.length > 0 && (
              <section>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
                  {flat.map((parent) => (
                    <Link
                      key={parent.id}
                      href={`/category/${parent.slug}`}
                      className="group flex flex-col gap-2 p-3 rounded-xl border border-[var(--border)] hover:border-black/30 hover:shadow-sm transition-all"
                    >
                      <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-[var(--secondary)]/10">
                        {parent.image && (
                          <Image
                            src={encodeURI(parent.image)}
                            alt={parent.name}
                            fill
                            sizes="(max-width: 640px) 50vw, 20vw"
                            loading="lazy"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <span className="text-xs md:text-sm font-medium text-neutral-800 text-center group-hover:text-black transition-colors">
                        {parent.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            {parents.map((parent) => {
              const subs = categories
                .filter((c) => c.parent_id === parent.id)
                .sort((a, b) => a.position - b.position);
              if (subs.length === 0) return null;

              return (
                <section key={parent.id}>
                  <Link href={`/category/${parent.slug}`} className="group block mb-2">
                    <div className="flex items-center gap-3 md:gap-4 mb-5">
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-[var(--primary)]">
                        {parent.image && (
                          <Image
                            src={encodeURI(parent.image)}
                            alt={parent.name}
                            fill
                            sizes="56px"
                            loading="lazy"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <h2 className="text-base md:text-2xl font-bold text-black leading-snug group-hover:text-[var(--primary)] transition-colors">
                          {parent.name}
                        </h2>
                        <p className="text-[11px] md:text-xs text-neutral-500 mt-0.5">
                          {subs.length} {subs.length === 1 ? "subcategory" : "subcategories"}
                        </p>
                      </div>
                    </div>
                  </Link>

                  <div className="border-t border-[var(--border)] mb-4" />

                  <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2 md:gap-3">
                    {subs.map((sub) => (
                      <Link
                        key={sub.id}
                        href={`/category/${sub.slug}`}
                        className="group flex flex-col items-center gap-2 p-3 rounded-xl border border-[var(--border)] hover:border-black/30 hover:shadow-sm transition-all"
                      >
                        <CategoryIcon name={sub.name} className="bg-[var(--secondary)]/10 text-[var(--secondary)]" />
                        <span className="text-[11px] md:text-xs text-neutral-700 text-center leading-tight line-clamp-2 group-hover:text-black transition-colors">
                          {sub.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </Container>
    </main>
  );
}