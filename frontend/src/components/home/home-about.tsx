import Image from "next/image";
import Link from "next/link";
import { getApiUrl } from "@/lib/env";

const media = (file: string) =>
  `${getApiUrl()}/storage/uploads/media/2026/10/home/${file}.webp`;

const PILLARS = [
  { title: "Solid wood frames", body: "Built around structures that keep their shape." },
  { title: "Hand-finished detail", body: "Careful stitching and finishing on every piece." },
  { title: "Made to measure", body: "Sizes, fabrics and layouts chosen around your room." },
  { title: "Factory-direct value", body: "Made and shipped by us, without the middle layer." },
];

/** Homepage story block: image left, story right, using the same language as the About page. */
export function HomeAbout() {
  return (
    <section className="common-box bg-muted-surface" aria-labelledby="home-about-heading">
      <div className="sh-container">
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div className="relative h-[360px] md:h-[500px]">
            <Image
              src={media("about-story")}
              alt="Upholstered furniture being crafted with attention to detail"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              loading="lazy"
              className="object-cover"
            />
            <div className="absolute -bottom-5 right-0 hidden bg-[#29251f] px-7 py-6 text-white md:block">
              <span className="home-display block text-[38px] leading-none" style={{ color: "var(--primary)" }}>
                15+
              </span>
              <span className="mt-2 block text-[11px] uppercase tracking-[0.16em] text-white/65">
                Years crafting furniture
              </span>
            </div>
          </div>

          <div>
            <p className="home-eyebrow">About Lux Sofa</p>
            <h2
              id="home-about-heading"
              className="sh-title mt-3"
            >
              Built on craft.
              <br />
              <span className="home-accent normal-case tracking-normal">
                Driven by comfort.
              </span>
            </h2>
            <p className="mt-6 max-w-[620px] text-[15px] leading-8 text-muted-ink">
              A home should feel considered, comfortable and entirely your own. We work with
              solid wood, honest foam and fabrics chosen for the way they wear, then finish
              every piece by hand so it stays with you for years.
            </p>
            <p className="mt-5 max-w-[620px] text-[15px] leading-8 text-muted-ink">
              Because we build and ship ourselves, you get factory-direct pricing without
              giving up the service a showroom should provide.
            </p>

            <div className="mt-9 grid gap-x-8 gap-y-6 border-t border-line pt-7 sm:grid-cols-2">
              {PILLARS.map((pillar) => (
                <div key={pillar.title}>
                  <h3 className="text-[14px] font-semibold text-ink">{pillar.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-6 text-muted-ink">{pillar.body}</p>
                </div>
              ))}
            </div>

            <Link
              href="/about"
              className="sh-pill mt-7"
            >
              Know More
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
