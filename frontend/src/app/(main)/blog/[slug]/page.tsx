import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { getApiUrl } from "@/lib/env";
import { jsonLdScript, metaDescription, SITE_URL } from "@/lib/seo";
import { articleDate, tableOfContents, type BlogPost } from "@/lib/blog";

const API_URL = getApiUrl();

async function getJson<T>(path: string, revalidate = 3600): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
    if (!res.ok) return null;
    return res.json() as Promise<T>;
  } catch {
    return null;
  }
}

interface BlogResponse {
  post: BlogPost;
  related?: BlogPost[];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Record<string, unknown>> {
  const { slug } = await params;
  const data = await getJson<BlogResponse>(`/api/blog/${encodeURIComponent(slug)}`);
  const post = data?.post;
  if (!post) return { title: "Article not found | Lux Sofa" };

  const title = post.seo_title || `${post.title} | Lux Sofa`;
  const description =
    post.seo_description || metaDescription(post.excerpt || post.content || "", post.title);
  const image = post.seo_og_image || post.featured_image;
  const robots = post.seo_robots || "index,follow";

  return {
    title,
    description,
    alternates: { canonical: post.seo_canonical || `/blog/${slug}` },
    robots: {
      index: !robots.includes("noindex"),
      follow: !robots.includes("nofollow"),
    },
    openGraph: {
      title: post.seo_og_title || title,
      description: post.seo_og_description || description,
      type: "article",
      url: `${SITE_URL}/blog/${post.slug}`,
      publishedTime: post.published_at || undefined,
      modifiedTime: post.updated_at || undefined,
      images: image ? [{ url: image, alt: post.title }] : undefined,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const path = `/api/blog/${encodeURIComponent(slug)}`;

  const data = await getJson<BlogResponse>(path);

  if (!data?.post) notFound();

  const post = data.post;
  const content = post.content || "";
  const toc = tableOfContents(content);
  const related = (data.related || [])
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, 3);
  const description =
    post.seo_description || metaDescription(post.excerpt || content, post.title);
  const minutes = post.reading_time || Math.max(1, Math.ceil(content.replace(/<[^>]*>/g, "").split(/\s+/).length / 200));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description,
      url: `${SITE_URL}/blog/${post.slug}`,
      image: post.featured_image || undefined,
      datePublished: post.published_at || undefined,
      dateModified: post.updated_at || undefined,
      author: { "@type": "Organization", name: "Lux Sofa" },
      publisher: { "@type": "Organization", name: "Lux Sofa" },
      keywords: post.seo_keywords || undefined,
      mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "The Furniture Journal", item: `${SITE_URL}/blog` },
        ...(post.category
          ? [{ "@type": "ListItem", position: 3, name: post.category, item: `${SITE_URL}/blog?category=${encodeURIComponent(post.category)}` }]
          : []),
        { "@type": "ListItem", position: post.category ? 4 : 3, name: post.title },
      ],
    },
  ];

  return (
    <main className="flex-1 bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />

      <Container className="py-8 md:py-12">
        <nav aria-label="Breadcrumb" className="text-xs text-neutral-500">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-[var(--primary)]">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/blog" className="hover:text-[var(--primary)]">The Furniture Journal</Link></li>
            {post.category && (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={`/blog?category=${encodeURIComponent(post.category)}`} className="hover:text-[var(--primary)]">
                    {post.category}
                  </Link>
                </li>
              </>
            )}
          </ol>
        </nav>

        <article className="mx-auto mt-10 max-w-[900px]">
          {post.category && (
            <p className="text-[11px] tracking-[0.3em] uppercase text-[var(--primary)]">
              {post.category}
            </p>
          )}
          <h1 className="mt-4 text-3xl md:text-5xl font-semibold leading-[1.12] tracking-tight text-neutral-950">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-6 max-w-[720px] text-base md:text-lg leading-8 text-neutral-600">
              {post.excerpt}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-500">
            <span>Published {articleDate(post.published_at)}</span>
            {post.updated_at && <span>· Updated {articleDate(post.updated_at)}</span>}
            <span>· {minutes} min read</span>
          </div>

          {post.featured_image && (
            <div className="relative mt-8 aspect-[16/9] overflow-hidden bg-neutral-100 md:mt-10">
              <Image
                src={post.featured_image}
                alt={post.title}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 900px"
                className="object-cover"
              />
            </div>
          )}

          <div className="mt-12 grid gap-12 md:grid-cols-[200px_minmax(0,1fr)] md:gap-14">
            {toc.length > 0 && (
              <aside className="md:sticky md:top-8 md:self-start">
                <h2 className="text-xs tracking-[0.2em] uppercase text-neutral-500">In this guide</h2>
                <nav className="mt-4">
                  <ol className="space-y-2 border-l border-neutral-200">
                    {toc.map((item) => (
                      <li key={item.id} className={item.level === 3 ? "pl-6" : "pl-4"}>
                        <a
                          href={`#${item.id}`}
                          className="block text-sm leading-6 text-neutral-600 hover:text-[var(--primary)]"
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </aside>
            )}

            <div className="min-w-0 max-w-[720px]">
              <RichTextContent html={content} className="blog-content" />
              <style dangerouslySetInnerHTML={{ __html: `
                .blog-content.blog-content p,
                .blog-content.blog-content li { font-size: 16px; line-height: 1.8; color: #3f3f46; }
                .blog-content.blog-content h2 { font-size: 26px; line-height: 1.3; margin-top: 40px; margin-bottom: 20px; font-weight: 600; letter-spacing: -0.02em; color: #0a0a0a; scroll-margin-top: 24px; }
                .blog-content.blog-content h3 { font-size: 20px; line-height: 1.4; margin-top: 32px; margin-bottom: 16px; font-weight: 600; color: #0a0a0a; scroll-margin-top: 24px; }
                .blog-content.blog-content a { color: var(--primary); text-decoration: underline; text-underline-offset: 3px; }
                .blog-content.blog-content ul { margin: 0 0 24px; }
              ` }} />

              <div className="mt-12 border-y border-neutral-200 py-8">
                <p className="text-xs tracking-[0.2em] uppercase text-neutral-500">Keep exploring</p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <Link href="/category/sofa" className="border border-neutral-900 bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--primary)] hover:border-[var(--primary)]">
                    Explore Sofas
                  </Link>
                  <Link href="/contact" className="border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-900 hover:border-[var(--primary)] hover:text-[var(--primary)]">
                    Customize Your Sofa
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </article>

        {related.length > 0 && (
          <section className="mx-auto mt-16 max-w-[1100px] border-t border-neutral-200 pt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] tracking-[0.25em] uppercase text-neutral-500">From the journal</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950">Related guides</h2>
              </div>
              <Link href="/blog" className="text-sm font-medium text-[var(--primary)]">
                All articles →
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link key={item.id} href={`/blog/${item.slug}`} className="group">
                  <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
                    {item.featured_image && (
                      <Image
                        src={item.featured_image}
                        alt={item.title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                  {item.category && (
                    <p className="mt-4 text-[11px] uppercase tracking-[0.15em] text-[var(--primary)]">
                      {item.category}
                    </p>
                  )}
                  <h3 className="mt-2 text-base font-semibold leading-6 text-neutral-950 group-hover:text-[var(--primary)]">
                    {item.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
}
