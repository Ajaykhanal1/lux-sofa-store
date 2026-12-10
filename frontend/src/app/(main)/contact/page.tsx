import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

import { Container } from "@/components/ui/container";
import { getApiUrl } from "@/lib/env";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact Us | Lux Sofa",
  description:
    "Visit Lux Sofa & Furniture in Sitapaila, near Old Kantipur Hall, Swayambhu, Kathmandu. Call us, email us, or send an enquiry.",
  alternates: { canonical: "/contact" },
};

const FULL_ADDRESS =
  "Sitapaila, near Old Kantipur Hall, Swayambhu, Kathmandu, Nepal";
const SHOWROOM_IMAGE = `${getApiUrl()}/storage/uploads/media/2026/10/home/about-hero.webp`;
const MAP_QUERY = encodeURIComponent(`Lux Sofa & Furniture, ${FULL_ADDRESS}`);
const MAP_EMBED_URL = `https://www.google.com/maps?q=${MAP_QUERY}&output=embed`;
const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${MAP_QUERY}`;

const SOCIAL_LINKS = [
  {
    label: "Facebook",
    detail: "Published page",
    href: "https://www.facebook.com/luxsofa4u",
  },
  {
    label: "Instagram",
    detail: "Official profile not verified",
    href: "https://www.google.com/search?q=Sofa+House+Furniture+Kathmandu+site%3Ainstagram.com",
  },
  {
    label: "TikTok",
    detail: "Official profile not verified",
    href: "https://www.google.com/search?q=Sofa+House+Furniture+Kathmandu+site%3Atiktok.com",
  },
];

export default function ContactPage() {
  return (
    <main className="home-page flex-1 bg-white text-ink">
      <section className="bg-muted-surface">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
          <div className="px-5 py-20 md:px-10 lg:px-16 lg:py-28">
            <p className="text-[12px] font-medium tracking-[0.2em] text-brand">
              Lux Sofa &amp; Furniture
            </p>
            <h1 className="home-display mt-6 text-[46px] leading-[0.98] sm:text-[64px] lg:text-[78px]">
              Get in Touch
            </h1>
            <p className="mt-7 max-w-[560px] text-[16px] leading-8 text-muted-ink">
              We would love to help you find or create the perfect furniture for your
              space. Visit our Sitapaila showroom, call our team, or send us an enquiry.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a
                href="tel:+9779851095923"
                className="inline-flex min-h-12 items-center bg-brand px-6 text-[13px] font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Call the showroom
              </a>
              <a
                href="#enquiry"
                className="inline-flex min-h-12 items-center border border-brand px-6 text-[13px] font-medium text-brand transition-colors hover:bg-muted-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Send an enquiry
              </a>
            </div>
          </div>

          <div className="relative min-h-[320px] lg:min-h-[620px]">
            <Image
              src={SHOWROOM_IMAGE}
              alt="Lux Sofa showroom with premium furniture and decor"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
            <div className="absolute inset-y-0 left-0 hidden w-px bg-line lg:block" />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[var(--primary-dark)]/75 to-transparent p-6 text-[12px] tracking-[0.12em] text-white/85 lg:text-[13px]">
              Sitapaila, Swayambhu
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <Container>
          <div className="max-w-[720px]">
            <p className="text-[12px] font-medium tracking-[0.2em] text-brand">
              Our showroom
            </p>
            <h2 className="home-display mt-4 text-[30px] leading-tight md:text-[40px]">
              Furniture, made personal.
            </h2>
            <p className="mt-5 text-[15px] leading-8 text-muted-ink">
              Choose from handcrafted sofas, beds and complete furniture solutions, or
              work with our team on a custom design for your space.
            </p>
          </div>

          <div className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-3">
            <div className="bg-white p-7">
              <Phone className="h-5 w-5 text-brand" aria-hidden />
              <h3 className="mt-5 text-[13px] font-medium text-muted-ink">Call us</h3>
              <a
                href="tel:+9779851095923"
                className="mt-2 block w-fit text-[17px] font-semibold text-ink underline-offset-4 hover:underline"
              >
                9851095923
              </a>
              <a
                href="tel:+9779802095923"
                className="mt-1 block w-fit text-[17px] font-semibold text-ink underline-offset-4 hover:underline"
              >
                9802095923
              </a>
            </div>

            <div className="bg-white p-7">
              <Mail className="h-5 w-5 text-brand" aria-hidden />
              <h3 className="mt-5 text-[13px] font-medium text-muted-ink">Email us</h3>
              <a
                href="mailto:luxsofaandfurniture@gmail.com"
                className="mt-2 block break-all text-[17px] font-semibold text-ink underline-offset-4 hover:underline"
              >
                luxsofaandfurniture@gmail.com
              </a>
            </div>

            <div className="bg-white p-7">
              <MapPin className="h-5 w-5 text-brand" aria-hidden />
              <h3 className="mt-5 text-[13px] font-medium text-muted-ink">Visit our showroom</h3>
              <p className="mt-2 text-[15px] font-semibold leading-7 text-ink">
                {FULL_ADDRESS}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-muted-surface py-16 md:py-20">
        <Container>
          <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div
              id="enquiry"
              className="scroll-mt-24 border border-line bg-white p-7 md:p-10"
            >
              <p className="text-[12px] font-medium tracking-[0.2em] text-brand">
                Enquiries
              </p>
              <h2 className="home-display mt-4 text-[30px] leading-tight md:text-[38px]">
                Send Us an Enquiry
              </h2>
              <p className="mt-4 max-w-[520px] text-[14px] leading-7 text-muted-ink">
                Tell us what you are looking for and our team will get back to you.
              </p>
              <div className="mt-8">
                <ContactForm />
              </div>
            </div>

            <div>
              <div className="border border-line bg-white p-2">
                <iframe
                  title="Lux Sofa & Furniture showroom in Sitapaila, Kathmandu"
                  src={MAP_EMBED_URL}
                  className="h-[320px] w-full sm:h-[420px]"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <p className="mt-3 text-[12px] leading-5 text-muted-ink">
                Map location is based on the published showroom address.
              </p>
              <a
                href={DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-12 items-center gap-2 bg-brand px-6 text-[13px] font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Get Directions
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>

              <div className="mt-8 border-t border-line pt-6">
                <h3 className="text-[13px] font-medium text-muted-ink">Find us at</h3>
                <p className="mt-2 text-[15px] font-semibold leading-7 text-ink">
                  {FULL_ADDRESS}
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-12">
        <Container>
          <div className="flex flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-[16px] font-semibold">Follow the showroom</h2>
              <p className="mt-1 text-[13px] text-muted-ink">
                New arrivals, fabrics and custom work.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:flex">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 min-w-0 flex-col justify-center border border-line px-4 transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:min-w-[112px]"
                >
                  <span className="text-[13px] font-semibold text-ink">
                    {social.label}
                  </span>
                  <span className="text-[11px] text-muted-ink">{social.detail}</span>
                </a>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
