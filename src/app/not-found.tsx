import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[#050309] px-5 text-center text-[#fff3bf]">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,rgba(82,10,14,0.7),transparent_42%),radial-gradient(circle_at_50%_20%,rgba(45,8,40,0.42),transparent_46%)]"
      />
      <div className="relative">
        <Sparkles
          aria-hidden
          className="mx-auto h-10 w-10 text-[#ffd85a] drop-shadow-[0_0_24px_rgba(255,216,90,0.45)]"
        />
        <p className="mt-6 text-sm font-black uppercase tracking-[0.28em] text-[#b98536]">
          Gift not found
        </p>

        <h1 className="mt-4 text-balance text-4xl font-black text-[#ffd85a] drop-shadow-[0_0_24px_rgba(255,216,90,0.22)]">
          This surprise is unavailable
        </h1>

        <p className="mx-auto mt-4 max-w-md font-semibold leading-7 text-[#d8b87a]">
          The link may be incorrect, expired, unpublished or no longer active.
        </p>

        <Link
          className={buttonVariants({
            className:
              "mt-7 rounded-full border border-[#b98536]/70 bg-[#09060b]/78 px-7 text-[#ffe680] hover:border-[#ffd85a] hover:bg-[#160914]",
          })}
          href="/"
        >
          <ArrowLeft aria-hidden className="mr-2 h-4 w-4" />
          Return home
        </Link>
      </div>
    </main>
  );
}
