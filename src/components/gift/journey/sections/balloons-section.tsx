"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PartyPopper, Sparkles } from "lucide-react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { BalloonsGiftSection } from "@/types/gift";

const offsets = ["mt-2", "mt-9", "mt-0", "mt-10", "mt-14", "mt-6"] as const;
const burstColors = ["#fff", "#ffd85a", "#ff9ec4"];

function PopBurst({ color }: { color: string }) {
  const pieces = Array.from({ length: 10 }, (_, index) => index);

  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {pieces.map((index) => {
        const angle = (index / pieces.length) * Math.PI * 2;
        const distance = 34 + (index % 3) * 10;

        return (
          <motion.span
            key={index}
            className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: burstColors[index % burstColors.length] }}
            initial={{ x: "-50%", y: "-50%", opacity: 1, scale: 1 }}
            animate={{
              x: `calc(-50% + ${Math.cos(angle) * distance}px)`,
              y: `calc(-50% + ${Math.sin(angle) * distance}px)`,
              opacity: 0,
              scale: 0.3,
            }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          />
        );
      })}
      <motion.span
        className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ backgroundColor: color, opacity: 0.5 }}
        initial={{ scale: 0.3, opacity: 0.6 }}
        animate={{ scale: 2.2, opacity: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      />
    </span>
  );
}

export function BalloonsSection({
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<BalloonsGiftSection>) {
  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const [burstId, setBurstId] = useState<string | null>(null);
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
    setBurstId(id);
    window.setTimeout(() => setBurstId((current) => (current === id ? null : current)), 550);
  }

  return (
    <StageFrame atmosphere="game" reducedMotion={reducedMotion} aria-labelledby={`${section.id}-title`}>
      <StageKicker>{section.content.subtitle ?? "Tap each balloon to reveal a wish"}</StageKicker>
      <StageTitle id={`${section.id}-title`} className="mt-3 sm:text-5xl">
        {section.content.title}
      </StageTitle>

      <div
        className="mx-auto mt-8 flex max-w-lg flex-wrap items-start justify-center gap-x-7 gap-y-1"
        data-journey-no-swipe
      >
        {wishes.map((wish, index) => {
          const isPopped = poppedIds.includes(wish.id);
          const style = {
            background: `radial-gradient(circle at 30% 22%, rgba(255,255,255,0.95), ${wish.color} 38%, #4a0e24 100%)`,
          } satisfies CSSProperties;

          return (
            <span key={wish.id} className={`relative ${offsets[index % offsets.length]}`}>
              <motion.button
                type="button"
                aria-label={`Pop balloon ${wish.label}`}
                disabled={isPopped}
                className="relative h-28 w-20 touch-manipulation rounded-[52%_52%_48%_48%] shadow-[0_22px_36px_rgba(0,0,0,0.32),inset_-8px_-10px_20px_rgba(0,0,0,0.18),inset_6px_8px_16px_rgba(255,255,255,0.28)] transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/70 disabled:pointer-events-none sm:h-32 sm:w-24"
                style={style}
                whileHover={isPopped ? undefined : { scale: 1.05 }}
                whileTap={isPopped ? undefined : { scale: 0.92 }}
                animate={
                  isPopped
                    ? reducedMotion
                      ? { opacity: 0, scale: 0.9 }
                      : { opacity: [1, 1, 0], scale: [1, 1.18, 0.35], y: [0, -4, -18] }
                    : reducedMotion
                      ? { opacity: 1, scale: 1, y: 0 }
                      : { opacity: 1, scale: 1, y: [0, -9, 0], rotate: [-1.5, 1.5, -1.5] }
                }
                transition={
                  isPopped
                    ? { duration: reducedMotion ? 0.2 : 0.32, times: reducedMotion ? undefined : [0, 0.35, 1], ease: "easeOut" }
                    : {
                        duration: 3.3 + index * 0.15,
                        repeat: reducedMotion ? 0 : Infinity,
                        ease: "easeInOut",
                      }
                }
                onClick={() => popWish(wish.id)}
              >
                <span
                  aria-hidden
                  className="absolute left-[38%] top-[16%] h-3 w-2 rounded-full bg-white/70 blur-[1px]"
                />
                <span
                  aria-hidden
                  className="absolute left-1/2 bottom-[-6px] h-2.5 w-2.5 -translate-x-1/2 rotate-45 rounded-[2px]"
                  style={{ backgroundColor: wish.color }}
                />
                <span
                  aria-hidden
                  className="absolute left-1/2 top-full h-14 w-px -translate-x-1/2 bg-[#9d7a68]/80"
                />
              </motion.button>
              <AnimatePresence>
                {burstId === wish.id ? <PopBurst color={wish.color} /> : null}
              </AnimatePresence>
            </span>
          );
        })}
      </div>

      <div className="mt-8 min-h-20" aria-live="polite">
        <AnimatePresence mode="wait">
          {lastWish ? (
            <motion.p
              key={lastWish.id}
              initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.32 }}
              className="mx-auto flex max-w-md items-start gap-2.5 rounded-2xl border border-[#9a3f67]/80 bg-[#240811]/82 px-5 py-4 text-sm font-black text-[#ffe9a6] shadow-[0_12px_40px_rgba(0,0,0,0.28),0_0_24px_rgba(255,79,145,0.14)]"
            >
              <Sparkles aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-light)]" />
              {lastWish.message}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="mt-2 flex flex-col items-center gap-2">
        <div className="h-2 w-56 overflow-hidden rounded-full bg-white/10 sm:w-64">
          <motion.span
            className="block h-full rounded-full bg-[linear-gradient(90deg,#ff4f91,#ffd85a)] shadow-[0_0_14px_rgba(255,79,145,0.5)]"
            animate={{ width: `${(poppedCount / Math.max(wishes.length, 1)) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <p className="inline-flex items-center gap-2 rounded-full border border-[#6f411d]/80 bg-[#09060b]/72 px-6 py-2.5 text-sm font-black text-[#e8c07a]">
          <PartyPopper aria-hidden className="h-4 w-4" />
          {section.content.progressLabel ?? "Popped"} {poppedCount}/{wishes.length}
        </p>
      </div>

      {allPopped ? (
        <GoldButton type="button" className="mt-6" onClick={onContinue}>
          {section.content.buttonLabel ?? "Continue"}
        </GoldButton>
      ) : null}
    </StageFrame>
  );
}
