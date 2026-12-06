import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Providers } from "@/components/providers";
import { AuthProvider } from "@/context/auth-context";
import { WishlistProvider } from "@/context/wishlist-context";
import { AlertProvider } from "@/components/ui/alert-modal";
import { getApiUrl } from "@/lib/env";

export const metadata: Metadata = {
  title: "Lux Sofa | Handcrafted Sofas & Furniture in Nepal",
  description:
    "Shop handcrafted sofas, beds, wardrobes and dining furniture in Nepal. Genuine quality, free delivery and easy returns from Lux Sofa.",
  openGraph: {
    title: "Lux Sofa | Handcrafted Sofas & Furniture in Nepal",
    description:
      "Shop handcrafted sofas, beds, wardrobes and dining furniture in Nepal. Genuine quality, free delivery and easy returns from Lux Sofa.",
  },
};

interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
}

async function AppLayout({ children }: { children: React.ReactNode }) {
  const categories = await fetch(`${getApiUrl()}/api/categories`, {
    next: { revalidate: 300 },
  })
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []);
  const topLevel = categories.filter((c: Category) => !c.parent_id);

  return (
    <AlertProvider>
      <AuthProvider>
        <WishlistProvider>
          <Navbar initialCategories={topLevel} />
          <main className="flex-1">
            <div>{children}</div>
          </main>
          <Footer />
        </WishlistProvider>
      </AuthProvider>
    </AlertProvider>
  );
}

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="storefront h-full antialiased">
      <Providers>
        <AppLayout>{children}</AppLayout>
      </Providers>
    </div>
  );
}
