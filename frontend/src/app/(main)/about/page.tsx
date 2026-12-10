import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { getApiUrl } from "@/lib/env";

export const metadata: Metadata = {
  title: "About Us | Lux Sofa",
  description:
    "Discover Lux Sofa — 15+ years of premium sofa and furniture manufacturing, custom designs and thoughtful craftsmanship in Nepal.",
  alternates: { canonical: "/about" },
};

const media = (file: string) =>
  `${getApiUrl()}/storage/uploads/media/2026/10/home/${file}.webp`;

const STORY_IMAGE = media("about-story");
const EXPERTISE_IMAGE = media("about-expertise");
const CUSTOM_IMAGE = media("about-custom");
const QUALITY_IMAGE_ONE = media("about-quality-1");
const QUALITY_IMAGE_TWO = media("about-quality-2");
const FINAL_IMAGE = media("promo");

const button =
  "inline-flex min-h-12 items-center px-6 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const EXPERTISE = [
  "Luxury Sofa Sets",
  "L-Shaped Sofas",
  "U-Shaped Sofas",
  "Sectional Sofas",
  "Recliner Sofas",
  "Modern Sofa Designs",
  "Customized Sofas",
  "Luxury Beds",
  "Bedroom Furniture",
  "Dining Tables & Chairs",
  "Center Tables",
  "TV Units",
  "Wardrobes",
  "Coffee Tables",
  "Living Room Furniture",
  "Office Furniture",
  "Custom Furniture & Home Decor",
];

const CUSTOM_OPTIONS = [
  "Sofa size and dimensions",
  "Fabric and upholstery selection",
  "Colour and design preferences",
  "Material and finishing choices",
  "Furniture sized to your room",
  "Your reference image or idea",
];

const WHY_CHOOSE_US = [
  {
    title: "15+ Years of Experience",
    body: "More than fifteen years of sofa and furniture manufacturing experience behind every piece.",
  },
  {
    title: "Premium Quality Materials",
    body: "Carefully selected wood, foam, fabrics and finishes chosen for comfort and longevity.",
  },
  {
    title: "Expert Craftsmanship",
    body: "Skilled construction and careful finishing that you can see and feel in daily use.",
  },
  {
    title: "Customized Furniture Solutions",
    body: "Sofas and furniture made around your dimensions, fabrics, colours and room layout.",
  },
  {
    title: "Modern & Luxury Designs",
    body: "Contemporary silhouettes and refined details that suit the way homes live today.",
  },
  {
    title: "Attention to Every Detail",
    body: "From frame alignment to stitching and final finish, the small details define the piece.",
  },
  {
    title: "Comfortable & Durable Furniture",
    body: "Thoughtful cushioning and solid construction made for years of everyday living.",
  },
  {
    title: "Customer-Focused Service",
    body: "Guidance from first conversation through selection, delivery and installation.",
  },
  {
    title: "Complete Furniture Solutions",
    body: "Living room, bedroom, dining and office pieces that work together as one home.",
  },
];

const PROCESS = [
  {
    title: "Customer Consultation",
    body: "We listen to your needs, space and style before suggesting a direction.",
  },
  {
    title: "Design & Measurements",
    body: "The layout is planned around your room, with dimensions checked carefully.",
  },
  {
    title: "Material & Fabric Selection",
    body: "You choose the upholstery, colour, material and finish that suits your home.",
  },
  {
    title: "Furniture Manufacturing",
    body: "The frame, cushioning and upholstery are built with attention at every stage.",
  },
  {
    title: "Quality Inspection",
    body: "Each piece is checked for structure, comfort, finish and overall consistency.",
  },
  {
    title: "Final Finishing",
    body: "Stitching, detailing and final presentation are completed before dispatch.",
  },
  {
    title: "Delivery & Installation",
    body: "Your furniture is delivered with care and placed ready to enjoy in your space.",
  },
];

const QUALITY = [
  {
    title: "Premium wood and frame construction",
    body: "A strong, well-built frame is the foundation of a sofa that keeps its shape.",
  },
  {
    title: "Quality foam and cushioning",
    body: "Supportive comfort designed for long evenings, family time and everyday rest.",
  },
  {
    title: "Premium upholstery and fabrics",
    body: "Materials chosen for their feel, appearance and suitability for daily living.",
  },
  {
    title: "Stitching and finishing quality",
    body: "Clean lines, even seams and careful final details across every visible edge.",
  },
  {
    title: "Durability with comfort",
    body: "Furniture built to look refined and remain comfortable year after year.",
  },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[12px] font-medium tracking-[0.2em] text-brand">{children}</p>;
}

