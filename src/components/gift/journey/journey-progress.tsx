import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import type { GiftSection } from "@/types/gift";

interface JourneyProgressProps {
  sections: GiftSection[];
  currentIndex: number;
  completedSectionIds: string[];
}

export function JourneyProgress({
  sections,
  currentIndex,
  completedSectionIds,
}: JourneyProgressProps) {
  return (
    <div
      className="rounded-2xl border border-white/12 bg-black/18 px-3 py-3 shadow-[0_18px_55px_rgba(0,0,0,0.22)] backdrop-blur-xl sm:px-4"
      aria-label="Gift journey progress"
    >
      <div className="mb-3 flex items-center justify-between gap-4 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-white/70">
        <span className="whitespace-nowrap">
          Stage {sections.length ? currentIndex + 1 : 0} of {sections.length}
        </span>
        <span className="truncate text-right text-white/55">
          {completedSectionIds.length} completed
        </span>
      </div>
      <ol
        className="grid gap-2"
        style={{
          gridTemplateColumns: `repeat(${Math.max(sections.length, 1)}, minmax(0, 1fr))`,
        }}
      >
        {sections.map((section, index) => {
          const isCurrent = index === currentIndex;
          const isComplete = completedSectionIds.includes(section.id);

          return (
            <li key={section.id}>
              <span
                className={cn(
                  "relative flex h-3 overflow-hidden rounded-full border border-white/16 bg-white/12 shadow-inner",
                  isComplete &&
                    "border-white/30 bg-gradient-to-r from-[var(--gift-secondary)] via-white/70 to-[var(--gift-primary)] shadow-[0_0_20px_rgba(255,255,255,0.18)]",
                  isCurrent &&
                    "ring-2 ring-white/80 ring-offset-2 ring-offset-[#13091f]",
                )}
              >
                {isCurrent ? (
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/55 to-transparent opacity-80"
                  />
                ) : null}
                <span className="sr-only">
                  {section.title}: {isComplete ? "complete" : "incomplete"}
                </span>
              </span>
              {isComplete ? (
                <Check aria-hidden className="mx-auto mt-1 h-3 w-3 text-white/70" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
