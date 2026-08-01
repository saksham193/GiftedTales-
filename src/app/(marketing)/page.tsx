import Link from "next/link";
import {
  Cake,
  Gift,
  HeartHandshake,
  LayoutDashboard,
  MoonStar,
} from "lucide-react";

import { GiftedTalesLogo } from "@/components/branding/gifted-tales-logo";
import { ExperienceFeatures } from "@/components/home/experience-features";
import { HomepageHero } from "@/components/home/homepage-hero";
import { JourneyTimeline } from "@/components/home/journey-timeline";
import { OccasionCard, type HomeOccasion } from "@/components/home/occasion-card";
import { buttonVariants } from "@/components/ui/button";

const occasions: HomeOccasion[] = [
  {
    title: "Birthday",
    status: "Live",
    description: "A glowing surprise journey with PIN, cake, wishes and a letter.",
    icon: Cake,
    accent: "Candles, wishes and wonder",
  },
  {
    title: "Friendship",
    status: "Live",
    description: "Warm memories and kind words for the people who make life lighter.",
    icon: HeartHandshake,
    accent: "For the ones who stay",
  },
  {
    title: "Anniversary",
    status: "Soon",
    description: "A polished keepsake for milestones, vows and shared timelines.",
    icon: MoonStar,
    accent: "Moonlit moments",
  },
];

