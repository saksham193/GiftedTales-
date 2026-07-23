import Image from "next/image";
import Link from "next/link";
import {
  Gift,
  LayoutDashboard,
  MoonStar,
  PartyPopper,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const occasions = [
  {
    title: "Birthday",
    status: "Live",
    description: "A glowing surprise journey with PIN, cake, wishes and a letter.",
    icon: PartyPopper,
  },
  {
    title: "Friendship",
    status: "Live",
    description: "Warm memories and kind words for the people who make life lighter.",
    icon: Sparkles,
  },
  {
    title: "Anniversary",
    status: "Soon",
    description: "A polished keepsake for milestones, vows and shared timelines.",
    icon: MoonStar,
  },
];

const steps = [
  "Choose a theme",
  "Add memories",
  "Preview the journey",
  "Share one private link",
];

export default function HomePage() {
  return (
    <main className="min-h-svh overflow-hidden bg-[#0b0614] text-[#f8e6ff]">
      <nav className="sticky top-0 z-20 border-b border-white/10 bg-[#160929]/86 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-3 font-black">
            <Image
              src="/favicon.svg"
              alt=""
              width={30}
              height={30}
              className="drop-shadow-[0_0_18px_rgba(255,79,145,0.45)]"
            />
            <span>GiftStory</span>
          </Link>
          <div className="hidden items-center gap-8 text-sm font-bold text-[#cab7df] md:flex">
            <Link href="/templates" className="hover:text-white">
              Occasions
            </Link>
            <a href="#how-it-works" className="hover:text-white">
              How it works
            </a>
            <a href="#pricing" className="hover:text-white">
              Pricing
            </a>
            <a href="#faq" className="hover:text-white">
              FAQ
            </a>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className={buttonVariants({
                size: "lg",
                className:
                  "rounded-full bg-gradient-to-r from-[#f052d4] to-[#884dff] px-5 text-white shadow-[0_0_24px_rgba(160,72,255,0.36)] hover:brightness-110",
              })}
            >
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Dashboard
            </Link>
            <Link
              href="/gift/demo-birthday"
              className={buttonVariants({
                size: "lg",
                variant: "outline",
                className:
                  "hidden rounded-full border-white/20 bg-white/8 px-5 text-white hover:bg-white/14 sm:inline-flex",
              })}
            >
              Create now
            </Link>
          </div>
        </div>
      </nav>

      <section className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl flex-col items-center px-5 pb-20 pt-20 text-center">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_10%,rgba(190,77,255,0.28),transparent_34%),radial-gradient(circle_at_50%_100%,rgba(114,18,44,0.45),transparent_42%)]"
        />
        <Badge className="rounded-full border border-[#ad72d6]/80 bg-white/10 px-5 py-2 text-[#f5d4ff]">
          <Sparkles className="mr-2 h-4 w-4 text-[#ffd85a]" />
          A gift they will never forget
        </Badge>

        <h1 className="mt-7 max-w-4xl text-balance font-serif text-5xl font-black leading-tight text-[#fff3ff] sm:text-7xl">
          Build a <span className="italic text-[#f3b1ff]">magical</span> birthday
          and anniversary gift website in minutes
        </h1>

        <p className="mt-6 max-w-2xl text-pretty text-lg font-medium leading-8 text-[#c9badc]">
          Create a guided, interactive gift journey with a secret unlock, photo
          memories, playful mini-surprises and a heartfelt letter. Personalize it,
          preview it live and share one link.
        </p>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link
            className={buttonVariants({
              size: "lg",
              className:
                "rounded-full bg-gradient-to-r from-[#f053d3] to-[#b96bff] px-9 text-white shadow-[0_18px_48px_rgba(208,84,255,0.28)] hover:brightness-110",
            })}
            href="/admin"
          >
            Create your journey
          </Link>

          <Link
            className={buttonVariants({
              size: "lg",
              variant: "outline",
              className:
                "rounded-full border-white/18 bg-white/7 px-9 text-white hover:bg-white/14",
            })}
            href="/gift/demo-birthday"
          >
            See a live demo
          </Link>
        </div>

        <section className="mt-28 w-full" aria-labelledby="occasions-title">
          <h2
            id="occasions-title"
            className="font-serif text-4xl font-black text-[#ffe6ff] sm:text-5xl"
          >
            Made for every occasion
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[#c9badc]">
            Birthday and friendship journeys are live today. More occasions are
            queued for the reusable section engine.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {occasions.map((occasion) => {
              const Icon = occasion.icon;

              return (
                <Card
                  key={occasion.title}
                  className="rounded-lg border-[#783257]/80 bg-[#1c1028]/88 text-left text-[#f8e6ff] shadow-[0_18px_48px_rgba(0,0,0,0.22)]"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <Icon className="h-9 w-9 text-[#ffd85a]" />
                      <span className="rounded-full border border-white/18 bg-white/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-[#e8d9ff]">
                        {occasion.status}
                      </span>
                    </div>
                    <CardTitle className="mt-5 text-2xl text-white">
                      {occasion.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="leading-6 text-[#c9badc]">
                      {occasion.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section
          id="how-it-works"
          className="mt-20 w-full border-t border-white/10 pt-12"
          aria-labelledby="how-title"
        >
          <h2 id="how-title" className="font-serif text-3xl font-black">
            A polished journey, without custom code
          </h2>
          <div className="mt-7 grid gap-3 sm:grid-cols-4">
            {steps.map((step, index) => (
              <div
                key={step}
                className="rounded-lg border border-white/10 bg-white/[0.06] p-5 text-left"
              >
                <p className="text-sm font-black text-[#ffd85a]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-3 font-bold text-white">{step}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="pricing"
          className="mt-16 w-full rounded-lg border border-[#783257]/80 bg-[#160914]/78 p-8"
          aria-labelledby="pricing-title"
        >
          <h2 id="pricing-title" className="font-serif text-3xl font-black">
            Simple launch pricing
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-[#c9badc]">
            The current build focuses on the public gift experience. Payments and
            customer accounts are intentionally saved for a later milestone.
          </p>
        </section>

        <section id="faq" className="mt-10 pb-6 text-sm text-[#a99bbb]">
          Demo content is fictional and safe for local development.
        </section>
      </section>

      <Link
        href="/gift/demo-birthday"
        aria-label="Open the live demo gift"
        className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#22d46b] text-[#042811] shadow-[0_18px_36px_rgba(34,212,107,0.28)] transition hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#22d46b]/45"
      >
        <Gift aria-hidden className="h-6 w-6" />
      </Link>
    </main>
  );
}
