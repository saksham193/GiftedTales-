import {
  Check,
  Film,
  Gift,
  Heart,
  Image,
  LockKeyhole,
  Mail,
  PartyPopper,
  Puzzle,
  Sparkles,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { GiftSection } from "@/types/gift";

const sectionIcons = {
  opening: Heart,
  curtain: Sparkles,
  pin: LockKeyhole,
  "gift-box": Gift,
  balloons: PartyPopper,
  cake: PartyPopper,
  gallery: Image,
  puzzle: Puzzle,
  "scratch-card": Sparkles,
  "surprise-reveal": Gift,
  letter: Mail,
  finale: Heart,
  timeline: Film,
  unsupported: Sparkles,
};

export function PremiumJourneyProgress({
  sections,
  currentIndex,
  completedSectionIds,
}: {
  sections: GiftSection[];
  currentIndex: number;
  completedSectionIds: string[];
}) {
  return (
    <div
      className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass)] px-3 py-3 shadow-[0_18px_55px_rgba(0,0,0,0.24)] backdrop-blur-xl sm:px-4"
      aria-label="Gift journey progress"
    >
      <div className="mb-3 flex items-center justify-between gap-4 font-sans text-[0.7rem] font-medium uppercase tracking-[0.22em] text-[var(--ivory)]/70">
        <span className="whitespace-nowrap">
          Stage {sections.length ? currentIndex + 1 : 0} of {sections.length}
        </span>
        <span className="truncate text-right text-[var(--muted-rose)]">
          {completedSectionIds.length} complete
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
          const Icon = sectionIcons[section.type] ?? Sparkles;

          return (
            <li key={section.id}>
              <span
                className={cn(
                  "relative flex h-7 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[rgba(255,245,232,0.07)] text-[var(--muted-rose)] shadow-inner",
                  isComplete &&
                    "border-[var(--gold-light)]/65 bg-[rgba(216,166,78,0.18)] text-[var(--gold-pale)] shadow-[0_0_20px_rgba(216,166,78,0.18)]",
                  isCurrent &&
                    "ring-2 ring-[var(--ivory)]/80 ring-offset-2 ring-offset-[var(--midnight-black)]",
                )}
              >
                {isComplete ? (
                  <Check aria-hidden className="h-3.5 w-3.5" />
                ) : (
                  <Icon aria-hidden className="h-3.5 w-3.5" />
                )}
                <span className="sr-only">
                  {section.title}: {isComplete ? "complete" : isCurrent ? "current" : "incomplete"}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
