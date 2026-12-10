import type { CSSProperties } from "react";
import { Truck, BadgeCheck, Headphones, Gem } from "lucide-react";

const HEADING = "Why Choose Lux Sofa";

const USP = [
  {
    label: "Free Delivery",
    body: "Delivered to your door, on us.",
    Icon: Truck,
  },
  {
    label: "Money Back Guarantee",
    body: "Shop with confidence on every order.",
    Icon: BadgeCheck,
  },
  {
    label: "Online Support",
    body: "A real person, whenever you need one.",
    Icon: Headphones,
  },
  {
    label: "High Quality Product",
    body: "Solid materials, finished by hand.",
    Icon: Gem,
  },
];

export function HomeWhyUs() {
  return (
    <section className="common-box bg-white" aria-labelledby="home-whyus-heading">
      <div className="sh-container">
        <div className="relative overflow-hidden rounded-[40px] bg-[#29251f] px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          {/* Haikei-style layered waves give the dark panel texture without an image asset. */}
          <svg
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[260px] w-full"
            viewBox="0 0 1200 260"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M0 150C160 90 260 200 420 150C580 100 700 30 860 80C1000 122 1090 190 1200 140V260H0Z"
              fill="var(--primary)"
              fillOpacity="0.22"
            />
            <path
              d="M0 195C170 145 270 230 440 190C610 150 720 100 880 135C1010 164 1100 215 1200 185V260H0Z"
              fill="#ffffff"
              fillOpacity="0.05"
            />
          </svg>

          <div className="relative grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
            <div>
              <h2
                id="home-whyus-heading"
                className="sh-title sh-whyus-title sh-roll"
              >
                <span className="sr-only">{HEADING}</span>
                <span aria-hidden="true" className="block">
                  {[...HEADING].map((char, index) => (
                    <span
                      key={index}
                      className="sh-roll-char"
                      style={{ "--i": index } as CSSProperties}
                    >
                      {char === " " ? "\u00a0" : char}
                    </span>
                  ))}
                </span>
              </h2>
              <p className="mt-5 max-w-[420px] text-[14px] leading-7 text-white/60">
                Four promises that follow every piece, from the first message to the day it
                reaches your room.
              </p>
            </div>

            <ul className="grid gap-[var(--home-gap)] sm:grid-cols-2">
              {USP.map(({ label, body, Icon }) => (
                <li
                  key={label}
                  className="sh-promise rounded-[5px] border border-white/10 bg-white/[0.04] p-5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-[5px] border border-white/15 bg-white/[0.06]">
                    <Icon className="sh-promise-icon h-6 w-6 text-white" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-display text-[14px] font-bold uppercase tracking-[0.08em] text-white">
                    {label}
                  </h3>
                  <p className="mt-2 max-w-[240px] text-[13px] leading-6 text-white/55">
                    {body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
