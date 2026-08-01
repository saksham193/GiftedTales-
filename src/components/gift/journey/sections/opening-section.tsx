"use client";

import { useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Heart, Sparkles } from "lucide-react";
import { motion, useMotionValue, useSpring } from "motion/react";

import { TeddyBear } from "@/components/gift/graphics/teddy-bear";
import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import { StageFrame } from "@/components/gift/journey/journey-visuals";
import type { EnvelopeState } from "@/lib/gifts/design/opening-visual-states";
import type { OpeningGiftSection } from "@/types/gift";

/** Fixed (not random-per-render) positions so server/client markup always match. */
const fireflies = [
  ["10%", "22%", 0, 3.4],
  ["88%", "16%", 0.6, 3.9],
  ["6%", "68%", 1.1, 3.1],
  ["92%", "62%", 1.6, 3.6],
  ["50%", "8%", 2.1, 3.3],
  ["30%", "84%", 0.4, 4.1],
  ["70%", "80%", 1.4, 3.7],
] as const;

const floatingHearts = [
  ["18%", 0.2, 4.4],
  ["78%", 1.1, 5.1],
  ["44%", 2.0, 4.8],
  ["62%", 0.7, 5.4],
] as const;

function Fireflies({ reducedMotion }: { reducedMotion: boolean }) {
  if (reducedMotion) {
    return null;
  }

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {fireflies.map(([left, top, delay, duration], index) => (
        <motion.span
          key={`${left}-${top}`}
          className="absolute h-1.5 w-1.5 rounded-full bg-[#ffe1a0] shadow-[0_0_10px_rgba(255,225,160,0.9)]"
          style={{ left, top }}
          animate={{ y: [0, -16, 0], opacity: [0.15, 0.9, 0.15] }}
          transition={{ duration, repeat: Infinity, delay: delay + index * 0.05, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

function DriftingHearts({ reducedMotion }: { reducedMotion: boolean }) {
  if (reducedMotion) {
    return null;
  }

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {floatingHearts.map(([left, delay, duration]) => (
        <motion.span
          key={left}
          className="absolute bottom-[8%] text-[#ff8fae]/70"
          style={{ left }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: -220, opacity: [0, 0.8, 0] }}
          transition={{ duration, repeat: Infinity, delay: delay + 1.2, ease: "easeOut" }}
        >
          <Heart className="h-3.5 w-3.5 fill-current" />
        </motion.span>
      ))}
    </div>
  );
}

function EntranceBurst({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.span
      aria-hidden
      className="absolute left-1/2 top-[46%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,206,120,0.55),rgba(255,206,120,0)_68%)]"
      initial={{ opacity: 0, scale: 0.3 }}
      animate={{ opacity: [0, 0.9, 0.35], scale: [0.3, 1.15, 1] }}
      transition={
        reducedMotion
          ? { duration: 0.3 }
          : { duration: 1.6, delay: 0.4, times: [0, 0.5, 1], ease: "easeOut" }
      }
    />
  );
}

function SparkleBurst({ reducedMotion, delay }: { reducedMotion: boolean; delay: number }) {
  if (reducedMotion) {
    return null;
  }

  const points = Array.from({ length: 8 }, (_, index) => index);

  return (
    <span aria-hidden className="absolute left-1/2 top-[46%]">
      {points.map((index) => {
        const angle = (index / points.length) * Math.PI * 2;
        const distance = 62;

        return (
          <motion.span
            key={index}
            className="absolute h-1.5 w-1.5 rounded-full bg-[#fff2c9]"
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.5 }}
            animate={{
              x: Math.cos(angle) * distance,
              y: Math.sin(angle) * distance,
              opacity: [0, 1, 0],
              scale: [0.5, 1, 0.4],
            }}
            transition={{ duration: 0.9, delay, ease: "easeOut" }}
          />
        );
      })}
    </span>
  );
}

export function OpeningSceneView({
  title,
  message,
  senderName,
  eyebrow,
  buttonLabel,
  state,
  reducedMotion,
  titleId,
  onComplete,
  onContinue,
}: {
  title: string;
  message: string;
  senderName: string;
  eyebrow?: string;
  buttonLabel?: string;
  state: EnvelopeState;
  reducedMotion: boolean;
  titleId?: string;
  onComplete?: () => void;
  onContinue?: () => void;
}) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const parallaxX = useSpring(pointerX, { stiffness: 60, damping: 16 });
  const parallaxY = useSpring(pointerY, { stiffness: 60, damping: 16 });
  const frameRef = useRef<HTMLDivElement | null>(null);

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (reducedMotion) {
      return;
    }

    const rect = frameRef.current?.getBoundingClientRect();

    if (!rect) {
      return;
    }

    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(relX * 14);
    pointerY.set(relY * 10);
  }

  return (
    <StageFrame
      atmosphere="parchment"
      reducedMotion={reducedMotion}
      className="py-8 sm:py-10"
      aria-labelledby={titleId}
    >
      <div
        ref={frameRef}
        onPointerMove={handlePointerMove}
        className="relative flex w-full max-w-xl flex-col items-center text-center"
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ x: parallaxX, y: parallaxY }}
        >
          <Fireflies reducedMotion={reducedMotion} />
          <DriftingHearts reducedMotion={reducedMotion} />
        </motion.div>

        <div className="relative flex h-[15.5rem] w-full items-center justify-center sm:h-[17rem]">
          <EntranceBurst reducedMotion={reducedMotion} />
          <SparkleBurst reducedMotion={reducedMotion} delay={2.7} />

          <motion.div
            className="relative"
            initial={reducedMotion ? false : { y: 90, opacity: 0, scale: 0.55 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={
              reducedMotion
                ? { duration: 0.3 }
                : { delay: 1.7, duration: 1.1, type: "spring", stiffness: 120, damping: 13 }
            }
          >
            <span
              aria-hidden
              className="absolute left-1/2 top-[92%] h-6 w-32 -translate-x-1/2 rounded-full bg-black/35 blur-md"
            />
            <TeddyBear size={196} reducedMotion={reducedMotion} />
          </motion.div>
        </div>

        {eyebrow ? (
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reducedMotion ? 0 : 3.0, duration: 0.6 }}
            className="font-sans text-xs font-black uppercase tracking-[0.28em] text-[#e0a870]"
          >
            {eyebrow}
          </motion.p>
        ) : null}

        <motion.h1
          id={titleId}
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reducedMotion ? 0 : 3.2, duration: 0.65 }}
          className="mt-2 text-balance font-heading text-[clamp(1.9rem,5.6vw,3rem)] font-bold leading-[1.08] text-[var(--gold-pale)] drop-shadow-[0_0_26px_rgba(216,166,78,0.32)]"
        >
          {title}
        </motion.h1>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reducedMotion ? 0 : 3.8, duration: 0.6 }}
          className="mt-3 max-w-md text-pretty font-heading text-[clamp(1rem,2.2vw,1.3rem)] font-semibold text-[#ff9cc3]"
        >
          {message}
        </motion.p>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reducedMotion ? 0 : 4.0, duration: 0.5 }}
          className="mt-2 font-heading italic text-sm font-semibold text-[var(--parchment-light)]/75"
        >
          From, {senderName}
        </motion.p>

        <motion.button
          type="button"
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reducedMotion ? 0 : 4.2, duration: 0.55 }}
          whileHover={reducedMotion ? undefined : { y: -2, scale: 1.02 }}
          whileTap={reducedMotion ? undefined : { scale: 0.96 }}
          onClick={() => {
            onComplete?.();
            onContinue?.();
          }}
          className="group relative mt-7 overflow-hidden rounded-full border border-[#d8a64e]/60 bg-[linear-gradient(180deg,rgba(59,29,15,0.75),rgba(20,10,8,0.85))] px-11 py-3.5 text-base font-black text-[var(--gold-pale)] shadow-[0_16px_40px_rgba(0,0,0,0.4),0_0_0_0_rgba(216,166,78,0.5)] transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(0,0,0,0.4),0_0_28px_6px_rgba(216,166,78,0.35)]"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition-all duration-700 group-hover:left-full group-hover:opacity-100"
          />
          <span className="relative inline-flex items-center gap-2.5">
            {buttonLabel ?? "Continue"}
            <Sparkles aria-hidden className="h-4 w-4" />
          </span>
        </motion.button>
      </div>
    </StageFrame>
  );
}

export function OpeningSection({
  gift,
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<OpeningGiftSection>) {
  return (
    <OpeningSceneView
      title={section.content.title}
      message={section.content.message}
      senderName={gift.senderName}
      eyebrow={section.content.eyebrow}
      buttonLabel={section.content.buttonLabel}
      state="open"
      reducedMotion={reducedMotion}
      titleId={`${section.id}-title`}
      onComplete={onComplete}
      onContinue={onContinue}
    />
  );
}
