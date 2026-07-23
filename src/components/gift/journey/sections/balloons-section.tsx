"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { BalloonsGiftSection } from "@/types/gift";

const offsets = ["mt-1", "mt-7", "mt-0", "mt-8", "mt-12", "mt-10"] as const;

export function BalloonsSection({
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<BalloonsGiftSection>) {
  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const [lastWishId, setLastWishId] = useState<string | null>(null);
  const wishes = section.content.wishes;
  const poppedCount = poppedIds.length;
  const allPopped = poppedCount >= wishes.length;

  const lastWish = useMemo(
    () => wishes.find((wish) => wish.id === lastWishId) ?? null,
    [lastWishId, wishes],
  );

  useEffect(() => {
    if (allPopped) {
      onComplete();
    }
  }, [allPopped, onComplete]);

  function popWish(id: string) {
    if (poppedIds.includes(id)) {
      return;
    }

    setPoppedIds((current) => [...current, id]);
    setLastWishId(id);
  }

  return (
    <StageFrame aria-labelledby={`${section.id}-title`}>
      <StageKicker>{section.content.subtitle ?? "Tap each balloon to reveal a wish"}</StageKicker>
      <StageTitle id={`${section.id}-title`} className="mt-3 sm:text-5xl">
        {section.content.title}
      </StageTitle>
      <div
        className="mx-auto mt-6 flex max-w-lg flex-wrap items-start justify-center gap-x-7 gap-y-1"
        data-journey-no-swipe
      >
        {wishes.map((wish, index) => {
          const isPopped = poppedIds.includes(wish.id);
          const style = {
            background: `radial-gradient(circle at 32% 24%, rgba(255,255,255,0.92), ${wish.color} 36%, #5b102b 100%)`,
          } satisfies CSSProperties;

          return (
            <motion.button
              key={wish.id}
              type="button"
              aria-label={`Pop balloon ${wish.label}`}
              disabled={isPopped}
              className={`${offsets[index % offsets.length]} relative h-28 w-20 touch-manipulation rounded-[52%_52%_48%_48%] shadow-[0_20px_32px_rgba(0,0,0,0.28)] transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/70 disabled:pointer-events-none sm:h-32 sm:w-24`}
              style={style}
              animate={
                isPopped
                  ? { opacity: 0, scale: 1.45, y: -12 }
                  : reducedMotion
                    ? { opacity: 1, scale: 1, y: 0 }
                    : { opacity: 1, scale: 1, y: [0, -8, 0] }
              }
              transition={{
                duration: isPopped ? 0.28 : 3.1 + index * 0.15,
                repeat: isPopped || reducedMotion ? 0 : Infinity,
                ease: "easeInOut",
              }}
              onClick={() => popWish(wish.id)}
            >
              <span
                aria-hidden
                className="absolute left-1/2 top-full h-14 w-px -translate-x-1/2 bg-[#9d7a68]/80"
              />
            </motion.button>
          );
        })}
      </div>

      <div className="mt-7 min-h-14" aria-live="polite">
        {lastWish ? (
          <p className="mx-auto max-w-md rounded-2xl border border-[#9a3f67]/80 bg-[#240811]/82 px-5 py-4 text-sm font-black text-[#ffe9a6] shadow-[0_12px_40px_rgba(0,0,0,0.25)]">
            {lastWish.message}
          </p>
        ) : null}
      </div>

      <p className="mt-4 rounded-full border border-[#6f411d]/80 bg-[#09060b]/72 px-7 py-4 text-lg font-black text-[#b98536]">
        {section.content.progressLabel ?? "Popped"} {poppedCount}/{wishes.length}
      </p>

      {allPopped ? (
        <GoldButton type="button" className="mt-6" onClick={onContinue}>
          {section.content.buttonLabel ?? "Continue"}
        </GoldButton>
      ) : null}
    </StageFrame>
  );
}
