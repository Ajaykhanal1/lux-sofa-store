import type { Metadata } from "next";
import "./globals.css";
import { validatePublicEnv } from "@/lib/env";
import { jsonLdScript } from "@/lib/seo";

validatePublicEnv();

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.luxsofa.com.np";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Lux Sofa | Handcrafted Sofas & Furniture in Nepal",
  description:
    "Shop handcrafted sofas, beds, wardrobes and dining furniture in Nepal. Genuine quality, free delivery and easy returns from Lux Sofa.",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Lux Sofa",
    title: "Lux Sofa | Handcrafted Sofas & Furniture in Nepal",
    description:
      "Shop handcrafted sofas, beds, wardrobes and dining furniture in Nepal. Genuine quality, free delivery and easy returns from Lux Sofa.",
    images: [{ url: "/lux-sofa-logo.webp" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lux Sofa | Handcrafted Sofas & Furniture in Nepal",
    description:
      "Shop handcrafted sofas, beds, wardrobes and dining furniture in Nepal. Genuine quality, free delivery and easy returns from Lux Sofa.",
    images: ["/lux-sofa-logo.webp"],
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "LUX SOFA",
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/shop?search={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "LUX SOFA",
  url: SITE_URL,
  logo: `${SITE_URL}/lux-sofa-logo.webp`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript(organizationJsonLd),
          }}
        />
      </body>
    </html>
  );
}