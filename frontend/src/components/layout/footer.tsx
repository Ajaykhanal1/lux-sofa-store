import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { getApiUrl } from "@/lib/env";

const SOCIALS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/luxsofa.com.np",
    icon: (
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.14 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.87h2.78l-.44 2.91h-2.34V22c4.78-.8 8.44-4.94 8.44-9.94z" />
    ),
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/luxury.sofa.furniture.indore/",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </>
    ),
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@luxsofa",
    icon: (
      <path d="M16.7 3c.35 2.1 1.6 3.4 3.8 3.6v3.1c-1.4.1-2.7-.3-3.8-1.05v5.6c0 3.25-2.45 5.75-5.65 5.75A5.65 5.65 0 0 1 5.4 13.8 5.65 5.65 0 0 1 11.05 8.15c.3 0 .6.02.9.08v3.15a2.6 2.6 0 0 0-2.85 2.6 2.6 2.6 0 0 0 2.6 2.6c1.45 0 2.55-1.15 2.55-2.6V3h2.45z" />
    ),
  },
];

const FOOTER_COLUMNS = [
  {
    heading: "Account",
    links: [
      { label: "Login / Register", href: "/login" },
      { label: "My Account", href: "/my-account" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Cart", href: "/cart" },
    ],
  },
  {
    heading: "More from Lux Sofa",
    links: [
      { label: "Custom Orders", href: "/about#custom-furniture" },
      { label: "Interior Help", href: "/contact#enquiry" },
      { label: "Reviews", href: "/reviews" },
      { label: "Journal", href: "/blog" },
    ],
  },
];

const POLICY_LINKS = [
  { label: "Terms of Use", href: "/terms-and-conditions" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Shipping", href: "/shipping-policy" },
  { label: "Returns", href: "/return-policy" },
  { label: "Shop", href: "/shop" },
];

async function getAdminPages(): Promise<{ title: string; slug: string }[]> {
  try {
    const res = await fetch(`${getApiUrl()}/api/pages`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function Footer() {
  const pages = await getAdminPages();
  const columns = [
    { heading: "Help", links: pages.map((p) => ({ label: p.title, href: `/${p.slug}` })) },
    ...FOOTER_COLUMNS,
  ];

  return (
    <footer className="relative overflow-hidden bg-[#29251f] text-white">
      <div className="h-[3px] bg-[var(--primary)]" />

      <div className="sh-container relative py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
          <div>
            <Link
              href="/"
              aria-label="Lux Sofa & Furniture home"
              className="home-display block text-[20px] leading-[1.05] md:text-[24px]"
              style={{ color: "#ffffff" }}
            >
              LUX SOFA <span style={{ color: "var(--secondary-on-dark)" }}>&amp;</span> FURNITURE
            </Link>
            <p className="mt-3 max-w-[380px] text-[13px] leading-6 text-white/60">
              Lux Sofa &amp; Furniture specializes in premium luxury sofas and furniture,
              combining elegant designs, quality craftsmanship, and customized solutions
              to transform your living spaces.
            </p>

            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              <li className="flex gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary-on-dark)]" aria-hidden />
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-white/45">
                    Call us
                  </span>
                  <a
                    href="tel:+9779851095923"
                    className="mt-0.5 block text-[13px] text-white transition-colors hover:text-[var(--primary-on-dark)]"
                  >
                    9851095923
                  </a>
                  <a
                    href="tel:+9779802095923"
                    className="block text-[13px] text-white transition-colors hover:text-[var(--primary-on-dark)]"
                  >
                    9802095923
                  </a>
                </div>
              </li>
              <li className="flex gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary-on-dark)]" aria-hidden />
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-white/45">
                    Email us
                  </span>
                  <a
                    href="mailto:luxsofaandfurniture@gmail.com"
                    className="mt-0.5 block break-all text-[13px] text-white transition-colors hover:text-[var(--primary-on-dark)]"
                  >
                    luxsofaandfurniture@gmail.com
                  </a>
                </div>
              </li>
              <li className="flex gap-2 sm:col-span-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary-on-dark)]" aria-hidden />
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-white/45">
                    Visit the showroom
                  </span>
                  <p className="mt-0.5 text-[13px] leading-5 text-white">
                    Sitapaila, near Old Kantipur Hall, Swayambhu, Kathmandu
                  </p>
                </div>
              </li>
            </ul>

            <div className="mt-4 flex flex-wrap gap-2">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  title={social.label}
                  className="flex h-11 w-11 items-center justify-center rounded-[5px] border border-white/15 bg-white/[0.06] text-white transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill={social.label === "Instagram" ? "none" : "currentColor"}
                    stroke={social.label === "Instagram" ? "currentColor" : "none"}
                    strokeWidth={social.label === "Instagram" ? 1.7 : undefined}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    {social.icon}
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {columns.map((column) => (
              <div key={column.heading}>
                <h3 className="sh-eyebrow text-white">{column.heading}</h3>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-[13px] text-white/65 transition-colors hover:text-[var(--primary-on-dark)]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] uppercase tracking-[0.12em] text-white/45">
              Nepal <span aria-hidden className="mx-1">|</span> English
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {POLICY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[11px] text-white/65 transition-colors hover:text-[var(--primary-on-dark)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-3 text-[11px] text-white/40">
            &copy; 2026 Lux Sofa &amp; Furniture. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
