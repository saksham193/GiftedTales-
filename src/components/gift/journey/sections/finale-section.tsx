import { useEffect } from "react";
import Image from "next/image";
import { RotateCcw } from "lucide-react";
import { motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { FinaleGiftSection } from "@/types/gift";

// Floating gold dust motes drifting across the heart, matching the
// "sparkles from the projector beam" idle animation used elsewhere.
const dustMotes = [
  ["10%", "22%", 0],
  ["88%", "16%", 0.5],
  ["18%", "78%", 1],
  ["80%", "70%", 1.5],
  ["50%", "8%", 2],
  ["30%", "50%", 2.5],
  ["68%", "44%", 3],
] as const;

export function FinaleSection({
  section,
  reducedMotion,
  onComplete,
  onRestart,
}: GiftSectionComponentProps<FinaleGiftSection>) {
  useEffect(() => {
    onComplete();
  }, [onComplete]);

  return (
    <StageFrame
      atmosphere="finale"
      reducedMotion={reducedMotion}
      className="relative overflow-hidden px-0 py-0"
      aria-labelledby={`${section.id}-title`}
    >
      {/* State 1A: full-bleed cinematic background, fades in on entry */}
      <motion.div
        aria-hidden
        className="absolute inset-0 -z-10"
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        <Image
          src="/gift-assets/finale/finale-heart-clean.webp"
          alt=""
          fill
          unoptimized
          priority
          sizes="100vw"
          className="object-cover"
        />
        {/* the "living heart" pulse — brightens/dims the whole light
            formation in sync, rather than a cheap text pulse */}
        <motion.div
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(255,92,143,0.28),transparent_46%)]"
          animate={
            reducedMotion
              ? undefined
              : { opacity: [0.35, 0.85, 0.35] }
          }
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* darken the lower third so text stays readable, per the plan */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#0a0509] via-[#0a0509]/70 to-transparent" />
        <div className="absolute inset-0 bg-[#0a0509]/10" />

        {!reducedMotion
          ? dustMotes.map(([left, top, delay]) => (
              <motion.span
                key={`${left}-${top}`}
                className="absolute h-1.5 w-1.5 rounded-full bg-[#ffd9a0] shadow-[0_0_10px_rgba(255,217,160,0.85)]"
                style={{ left, top }}
                animate={{ y: [0, -22, 0], opacity: [0.2, 0.9, 0.2] }}
                transition={{ duration: 3.8, repeat: Infinity, delay, ease: "easeInOut" }}
              />
            ))
          : null}
      </motion.div>

      {/* State 1B: personalised text + button, lower third */}
      <div className="relative flex min-h-[70vh] w-full flex-col items-center justify-end px-4 pb-10 pt-32 sm:min-h-[75vh] sm:px-8 sm:pb-14">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="flex flex-col items-center"
        >
          <StageKicker>{section.content.eyebrow ?? "One final wish"}</StageKicker>
          <StageTitle
            id={`${section.id}-title`}
            className="mt-4 max-w-3xl drop-shadow-[0_2px_18px_rgba(0,0,0,0.6)]"
          >
            {section.content.title}
          </StageTitle>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-base font-semibold leading-7 text-[var(--parchment)] drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] sm:text-lg">
            {section.content.message}
          </p>
          <GoldButton type="button" className="mt-9" onClick={onRestart}>
            <RotateCcw aria-hidden className="mr-2 h-4 w-4" />
            {section.content.replayLabel ?? "Replay the journey"}
          </GoldButton>
        </motion.div>
      </div>
    </StageFrame>
  );
}