export default function AboutPage() {
  return (
    <main className="home-page flex-1 bg-white text-ink">
      <section className="bg-white py-10 md:py-12">
        <Container>
          <div className="grid items-center gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
            <div className="relative aspect-[4/3]">
              <Image
                src={STORY_IMAGE}
                alt="Upholstered furniture being crafted with attention to detail"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                loading="lazy"
                className="object-cover"
              />
              <div className="absolute -bottom-5 right-0 hidden bg-ink px-7 py-6 text-white md:block">
                <span className="home-display block text-[42px] text-brand">15+</span>
                <span className="text-[11px] uppercase tracking-[0.16em] text-white/65">
                  Years manufacturing sofas & furniture
                </span>
              </div>
            </div>

            <div>
              <Eyebrow>Our Story & Experience</Eyebrow>
              <h2 className="home-display mt-3 text-[30px] leading-tight md:text-[40px]">
                Built on craft.
                <br />
                <span className="text-brand">
                  Driven by comfort.
                </span>
              </h2>
              <p className="mt-3 text-[14px] leading-7 text-muted-ink">
                Lux Sofa is a Lalitpur-based sofa and furniture manufacturer with more than
                15 years of experience designing and producing pieces for Nepali homes. What
                began as a focus on well-made sofas has grown into a complete approach to
                living room, bedroom, dining and office furniture.
              </p>
              <p className="mt-3 text-[14px] leading-7 text-muted-ink">
                We work with premium materials, consider how each piece is used every day,
                and pay close attention to the frame, cushioning, upholstery and finishing.
                The result is furniture that feels refined, comfortable and personal rather
                than mass-produced.
              </p>

              <div className="mt-6 grid gap-x-6 gap-y-4 border-t border-line pt-5 sm:grid-cols-2">
                <div>
                  <h3 className="text-[15px] font-semibold">Sofa specialists</h3>
                  <p className="mt-2 text-[13px] leading-7 text-muted-ink">
                    Deep seats, corner layouts and custom sizes designed around real rooms.
                  </p>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold">Premium materials</h3>
                  <p className="mt-2 text-[13px] leading-7 text-muted-ink">
                    Solid frames, supportive foam and fabrics chosen for feel and durability.
                  </p>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold">Detail-led finishing</h3>
                  <p className="mt-2 text-[13px] leading-7 text-muted-ink">
                    Clean lines, careful stitching and a considered final presentation.
                  </p>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold">Made for real homes</h3>
                  <p className="mt-2 text-[13px] leading-7 text-muted-ink">
                    Furniture shaped by how families gather, relax and live together.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 03 — Our furniture expertise */}
      <section className="bg-muted-surface py-10 md:py-12">
        <Container>
          <div className="grid items-center gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
            <div className="relative aspect-[4/5]">
              <Image
                src={EXPERTISE_IMAGE}
                alt="Handcrafted furniture pieces for living, dining and bedroom spaces"
                fill
                sizes="(max-width: 1024px) 100vw, 35vw"
                loading="lazy"
                className="object-cover"
              />
              <div className="absolute bottom-0 left-0 bg-ink px-6 py-5 text-white">
                <span className="home-eyebrow text-brand">One home, one language</span>
                <p className="mt-2 text-[13px] text-white/70">
                  Sofas, tables, storage and decor designed to work together.
                </p>
              </div>
            </div>

            <div>
              <Eyebrow>Our Furniture Expertise</Eyebrow>
              <h2 className="home-display mt-3 text-[30px] leading-tight md:text-[40px]">
                Complete furniture
                <br />
                <span className="text-brand">
                  for every room.
                </span>
              </h2>
              <p className="mt-3 max-w-[620px] text-[14px] leading-7 text-muted-ink">
                From a single statement sofa to a full living space, our range covers the
                pieces that make a home feel finished. Every category is selected or made
                with comfort, proportion and lasting quality in mind.
              </p>

              <div className="mt-6 grid gap-x-6 sm:grid-cols-2">
                {EXPERTISE.map((item, index) => (
                  <div
                    key={item}
                    className="flex items-baseline gap-3 border-b border-line py-2.5"
                  >
                    <span className="text-[10px] font-semibold tracking-[0.14em] text-brand">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[14px] text-[#302d28]">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 04 — Custom furniture manufacturing */}
      <section id="custom-furniture" className="scroll-mt-24 bg-white py-10 md:py-12">
        <Container>
          <div className="grid items-center gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            <div>
              <Eyebrow>Custom Furniture Manufacturing</Eyebrow>
              <h2 className="home-display mt-3 text-[30px] leading-tight md:text-[40px]">
                Your Vision,
                <br />
                <span className="text-brand">
                  Our Craftsmanship.
                </span>
              </h2>
              <p className="mt-3 max-w-[660px] text-[14px] leading-7 text-muted-ink">
                Looking for something unique? We manufacture customized sofas and furniture
                according to your preferred designs, dimensions, materials, colors, and
                styles. Whether you have a reference image or your own idea, our team works
                with you to create furniture that perfectly matches your space and lifestyle.
              </p>

              <div className="mt-6 grid gap-x-6 gap-y-3 border-y border-line py-5 sm:grid-cols-2">
                {CUSTOM_OPTIONS.map((option) => (
                  <div key={option} className="flex items-start gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden />
                    <span className="text-[13px] leading-6 text-ink">{option}</span>
                  </div>
                ))}
              </div>

              <Link
                href="/contact"
                className={`${button} mt-6 bg-brand text-white hover:bg-brand-dark`}
              >
                Request a Custom Design
              </Link>
            </div>

            <div className="relative aspect-[4/3]">
              <Image
                src={CUSTOM_IMAGE}
                alt="Custom upholstered furniture made to customer preferences"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                loading="lazy"
                className="object-cover"
              />
              <div className="absolute bottom-0 left-0 bg-brand px-7 py-5 text-ink">
                <span className="home-eyebrow">Made to measure</span>
                <p className="mt-1 text-[13px]">Your size. Your fabric. Your finish.</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 05 — Why choose us */}
      <section className="bg-white py-10 md:py-12">
        <Container>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <Eyebrow>Why Choose Us</Eyebrow>
              <h2 className="home-display mt-3 max-w-[760px] text-[30px] leading-tight md:text-[40px]">
                Nine reasons to choose
                <br />
                <span className="text-brand">
                  Lux Sofa.
                </span>
              </h2>
            </div>
            <p className="max-w-[380px] text-[14px] leading-7 text-muted-ink">
              Experience, materials and service come together in furniture made for the way
              you actually live.
            </p>
          </div>

          <div className="mt-6 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_US.map((item, index) => (
              <div key={item.title} className="bg-white p-5">
                <span className="home-display text-[12px] text-brand">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-[16px] font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-[13px] leading-7 text-muted-ink">{item.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 06 — Manufacturing process */}
      <section className="bg-muted-surface py-10 md:py-12">
        <Container>
          <Eyebrow>Our Manufacturing Process</Eyebrow>
          <h2 className="home-display mt-3 max-w-[850px] text-[30px] leading-tight md:text-[40px]">
            From first conversation
            <br />
            <span className="text-brand">
              to final installation.
            </span>
          </h2>

          <div className="mt-6 grid gap-px bg-line md:grid-cols-2 xl:grid-cols-4">
            {PROCESS.map((step, index) => (
              <div key={step.title} className="bg-white p-5">
                <div className="flex items-center gap-4">
                  <span className="home-display text-[30px] text-brand">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="h-px flex-1 bg-line" aria-hidden />
                </div>
                <h3 className="mt-4 text-[15px] font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-[13px] leading-7 text-muted-ink">{step.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 07 — Quality & craftsmanship */}
      <section className="bg-white py-10 md:py-12">
        <Container>
          <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-10">
            <div className="grid grid-cols-2 gap-4">
              <div className="relative aspect-[4/5]">
                <Image
                  src={QUALITY_IMAGE_ONE}
                  alt="Furniture materials and finishing detail"
                  fill
                  sizes="(max-width: 1024px) 45vw, 22vw"
                  loading="lazy"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/5]">
                <Image
                  src={QUALITY_IMAGE_TWO}
                  alt="Upholstery stitching and finishing detail"
                  fill
                  sizes="(max-width: 1024px) 45vw, 22vw"
                  loading="lazy"
                  className="object-cover"
                />
              </div>
            </div>

            <div>
              <Eyebrow>Quality & Craftsmanship</Eyebrow>
              <h2 className="home-display mt-3 text-[30px] leading-tight md:text-[40px]">
                The details
                <br />
                <span className="text-brand">
                  you feel every day.
                </span>
              </h2>
              <p className="mt-3 max-w-[620px] text-[14px] leading-7 text-muted-ink">
                True quality is not only seen. It is felt in the way a frame holds, a cushion
                supports, a fabric settles and a seam finishes. Those details guide how we
                build and check every piece.
              </p>

              <div className="mt-6 border-y border-line">
                {QUALITY.map((item) => (
                  <div key={item.title} className="border-b border-line py-5 last:border-b-0">
                    <h3 className="text-[14px] font-semibold text-ink">{item.title}</h3>
                    <p className="mt-1.5 text-[13px] leading-7 text-muted-ink">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 08 — Final custom / collection CTA */}
      <section className="bg-muted-surface py-10 md:py-12">
        <Container>
          <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-10">
            <div className="relative min-h-[280px] lg:min-h-[420px]">
              <Image
                src={FINAL_IMAGE}
                alt="Handcrafted wooden and upholstered furniture in a warm interior"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                loading="lazy"
                className="object-cover"
              />
            </div>
            <div>
              <Eyebrow>Collections & Custom Orders</Eyebrow>
              <h2 className="home-display mt-3 text-[30px] leading-tight md:text-[40px]">
                Let&apos;s Create Your Dream Living Space.
              </h2>
              <p className="mt-3 max-w-[560px] text-[14px] leading-7 text-muted-ink">
                Explore our sofa and furniture collections, or work with us on a custom design
                made for your room, your style and the way you live.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/shop" className={`${button} bg-brand text-white hover:bg-brand-dark`}>
                  Explore Collection
                </Link>
                <Link href="/contact" className={`${button} border border-brand text-brand hover:bg-white`}>
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
