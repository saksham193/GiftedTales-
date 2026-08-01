"use client";

import { Button } from "@/components/ui/button";

interface GiftErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GiftError({ reset }: GiftErrorProps) {
  return (
    <main className="flex min-h-svh items-center justify-center bg-[#090514] px-5 text-center text-[#fff7ed]">
      <section className="max-w-md">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-white/60">
          Gifted Tales
        </p>

        <h1 className="mt-4 text-4xl font-semibold">
          This gift needs a moment
        </h1>

        <p className="mt-4 leading-7 text-white/70">
          The experience could not be loaded right now. Please try again in a
          moment.
        </p>

        <Button className="mt-7 rounded-full px-8" onClick={reset}>
          Try again
        </Button>
      </section>
    </main>
  );
}
