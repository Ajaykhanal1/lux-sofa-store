import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { getApiUrl } from "@/lib/env";
import { metaDescription, SITE_URL } from "@/lib/seo";
import { articleDate, tableOfContents } from "@/lib/blog";

const API_URL = getApiUrl();

interface PageData {
  id: number;
  title: string;
  slug: string;
  content: string;
  use_breadcrumb: boolean;
  banner_heading: string | null;
  banner_image: string | null;
  status: string;
  updated_at?: string;
  seo_title?: string | null;
  seo_description?: string | null;
  seo_canonical?: string | null;
  seo_robots?: string | null;
}

async function getPage(slug: string): Promise<PageData | null> {
  try {
    const res = await fetch(`${API_URL}/api/pages/${encodeURIComponent(slug)}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Record<string, unknown>> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page || page.status !== "published") return {};
  const title = page.seo_title || `${page.title} | Lux Sofa`;
  const description = page.seo_description || metaDescription(page.content || "", page.title);
  const robots = page.seo_robots || "index,follow";
  return {
    title,
    description,
    alternates: { canonical: page.seo_canonical || `/${slug}` },
    robots: { index: !robots.includes("noindex"), follow: !robots.includes("nofollow") },
    openGraph: {
      title,
      description,
      type: "website",
      url: `${SITE_URL}/${slug}`,
      images: page.banner_image ? [{ url: page.banner_image, alt: page.title }] : undefined,
    },
  };
}

export default async function PublicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPage(slug);

  if (!page || page.status !== "published") {
    notFound();
  }

  const heading = page.banner_heading || page.title;
  const content = page.content || "";
  const toc = tableOfContents(content);

  return (
    <main className="flex-1 bg-[#faf8f3]">
      <section className="relative isolate flex min-h-[180px] items-center justify-center overflow-hidden bg-[#13251d] py-8 md:min-h-[240px]">
        {page.banner_image ? (
          <>
            <Image
              src={page.banner_image}
              alt={heading}
              fill
              sizes="100vw"
              priority
              quality={75}
              className="object-cover opacity-50"
            />
            <div className="absolute inset-0 bg-[#13251d]/60" />
          </>
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(135deg, #13251d, #29402f)" }}
          />
        )}
        <div className="relative mx-auto max-w-5xl px-4 text-center">
          <p className="text-[11px] tracking-[0.28em] uppercase text-[var(--primary-light)]">Lux Sofa &amp; Furniture</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white md:text-[42px]">
            {heading}
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pb-20 pt-8">
        <nav aria-label="Breadcrumb" className="text-xs text-[#77766e]">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-[var(--primary)]">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-[#1b1b19]">{page.title}</li>
          </ol>
        </nav>

        <div className="mt-8 border-b border-[#ded9cd] pb-6">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--secondary)]">Customer information</p>
          {page.updated_at && (
            <p className="mt-2 text-xs text-[#77766e]">Last updated {articleDate(page.updated_at)}</p>
          )}
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
          {toc.length > 0 && (
            <aside className="lg:sticky lg:top-8 lg:self-start">
              <h2 className="text-[11px] tracking-[0.2em] uppercase text-[#77766e]">On this page</h2>
              <nav className="mt-4">
                <ol className="space-y-2 border-l border-[#ded9cd]">
                  {toc.map((item) => (
                    <li key={item.id} className="pl-4">
                      <a
                        href={`#${item.id}`}
                        className="block text-[13px] leading-6 text-[#57574f] hover:text-[var(--primary)]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
          )}

          <article className="min-w-0 max-w-[760px]">
            <RichTextContent html={content} className="policy-content" />
            <style dangerouslySetInnerHTML={{ __html: `
              .policy-content.policy-content > p:first-child { font-size: 17px; line-height: 1.8; color: #45453f; }
              .policy-content.policy-content p,
              .policy-content.policy-content li { font-size: 15px; line-height: 1.85; color: #57574f; }
              .policy-content.policy-content h2 { font-size: 21px; line-height: 1.4; margin-top: 36px; margin-bottom: 14px; font-weight: 600; color: #1b1b19; scroll-margin-top: 24px; }
              .policy-content.policy-content h3 { font-size: 17px; margin-top: 28px; margin-bottom: 12px; font-weight: 600; color: #1b1b19; }
              .policy-content.policy-content a { color: var(--primary); text-decoration: underline; text-underline-offset: 3px; }
              .policy-content.policy-content ul { margin: 0 0 20px; }
            ` }} />
          </article>
        </div>

        <div className="mt-16 border-t border-[#ded9cd] pt-8 text-sm text-[#57574f]">
          <p className="font-medium text-[#1b1b19]">Still need help?</p>
          <p className="mt-2">
            Call <a className="text-[var(--primary)] underline" href="tel:+9779851095923">9851095923</a> or{" "}
            <a className="text-[var(--primary)] underline" href="tel:+9779802095923">9802095923</a>, email{" "}
            <a className="text-[var(--primary)] underline" href="mailto:luxsofaandfurniture@gmail.com">luxsofaandfurniture@gmail.com</a>,
            or use our <Link className="text-[var(--primary)] underline" href="/contact">contact form</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
