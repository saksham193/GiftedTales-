import { useEffect } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { FinaleGiftSection } from "@/types/gift";

const confetti = [
  ["8%", "14%", "#ff4f91", "0deg"],
  ["18%", "72%", "#8bd3dd", "22deg"],
  ["28%", "32%", "#ffd85a", "-18deg"],
  ["42%", "18%", "#f4b942", "35deg"],
  ["58%", "76%", "#a78bfa", "-30deg"],
  ["72%", "24%", "#ff6f61", "12deg"],
  ["84%", "66%", "#ffd85a", "-10deg"],
  ["90%", "36%", "#f4b942", "28deg"],
  ["12%", "46%", "#fff1c2", "45deg"],
  ["80%", "10%", "#ff4f91", "-42deg"],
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
      className="relative"
      aria-labelledby={`${section.id}-title`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        {!reducedMotion
          ? confetti.map(([left, top, color, rotate], index) => (
              <motion.span
                key={`${left}-${top}`}
                className="absolute h-4 w-2 rounded-full shadow-[0_0_14px_rgba(255,255,255,0.25)]"
                style={{ left, top, backgroundColor: color, rotate }}
                animate={{ y: [0, 30, 0], rotate: [rotate, "180deg", rotate] }}
                transition={{
                  duration: 3.2 + index * 0.18,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))
          : null}
      </div>

      <motion.div
        aria-hidden
        className="relative mb-7 flex h-28 w-28 items-center justify-center rounded-2xl border border-[#b98536]/70 bg-[#09060b]/78 shadow-[0_0_42px_rgba(255,216,90,0.18)]"
        animate={reducedMotion ? undefined : { scale: [1, 1.05, 1], rotate: [0, -2, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="absolute inset-3 rounded-xl bg-gradient-to-br from-[#ffd85a]/35 via-[#ff4f91]/14 to-transparent" />
        <Sparkles
          aria-hidden
          className="relative h-12 w-12 text-[#ffd85a] drop-shadow-[0_0_18px_rgba(255,216,90,0.65)]"
        />
      </motion.div>
      <StageKicker>{section.content.eyebrow ?? "One final wish"}</StageKicker>
      <StageTitle id={`${section.id}-title`} className="mt-4 max-w-3xl">
        {section.content.title}
      </StageTitle>
      <p className="mx-auto mt-5 max-w-xl text-pretty text-base font-semibold leading-7 text-[#d8b87a] sm:text-lg">
        {section.content.message}
      </p>
      <GoldButton type="button" className="mt-9" onClick={onRestart}>
        <RotateCcw aria-hidden className="mr-2 h-4 w-4" />
        {section.content.replayLabel ?? "Replay the journey"}
      </GoldButton>
    </StageFrame>
  );
}
