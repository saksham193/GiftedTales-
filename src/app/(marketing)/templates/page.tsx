import Link from "next/link";
import { Cake, HeartHandshake, MoonStar } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const templates = [
  {
    name: "Magical Night",
    occasion: "Birthday",
    description: "Gold glow, rose accents, wishes, cake, memories and a letter.",
    status: "Live",
    icon: Cake,
  },
  {
    name: "Warm Friendship",
    occasion: "Friendship",
    description: "A kind, memory-first journey for long-distance friends.",
    status: "Live",
    icon: HeartHandshake,
  },
  {
    name: "Moonlit Milestone",
    occasion: "Anniversary",
    description: "A refined dark keepsake for shared milestones and promises.",
    status: "Coming soon",
    icon: MoonStar,
  },
];

export default function TemplatesPage() {
  return (
    <main className="min-h-svh bg-[#0b0614] px-5 py-20 text-[#f8e6ff]">
      <div
        aria-hidden
        className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_50%_0%,rgba(190,77,255,0.22),transparent_36%),radial-gradient(circle_at_50%_100%,rgba(114,18,44,0.42),transparent_44%)]"
      />
      <section className="mx-auto max-w-6xl text-center">
        <Badge className="rounded-full border border-[#ad72d6]/80 bg-white/10 px-5 py-2 text-[#f5d4ff]">
          Theme library
        </Badge>

        <h1 className="mt-6 font-serif text-5xl font-black leading-tight sm:text-6xl">
          Gift templates for magical moments
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-[#c9badc]">
          Templates are powered by the same typed section engine as the demo, so
          each theme can reuse the journey without hardcoded runtime data.
        </p>

        <div className="mt-10 grid gap-5 text-left md:grid-cols-3">
          {templates.map((template) => {
            const Icon = template.icon;

            return (
              <Card
                key={template.name}
                className="rounded-lg border-[#783257]/80 bg-[#1c1028]/88 text-[#f8e6ff] shadow-[0_18px_48px_rgba(0,0,0,0.22)]"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <Icon className="h-9 w-9 text-[#ffd85a]" />
                    <span className="rounded-full border border-white/18 bg-white/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-[#e8d9ff]">
                      {template.status}
                    </span>
                  </div>
                  <p className="mt-5 text-sm font-bold text-[#bda3d5]">
                    {template.occasion}
                  </p>
                  <CardTitle className="text-2xl text-white">
                    {template.name}
                  </CardTitle>
                  <CardDescription className="leading-6 text-[#c9badc]">
                    {template.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center gap-3">
          <Link
            href="/gift/demo-birthday"
            className={buttonVariants({
              size: "lg",
              className:
                "rounded-full bg-gradient-to-r from-[#f053d3] to-[#b96bff] px-8 text-white hover:brightness-110",
            })}
          >
            View live birthday demo
          </Link>
          <Link
            href="/"
            className={buttonVariants({
              size: "lg",
              variant: "outline",
              className:
                "rounded-full border-white/18 bg-white/7 px-8 text-white hover:bg-white/14",
            })}
          >
            Back home
          </Link>
        </div>
      </section>
    </main>
  );
}
