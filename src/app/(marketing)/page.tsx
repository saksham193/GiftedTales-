import Link from "next/link";
import { Gift, LayoutDashboard, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const features = [
  {
    title: "Personalized stories",
    description:
      "Create meaningful journeys using photos, messages, music and memories.",
    icon: Gift,
  },
  {
    title: "Interactive experiences",
    description:
      "Add gift boxes, balloons, cakes, letters, games and animated surprises.",
    icon: Sparkles,
  },
  {
    title: "Reusable dashboard",
    description:
      "Create different gifts from one admin system without editing code.",
    icon: LayoutDashboard,
  },
];

export default function HomePage() {
  return (
    <main className="min-h-svh bg-background">
      <section className="mx-auto flex max-w-6xl flex-col items-center px-5 py-24 text-center sm:py-32">
        <Badge variant="secondary">Milestone 1 foundation</Badge>

        <h1 className="mt-6 max-w-4xl text-balance text-4xl font-bold tracking-tight sm:text-6xl">
          Turn memories into interactive digital gifts
        </h1>

        <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
          Build personalized websites for birthdays, friendships,
          anniversaries and meaningful occasions.
        </p>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link
            className={buttonVariants({ size: "lg" })}
            href="/gift/demo-birthday"
          >
            <Gift className="mr-2 h-4 w-4" />
            View demo gift
          </Link>

          <Link
            className={buttonVariants({ size: "lg", variant: "outline" })}
            href="/admin"
          >
            Open admin foundation
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-5 pb-24 md:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <Card key={feature.title}>
              <CardHeader>
                <Icon className="mb-3 h-8 w-8" />
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>

              <CardContent>
                <CardDescription className="leading-6">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </section>
    </main>
  );
}
