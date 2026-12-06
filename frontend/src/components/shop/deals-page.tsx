import { Container } from "@/components/ui/container";
import { ProductCard } from "@/components/ui/product-card";
import { getApiUrl } from "@/lib/env";
import type { Product } from "@/lib/products";

interface DealsPageProps {
  title: string;
  description: string;
  endpoint: string;
}

const MAX_DEALS = 24;

export async function DealsPage({ title, description, endpoint }: DealsPageProps) {
  let products: Product[] = [];
  try {
    const res = await fetch(`${getApiUrl()}${endpoint}?limit=${MAX_DEALS}`, { next: { revalidate: 60 } });
    if (res.ok) products = await res.json();
  } catch {
    products = [];
  }

  return (
    <Container>
      <div className="py-8">
        <div className="mb-8">
          <h1 className="text-xl md:text-3xl font-bold text-gray-900">{title}</h1>
          <p className="text-sm text-gray-500 mt-2">{description}</p>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500">No deals available right now. Check back later!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-6">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 5} />
            ))}
          </div>
        )}
      </div>
    </Container>
  );
}
