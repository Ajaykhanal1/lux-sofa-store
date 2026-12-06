import { getApiUrl } from "@/lib/env";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/container";
import { BLOG_CATEGORIES, articleDate, type BlogPost } from "@/lib/blog";

export const metadata = {
  title: "The Furniture Journal | Lux Sofa",
  description:
    "Ideas, inspiration and practical guides for choosing sofas and furniture for homes in Nepal.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "The Furniture Journal | Lux Sofa",
    description:
      "Ideas, inspiration and practical guides for choosing sofas and furniture for homes in Nepal.",
    type: "website",
    url: "/blog",
  },
};

const API_URL = getApiUrl();
const FEATURED_SLUG = "sofa-price-in-nepal-complete-buying-guide";

interface BlogResponse {
  data: BlogPost[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

async function getPosts(page: number, search?: string, category?: string): Promise<BlogResponse> {
  const empty: BlogResponse = { data: [], current_page: 1, last_page: 1, per_page: 12, total: 0 };
  try {
    const params = new URLSearchParams({ page: String(page), per_page: "12" });
    if (search) params.set("search", search);
    if (category) params.set("category", category);

    const res = await fetch(`${API_URL}/api/blog?${params}`, { cache: "no-store" });
    if (!res.ok) return empty;
    return res.json();
  } catch {
    return empty;
  }
}

function pageHref(page: number, search: string, category: string): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string; category?: string }>;
}) {
  const params = await searchParams;
  const requestedPage = Number.parseInt(params.page || "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const search = (params.search || "").trim();
  const category = (params.category || "").trim();
  const unfiltered = !search && !category && page === 1;

  const postsData = await getPosts(page, search || undefined, category || undefined);
  const posts = postsData.data;
  const featured = unfiltered
    ? posts.find((post) => post.slug === FEATURED_SLUG) || posts[0]
    : undefined;
  const articles = featured ? posts.filter((post) => post.id !== featured.id) : posts;
  const popular = [...posts].sort((a, b) => b.views - a.views).slice(0, 4);

  return (
    <main className="flex-1 bg-[#ffffff]">
      {/* Editorial hero */}
      <section className="relative isolate overflow-hidden bg-neutral-950">
        {posts[0]?.featured_image && (
          <Image
            src={posts[0].featured_image}
            alt="A styled living room with a Lux Sofa sofa"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-35"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
        <Container className="relative py-16 md:py-24">
          <p className="text-[11px] tracking-[0.35em] uppercase text-white/70">
            Lux Sofa &amp; Furniture · Guides &amp; Ideas
          </p>
          <h1 className="mt-4 text-4xl md:text-6xl font-semibold tracking-tight text-white">
            The Furniture Journal
          </h1>
          <p className="mt-5 max-w-2xl text-sm md:text-base leading-7 text-white/75">
            Ideas, inspiration and practical guides for choosing the perfect furniture for your home.
          </p>
        </Container>
      </section>

      <Container className="py-10 md:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14 items-start">
          <div className="min-w-0">
            {featured && (
              <section className="mb-12">
                <p className="text-[11px] tracking-[0.3em] uppercase text-[var(--primary)]">
                  Featured guide
                </p>
                <Link
                  href={`/blog/${featured.slug}`}
                  className="group mt-4 grid gap-6 border-b border-neutral-200 pb-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] sm:items-center sm:gap-10"
                >
                  <div className="order-2 sm:order-1">
                    {featured.category && (
                      <span className="text-xs font-medium text-[var(--primary)]">
                        {featured.category}
                      </span>
                    )}
                    <h2 className="mt-3 text-2xl md:text-4xl font-semibold leading-tight tracking-tight text-neutral-950 group-hover:text-[var(--primary)] transition-colors">
                      {featured.title}
                    </h2>
                    {featured.excerpt && (
                      <p className="mt-4 text-sm md:text-base leading-7 text-neutral-600">
                        {featured.excerpt}
                      </p>
                    )}
                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-500">
                      <span>{articleDate(featured.published_at)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{featured.reading_time || 1} min read</span>
                    </div>
                    <span className="mt-6 inline-block text-sm font-medium text-neutral-900 border-b border-neutral-900 pb-1 group-hover:border-[var(--primary)] group-hover:text-[var(--primary)] transition-colors">
                      Read article
                    </span>
                  </div>
                  <div className="order-1 sm:order-2 relative aspect-[16/10] overflow-hidden bg-neutral-200">
                    {featured.featured_image && (
                      <Image
                        src={featured.featured_image}
                        alt={featured.title}
                        fill
                        priority
                        sizes="(max-width: 640px) 100vw, 55vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                </Link>
              </section>
            )}

            {(search || category) && (
              <div className="mb-8 border-b border-neutral-200 pb-6">
                <p className="text-xs tracking-[0.2em] uppercase text-neutral-500">
                  {postsData.total} {postsData.total === 1 ? "article" : "articles"}
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-neutral-950">
                  {search ? `Results for “${search}”` : category}
                </h2>
              </div>
            )}

            {articles.length === 0 ? (
              <div className="border border-neutral-200 bg-white py-16 text-center">
                <p className="text-neutral-500">No articles found.</p>
                <Link href="/blog" className="mt-4 inline-block text-sm font-medium text-[var(--primary)]">
                  View all articles
                </Link>
              </div>
            ) : (
              <div>
                {articles.map((post, index) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group grid grid-cols-1 gap-5 border-b border-neutral-200 py-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,42%)] sm:gap-8 sm:py-10"
                  >
                    <div className="order-2 min-w-0 sm:order-1">
                      <p className="text-[11px] tracking-[0.2em] uppercase text-neutral-400">
                        {String(index + 1).padStart(2, "0")}
                        {post.category ? ` — ${post.category}` : ""}
                      </p>
                      <h3 className="mt-3 text-xl md:text-2xl font-semibold leading-snug tracking-tight text-neutral-950 group-hover:text-[var(--primary)] transition-colors">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="mt-3 text-sm leading-7 text-neutral-600 line-clamp-3">
                          {post.excerpt}
                        </p>
                      )}
                      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
                        <span>{articleDate(post.published_at)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.reading_time || 1} min read</span>
                      </div>
                      <span className="mt-5 inline-block text-sm font-medium text-neutral-900 group-hover:text-[var(--primary)] transition-colors">
                        Read article →
                      </span>
                    </div>
                    <div className="order-1 sm:order-2 relative aspect-[16/10] overflow-hidden bg-neutral-200">
                      {post.featured_image && (
                        <Image
                          src={post.featured_image}
                          alt={post.title}
                          fill
                          loading="lazy"
                          sizes="(max-width: 640px) 100vw, 30vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {postsData.last_page > 1 && (
              <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Blog pagination">
                <Link
                  href={pageHref(page - 1, search, category)}
                  aria-disabled={page <= 1}
                  className={`px-4 py-2 text-sm border border-neutral-200 ${page <= 1 ? "pointer-events-none opacity-40" : "hover:bg-white"}`}
                >
                  Previous
                </Link>
                {Array.from({ length: postsData.last_page }, (_, i) => i + 1).map((p) => (
                  <Link
                    key={p}
                    href={pageHref(p, search, category)}
                    aria-current={p === page ? "page" : undefined}
                    className={`h-10 w-10 flex items-center justify-center text-sm border ${
                      p === page
                        ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                        : "border-neutral-200 hover:bg-white"
                    }`}
                  >
                    {p}
                  </Link>
                ))}
                <Link
                  href={pageHref(page + 1, search, category)}
                  aria-disabled={page >= postsData.last_page}
                  className={`px-4 py-2 text-sm border border-neutral-200 ${page >= postsData.last_page ? "pointer-events-none opacity-40" : "hover:bg-white"}`}
                >
                  Next
                </Link>
              </nav>
            )}
          </div>

          {/* Editorial sidebar */}
          <aside className="space-y-8 lg:sticky lg:top-8 lg:self-start">
            <form action="/blog" method="get" className="border border-neutral-200 bg-white p-5">
              <label htmlFor="blog-search" className="text-xs tracking-[0.2em] uppercase text-neutral-500">
                Search articles
              </label>
              <div className="mt-3 flex">
                <input
                  id="blog-search"
                  type="search"
                  name="search"
                  defaultValue={search}
                  placeholder="Sofa fabric, price, design…"
                  className="min-w-0 flex-1 border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
                />
                <button
                  type="submit"
                  className="border border-neutral-900 bg-neutral-900 px-4 text-xs font-medium text-white hover:bg-[var(--primary)] hover:border-[var(--primary)]"
                >
                  Search
                </button>
              </div>
            </form>

            <div className="border border-neutral-200 bg-white p-5">
              <h2 className="text-xs tracking-[0.2em] uppercase text-neutral-500">Categories</h2>
              <ul className="mt-4 space-y-2">
                <li>
                  <Link href="/blog" className={`text-sm hover:text-[var(--primary)] ${!category ? "font-medium text-[var(--primary)]" : "text-neutral-700"}`}>
                    All articles
                  </Link>
                </li>
                {BLOG_CATEGORIES.map((item) => (
                  <li key={item}>
                    <Link
                      href={`/blog?category=${encodeURIComponent(item)}`}
                      className={`text-sm hover:text-[var(--primary)] ${category === item ? "font-medium text-[var(--primary)]" : "text-neutral-700"}`}
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {popular.length > 0 && (
              <div className="border border-neutral-200 bg-white p-5">
                <h2 className="text-xs tracking-[0.2em] uppercase text-neutral-500">Popular articles</h2>
                <ol className="mt-4 space-y-4">
                  {popular.map((post, index) => (
                    <li key={post.id} className="flex gap-3">
                      <span className="text-xs font-medium text-neutral-300">{String(index + 1).padStart(2, "0")}</span>
                      <Link href={`/blog/${post.slug}`} className="text-sm leading-6 text-neutral-800 hover:text-[var(--primary)]">
                        {post.title}
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="bg-neutral-950 p-6 text-white">
              <p className="text-[11px] tracking-[0.25em] uppercase text-white/60">Made for your room</p>
              <h2 className="mt-3 text-xl font-semibold">Looking for a Custom Sofa?</h2>
              <p className="mt-3 text-sm leading-6 text-white/70">
                Tell us your measurements and preferred fabric, and we will help you plan a sofa that fits.
              </p>
              <Link
                href="/contact"
                className="mt-5 inline-block bg-white px-5 py-2.5 text-sm font-medium text-neutral-950 hover:bg-[var(--primary)] hover:text-white transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </aside>
        </div>
      </Container>
    </main>
  );
}