export default function HomePage() {
  return (
    <main className="relative isolate min-h-svh overflow-x-hidden bg-[var(--gifted-bg)] text-[var(--gifted-ivory)]">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_16%_8%,rgba(220,74,143,0.2),transparent_24%),radial-gradient(circle_at_84%_12%,rgba(235,181,103,0.16),transparent_22%),radial-gradient(circle_at_50%_56%,rgba(126,51,185,0.16),transparent_30%),radial-gradient(circle_at_52%_100%,rgba(106,15,39,0.34),transparent_42%),linear-gradient(180deg,#07040b_0%,#120716_48%,#070409_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 opacity-[0.045] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.45)_1px,transparent_1px)] [background-size:72px_72px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 -z-10 h-40 bg-[linear-gradient(180deg,rgba(235,181,103,0.08),transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-8 top-24 h-20 w-20 rounded-full border border-white/10 bg-white/[0.03] blur-[1px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-8 top-[28rem] h-24 w-24 rounded-full border border-white/10 bg-white/[0.03] blur-[1px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[12%] top-[18rem] h-2 w-2 rounded-full bg-[var(--gifted-gold-soft)] opacity-80 shadow-[0_0_24px_10px_rgba(235,181,103,0.14)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-[14%] top-[24rem] h-1.5 w-1.5 rounded-full bg-[var(--gifted-rose-soft)] opacity-85 shadow-[0_0_20px_8px_rgba(255,93,157,0.12)]"
      />

      <nav className="sticky top-0 z-20 border-b border-white/10 bg-[#0b0610]/88 shadow-[0_16px_52px_rgba(0,0,0,0.3)] backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5">
          <Link
            href="/"
            aria-label="Gifted Tales home"
            className="min-w-0 rounded-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f1bf7c]/35"
          >
            <GiftedTalesLogo variant="compact" />
          </Link>
          <div className="hidden items-center gap-8 text-sm font-bold text-[var(--gifted-muted)] md:flex">
            <Link href="/templates" className="transition hover:text-[var(--gifted-gold-soft)]">
              Occasions
            </Link>
            <a href="#how-it-works" className="transition hover:text-[var(--gifted-gold-soft)]">
              How it works
            </a>
            <a href="#pricing" className="transition hover:text-[var(--gifted-gold-soft)]">
              Pricing
            </a>
            <a href="#faq" className="transition hover:text-[var(--gifted-gold-soft)]">
              FAQ
            </a>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/admin"
              aria-label="Open dashboard"
              className={buttonVariants({
                size: "lg",
                className:
                  "h-10 rounded-full border border-white/10 bg-[linear-gradient(135deg,#f252a2_0%,#d65fdc_48%,#9d67ff_100%)] px-4 text-white shadow-[0_0_30px_rgba(208,84,255,0.28),inset_0_1px_0_rgba(255,255,255,0.24)] hover:-translate-y-0.5 hover:brightness-110 focus-visible:ring-[#f1bf7c]/50 motion-reduce:hover:translate-y-0 sm:px-5",
              })}
            >
              <LayoutDashboard aria-hidden="true" className="mr-0 h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <Link
              href="/gift/demo-birthday"
              className={buttonVariants({
                size: "lg",
                variant: "outline",
                className:
                  "hidden h-10 rounded-full border-[color-mix(in_srgb,var(--gifted-gold)_32%,transparent)] bg-white/[0.075] px-5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.11)] hover:-translate-y-0.5 hover:bg-white/[0.13] hover:text-[var(--gifted-gold-soft)] motion-reduce:hover:translate-y-0 sm:inline-flex",
              })}
            >
              Create now
            </Link>
          </div>
        </div>
      </nav>

      <HomepageHero />
      <ExperienceFeatures />

      <div
        aria-hidden="true"
        className="relative mx-auto h-px max-w-6xl overflow-hidden bg-[linear-gradient(90deg,transparent,rgba(235,181,103,0.28),rgba(255,93,157,0.28),transparent)]"
      >
        <span className="absolute inset-y-0 left-1/2 h-full w-24 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.24),transparent)] blur-md" />
      </div>

      <section
        className="relative mx-auto w-full max-w-7xl px-5 py-16 sm:py-20"
        aria-labelledby="occasions-title"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-10 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(255,93,157,0.12),transparent_66%)] blur-xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-24 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(235,181,103,0.1),transparent_70%)] blur-2xl"
        />
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-black uppercase tracking-[0.34em] text-[var(--gifted-rose)]">
            Occasion worlds
          </p>
          <h2
            id="occasions-title"
            className="mt-4 text-balance font-heading text-4xl font-bold leading-tight text-[var(--gifted-ivory)] sm:text-5xl"
          >
            Made for every occasion that deserves a story
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-base leading-7 text-[var(--gifted-muted)] sm:text-lg">
            Birthday and friendship journeys are live today. More occasions are
            queued for the reusable section engine.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {occasions.map((occasion) => (
            <OccasionCard key={occasion.title} occasion={occasion} />
          ))}
        </div>
      </section>

      <JourneyTimeline />

      <section
        id="pricing"
        className="relative mx-auto w-full max-w-5xl px-5 py-16 sm:py-20"
        aria-labelledby="pricing-title"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-8 h-24 rounded-full bg-[radial-gradient(circle,rgba(235,181,103,0.13),transparent_70%)] blur-2xl"
        />
        <div className="relative overflow-hidden rounded-[1.75rem] border border-[color-mix(in_srgb,var(--gifted-gold)_34%,transparent)] bg-[linear-gradient(135deg,rgba(255,255,255,0.10),rgba(255,255,255,0.03)_52%,rgba(255,93,157,0.06))] p-7 text-center shadow-[0_34px_110px_rgba(0,0,0,0.44),inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(255,93,157,0.16)] backdrop-blur-xl sm:p-11">
          <div
            aria-hidden="true"
            className="absolute inset-x-12 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--gifted-gold),var(--gifted-rose),transparent)]"
          />
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(255,93,157,0.18),transparent_64%)] blur-xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-20 left-1/2 h-44 w-2/3 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(235,181,103,0.12),transparent_70%)] blur-2xl"
          />
          <span className="relative inline-flex rounded-full border border-[color-mix(in_srgb,var(--gifted-rose)_44%,transparent)] bg-[color-mix(in_srgb,var(--gifted-rose)_14%,transparent)] px-4 py-1.5 text-xs font-black uppercase tracking-[0.3em] text-[var(--gifted-rose-soft)] shadow-[0_0_24px_rgba(255,93,157,0.16)]">
            Early access
          </span>
          <h2
            id="pricing-title"
            className="relative mt-5 font-heading text-4xl font-bold leading-tight text-[var(--gifted-ivory)] sm:text-5xl"
          >
            Simple launch pricing
          </h2>
          <p className="relative mx-auto mt-4 max-w-2xl text-pretty text-base leading-7 text-[var(--gifted-muted)] sm:text-lg">
            The current build focuses on the public gift experience. Payments
            and customer accounts are intentionally saved for a later milestone,
            so there are no checkout flows or paid plans in this launch preview.
          </p>
        </div>
      </section>

      <section
        id="faq"
        className="mx-auto w-full max-w-7xl px-5 pb-10 text-center text-sm text-[var(--gifted-muted)]"
      >
        Demo content is fictional and safe for local development.
      </section>

      <footer className="border-t border-[color-mix(in_srgb,var(--gifted-gold)_18%,transparent)] bg-black/10 px-5 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <GiftedTalesLogo variant="footer" />
          <p className="max-w-md text-sm leading-6 text-[var(--gifted-muted)]">
            Premium interactive gift journeys, crafted for private memories and
            meaningful surprises.
          </p>
        </div>
      </footer>

      <Link
        href="/gift/demo-birthday"
        aria-label="Open the live demo gift"
        className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--gifted-gold)_46%,transparent)] bg-[linear-gradient(145deg,#16091a,#0b0610)] text-[var(--gifted-gold-soft)] shadow-[0_18px_44px_rgba(235,181,103,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] transition hover:scale-105 hover:border-[var(--gifted-gold)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f1bf7c]/45 motion-reduce:hover:scale-100"
      >
        <Gift aria-hidden="true" className="h-6 w-6" />
      </Link>
    </main>
  );
}
