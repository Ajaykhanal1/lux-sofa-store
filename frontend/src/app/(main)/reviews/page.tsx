import Link from "next/link";
import { Star } from "lucide-react";
import { Container } from "@/components/ui/container";
import { getApiUrl } from "@/lib/env";

export const metadata = {
  title: "Customer Reviews | Lux Sofa",
  description:
    "Read real customer reviews of sofas and furniture from Lux Sofa & Furniture in Nepal.",
  alternates: { canonical: "/reviews" },
};

interface Review {
  id: number;
  author_name: string;
  rating: number;
  comment: string | null;
  is_verified_purchase: boolean;
  created_at: string;
  product: { name: string; slug: string } | null;
}

async function getReviews(): Promise<Review[]> {
  try {
    const res = await fetch(`${getApiUrl()}/api/reviews`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i < rating ? "fill-[var(--primary)] text-[var(--primary)]" : "text-neutral-300"
          }`}
          aria-hidden
        />
      ))}
    </div>
  );
}

export default async function ReviewsPage() {
  const reviews = await getReviews();

  return (
    <main className="flex-1 bg-white">
      <Container className="py-10 md:py-14">
        <div className="max-w-[720px]">
          <p className="sh-eyebrow">Customer stories</p>
          <h1 className="home-display mt-3 text-[30px] leading-tight md:text-[40px]">
            Reviews
          </h1>
          <p className="mt-3 text-[14px] leading-7 text-[#6F6960]">
            Real feedback from customers who chose Lux Sofa &amp; Furniture.
          </p>
        </div>

        {reviews.length === 0 ? (
          <div className="mt-10 max-w-[640px] border border-[#DCD5CB] bg-[#F7F5F1] p-8 text-center">
            <p className="text-[15px] font-semibold text-[#1F1C19]">No reviews yet.</p>
            <p className="mt-2 text-[14px] leading-7 text-[#6F6960]">
              Reviews appear here once they are approved. Browse our collection, and share
              your experience after your purchase.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-flex min-h-11 items-center bg-[var(--primary)] px-6 text-[12px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-black"
            >
              Shop the collection
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-px border border-[#DCD5CB] bg-[#DCD5CB] sm:grid-cols-2">
            {reviews.map((review) => (
              <article key={review.id} className="bg-white p-6">
                <Stars rating={review.rating} />
                <p className="mt-3 text-[14px] leading-7 text-[#302d28]">
                  &ldquo;{review.comment}&rdquo;
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#6F6960]">
                  <span className="font-semibold text-[#1F1C19]">{review.author_name}</span>
                  {review.is_verified_purchase && (
                    <span className="text-[var(--primary)]">Verified purchase</span>
                  )}
                  <span>
                    {new Date(review.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                {review.product && (
                  <Link
                    href={`/products/${review.product.slug}`}
                    className="mt-3 inline-block text-[12px] text-[var(--primary)] hover:underline"
                  >
                    {review.product.name}
                  </Link>
                )}
              </article>
            ))}
          </div>
        )}
      </Container>
    </main>
  );
}
