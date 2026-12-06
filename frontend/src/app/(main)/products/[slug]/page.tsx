import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import ProductDetailPage from "./product-detail-client";
import { Container } from "@/components/ui/container";
import { ProductCard } from "@/components/ui/product-card";
import { ReviewsSection } from "@/components/ui/reviews-section";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { sanitizeRichText } from "@/lib/rich-text";
import { getApiUrl } from "@/lib/env";
import { metaDescription, metaTitle, jsonLdScript, SITE_URL } from "@/lib/seo";
import type { Product } from "@/lib/products";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const params: { slug: string }[] = [];
  let page = 1;
  while (true) {
    const batch = await getJson<{ data?: Product[] }>(`/api/products?status=active&per_page=100&page=${page}`);
    const items = batch?.data;
    if (!Array.isArray(items) || items.length === 0) break;
    params.push(...items.filter((p) => p.slug).map((p) => ({ slug: p.slug as string })));
    page++;
  }
  return params;
}

const API_URL = getApiUrl();

const getJson = cache(async <T,>(path: string): Promise<T | null> => {
  try {
    const res = await fetch(`${API_URL}${path}`);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getJson<Product>(`/api/products/${encodeURIComponent(slug)}`);
  if (!product) return { title: "Product not found | Lux Sofa" };
  const title = metaTitle(product.name, "Lux Sofa");
  return {
    title,
    description: metaDescription(
      product.short_description || product.description || "",
      `Buy ${product.name} at Lux Sofa`
    ),
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      title,
      description: metaDescription(
        product.short_description || product.description || "",
        `Buy ${product.name} at Lux Sofa`
      ),
      type: "website",
      url: `/products/${slug}`,
    },
  };
}

function shortDescriptionHtml(product: Product): string {
  const desc = product?.description || "";
  if (!desc) return "";
  if (/<[a-z][\s\S]*>/i.test(desc)) return desc.replace(/<ul>/g, '<ul class="list-disc pl-6">').replace(/<ol>/g, '<ol class="list-decimal pl-6">');
  return `<p>${desc}</p>`;
}

function DescriptionSection({ product }: { product: Product }) {
  return (
    <div className="bg-white py-4 px-0 md:px-6 mb-[10px]">
      <h3 className="text-sm md:text-base font-medium text-black uppercase tracking-wide mb-3 pb-3 border-b border-neutral-200">Description</h3>
      {product.long_description ? (
        <RichTextContent html={product.long_description} wideImages />
      ) : (
        <p className="text-sm text-neutral-500 py-4">No description available.</p>
      )}
    </div>
  );
}

function RelatedSection({ products }: { products: Product[] }) {
  return (
    <Container className="max-w-none mx-0 px-0 md:max-w-[1300px] md:mx-auto md:px-4 lg:px-6">
      <div className="bg-white py-4 px-0 md:p-6 mb-[10px]">
        <div className="flex items-end justify-between mb-4">
          <h2 className="text-sm md:text-base font-medium text-black uppercase tracking-wide pb-3 border-b border-neutral-200">Related Products</h2>
        </div>
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2">
          {products.map((relatedProduct: Product) => (
            <div key={relatedProduct.id} className="snap-start flex-shrink-0 w-[45%] sm:w-[30%] md:w-[23%]">
              <ProductCard product={relatedProduct} />
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}

async function RelatedProducts({ slug }: { slug: string }) {
  const related = await getJson<Product[]>(`/api/products/${encodeURIComponent(slug)}/related`);
  const relatedProducts = Array.isArray(related) ? related : [];
  if (relatedProducts.length === 0) return null;
  return <RelatedSection products={relatedProducts} />;
}

function RelatedFallback() {
  return (
    <Container className="max-w-none mx-0 px-0 md:max-w-[1300px] md:mx-auto md:px-4 lg:px-6">
      <div className="bg-white py-4 px-0 md:p-6 mb-[10px]">
        <div className="mb-4">
          <div className="h-4 w-40 bg-neutral-200 rounded animate-pulse" />
        </div>
        <div className="flex gap-3 overflow-hidden pb-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-[45%] sm:w-[30%] md:w-[23%]">
              <div className="bg-neutral-100 rounded-lg aspect-square animate-pulse" />
              <div className="mt-2 h-3 w-3/4 bg-neutral-200 rounded animate-pulse" />
              <div className="mt-1 h-3 w-1/2 bg-neutral-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const product = await getJson<Product>(`/api/products/${encodeURIComponent(slug)}`);

  if (!product) {
    notFound();
  }

  const productUrl = `${SITE_URL}/products/${slug}`;
  const price = Number(product.sale_price ?? product.price);
  const availability =
    Number(product.stock) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url: productUrl,
    image: product.image || undefined,
    sku: product.sku || undefined,
    description: sanitizeRichText(
      product.short_description || product.description || ""
    ).replace(/<[^>]+>/g, " "),
    review:
      Number(product.average_rating) > 0 && product.reviews_count
        ? {
            "@type": "Review",
            reviewRating: {
              "@type": "Rating",
              ratingValue: product.average_rating,
            },
            author: { "@type": "Organization", name: "Lux Sofa" },
          }
        : undefined,
    aggregateRating:
      Number(product.average_rating) > 0 && product.reviews_count
        ? {
            "@type": "AggregateRating",
            ratingValue: product.average_rating,
            reviewCount: product.reviews_count,
          }
        : undefined,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "NPR",
      price: Number.isFinite(price) ? price.toFixed(2) : undefined,
      availability,
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: product.category?.name || "Products",
        item: product.category?.slug
          ? `${SITE_URL}/category/${product.category.slug}`
          : `${SITE_URL}/shop`,
      },
      { "@type": "ListItem", position: 3, name: product.name, item: productUrl },
    ],
  };

  return (
    <main className="flex-1 pt-[20px] md:pt-[40px] bg-white md:bg-[#f2f2f2]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd) }}
      />
      <Container className="mx-auto max-w-[1300px] px-3 md:px-4 lg:px-6">
        <div className="mb-[10px] bg-white px-0 py-4 md:px-6 md:py-[40px]">
          <ProductDetailPage
            slug={slug}
            product={product}
            shortDescriptionHtml={sanitizeRichText(shortDescriptionHtml(product))}
          />
        </div>

        <DescriptionSection product={product} />

        <div id="reviews-section">
          <ReviewsSection productId={product.id} count={product.reviews_count || 0} />
        </div>
      </Container>

      {<Suspense fallback={<RelatedFallback />}>
        <RelatedProducts slug={slug} />
      </Suspense>}
    </main>
  );
}