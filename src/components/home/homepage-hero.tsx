import Link from "next/link";
import { LayoutDashboard, Sparkles } from "lucide-react";

import { GiftedTalesLogo } from "@/components/branding/gifted-tales-logo";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export function HomepageHero() {
  return (
    <section className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-7xl flex-col items-center px-5 pb-16 pt-20 text-center sm:pb-20 sm:pt-24">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_18%,rgba(220,74,143,0.27),transparent_31%),radial-gradient(circle_at_35%_5%,rgba(235,181,103,0.18),transparent_24%),radial-gradient(circle_at_72%_28%,rgba(157,103,255,0.14),transparent_26%),radial-gradient(circle_at_50%_92%,rgba(93,14,38,0.56),transparent_45%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[10%] top-10 -z-10 h-[24rem] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.08),transparent_70%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-28 -z-10 h-56 w-[min(48rem,90vw)] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,238,204,0.12),transparent_68%)] blur-xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[10%] top-24 h-2 w-2 rounded-full bg-[var(--gifted-gold-soft)] opacity-55 shadow-[0_0_28px_10px_rgba(235,181,103,0.16)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[13%] top-44 h-1.5 w-1.5 rounded-full bg-[var(--gifted-rose-soft)] opacity-50 shadow-[0_0_24px_8px_rgba(255,93,157,0.14)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-24 left-[18%] hidden h-20 w-20 rounded-full bg-[radial-gradient(circle,rgba(235,181,103,0.11),transparent_68%)] blur-xl sm:block"
      />

      <GiftedTalesLogo
        variant="hero"
        className="items-center text-center drop-shadow-[0_0_30px_rgba(235,181,103,0.16)]"
      />

      <Badge className="mt-6 rounded-full border border-[color-mix(in_srgb,var(--gifted-gold)_42%,transparent)] bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.045))] px-5 py-2 text-[var(--gifted-ivory)] shadow-[0_0_34px_rgba(235,181,103,0.16),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-md">
        <Sparkles
          aria-hidden="true"
          className="mr-2 h-4 w-4 text-[var(--gifted-gold-soft)]"
        />
        A gift they will never forget
      </Badge>

      <h1 className="mt-8 max-w-5xl text-balance font-heading text-5xl font-bold leading-[1.04] text-[var(--gifted-ivory)] drop-shadow-[0_16px_54px_rgba(255,93,157,0.08)] sm:text-7xl lg:text-8xl">
        Build a <span className="italic text-[#f3b1ff]">magical</span> birthday
        and anniversary gift website in minutes
      </h1>

      <p className="mt-7 max-w-2xl text-pretty text-base font-medium leading-8 text-[color-mix(in_srgb,var(--gifted-muted)_92%,white)] sm:text-lg">
        Create a guided, interactive gift journey with a secret unlock, photo
        memories, playful mini-surprises and a heartfelt letter. Personalize it,
        preview it live and share one link.
      </p>

      <div className="mt-10 flex w-full max-w-md flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:justify-center">
        <Link
          className={buttonVariants({
            size: "lg",
            className:
              "h-12 rounded-full border border-white/10 bg-[linear-gradient(135deg,#f252a2_0%,#d65fdc_46%,#9d67ff_100%)] px-8 text-white shadow-[0_20px_58px_rgba(208,84,255,0.32),inset_0_1px_0_rgba(255,255,255,0.24)] transition duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_24px_70px_rgba(208,84,255,0.36)] focus-visible:ring-[#f1bf7c]/50 motion-reduce:hover:translate-y-0",
          })}
          href="/admin"
        >
          <LayoutDashboard aria-hidden="true" className="mr-2 h-4 w-4" />
          Create your journey
        </Link>

        <Link
          className={buttonVariants({
            size: "lg",
            variant: "outline",
            className:
              "h-12 rounded-full border-[color-mix(in_srgb,var(--gifted-gold)_34%,transparent)] bg-white/[0.075] px-8 text-white shadow-[0_16px_50px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.12)] transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.13] hover:text-[var(--gifted-gold-soft)] hover:shadow-[0_20px_58px_rgba(0,0,0,0.28)] focus-visible:ring-[#f1bf7c]/50 motion-reduce:hover:translate-y-0",
          })}
          href="/gift/demo-birthday"
        >
          See a live demo
        </Link>
      </div>
    </section>
  );
}
