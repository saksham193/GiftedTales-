import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type HomeOccasion = {
  title: string;
  status: "Live" | "Soon";
  description: string;
  icon: LucideIcon;
  accent: string;
};

type OccasionCardProps = {
  occasion: HomeOccasion;
};

export function OccasionCard({ occasion }: OccasionCardProps) {
  const Icon = occasion.icon;
  const isLive = occasion.status === "Live";

  return (
    <article
      className={cn(
        "group relative h-full overflow-hidden rounded-[1.45rem] border bg-[linear-gradient(145deg,rgba(255,255,255,0.095),rgba(255,255,255,0.03)_55%,rgba(255,93,157,0.05))] p-6 text-left shadow-[0_24px_80px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.12)] transition duration-300",
        isLive
          ? "border-[color-mix(in_srgb,var(--gifted-gold)_26%,transparent)] hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--gifted-gold)_58%,transparent)] hover:shadow-[0_28px_96px_rgba(94,25,72,0.4)] motion-reduce:hover:translate-y-0"
          : "border-white/10 opacity-82 hover:shadow-[0_24px_84px_rgba(0,0,0,0.34)]",
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[1.45rem] bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.09),transparent_42%)]"
      />
      <div
        aria-hidden="true"
        className={cn(
          "absolute -right-12 -top-12 h-32 w-32 rounded-full blur-2xl transition duration-300 group-hover:opacity-90",
          isLive
            ? "bg-[color-mix(in_srgb,var(--gifted-rose)_26%,transparent)] opacity-55"
            : "bg-white/10 opacity-25 group-hover:opacity-25",
        )}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--gifted-gold),transparent)] opacity-50"
      />

      <div className="relative flex items-start justify-between gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[color-mix(in_srgb,var(--gifted-gold)_28%,transparent)] bg-[linear-gradient(145deg,rgba(17,7,21,0.96),rgba(24,11,24,0.8))] text-[var(--gifted-gold)] shadow-[0_0_32px_rgba(235,181,103,0.2)]">
          <Icon aria-hidden="true" className="h-7 w-7" />
        </span>
        <span
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-black uppercase tracking-[0.22em]",
            isLive
              ? "border-[color-mix(in_srgb,var(--gifted-gold)_38%,transparent)] bg-[linear-gradient(135deg,rgba(235,181,103,0.16),rgba(255,93,157,0.12))] text-[var(--gifted-gold-soft)] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
              : "border-white/12 bg-white/[0.06] text-[var(--gifted-muted)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
          )}
        >
          {occasion.status}
        </span>
      </div>

      <p className="relative mt-7 text-xs font-black uppercase tracking-[0.34em] text-[var(--gifted-rose)]">
        {occasion.accent}
      </p>
      <h3 className="relative mt-3 font-heading text-3xl font-bold text-[var(--gifted-ivory)]">
        {occasion.title}
      </h3>
      <p className="relative mt-3 leading-7 text-[var(--gifted-muted)]">
        {occasion.description}
      </p>
    </article>
  );
}
