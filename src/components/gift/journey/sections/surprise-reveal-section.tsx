"use client";

import { useEffect } from "react";
import { Heart, Sparkles } from "lucide-react";
import { motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { SurpriseRevealGiftSection } from "@/types/gift";

const confetti = [
  ["5%", "40%", "#ff4f91", "-15deg"],
  ["12%", "18%", "#ffd85a", "20deg"],
  ["18%", "74%", "#8bd3dd", "42deg"],
  ["28%", "28%", "#f4b942", "-35deg"],
  ["38%", "78%", "#a78bfa", "18deg"],
  ["61%", "24%", "#ff6f61", "-10deg"],
  ["68%", "70%", "#ffd85a", "28deg"],
  ["82%", "22%", "#ff4f91", "-42deg"],
  ["91%", "62%", "#8bd3dd", "12deg"],
] as const;

export function SurpriseRevealSection({
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<SurpriseRevealGiftSection>) {
  useEffect(() => {
    onComplete();
  }, [onComplete]);

  return (
    <StageFrame className="relative" aria-labelledby={`${section.id}-title`}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {!reducedMotion
          ? confetti.map(([left, top, color, rotate], index) => (
              <motion.span
                key={`${left}-${top}`}
                className="absolute h-4 w-3 rounded-sm shadow-[0_0_14px_rgba(255,255,255,0.2)]"
                style={{ left, top, backgroundColor: color, rotate }}
                animate={{ y: [0, 22, 0], rotate: [rotate, "190deg", rotate] }}
                transition={{
                  duration: 3 + index * 0.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))
          : null}
      </div>

      <StageTitle id={`${section.id}-title`} className="sm:text-5xl">
        {section.content.title}
      </StageTitle>
      <StageKicker className="mt-3">
        {section.content.eyebrow ?? "You uncovered it"}
      </StageKicker>
      <p className="mx-auto mt-2 max-w-lg font-semibold text-[#d8b87a]">
        {section.content.message}
      </p>

      <motion.div
        className="relative mt-7 w-[min(82vw,24rem)] overflow-hidden rounded-2xl border border-[#6da6ff]/40 bg-[radial-gradient(circle_at_24%_16%,rgba(255,255,255,0.18),transparent_30%),linear-gradient(135deg,#20235e,#32206a_45%,#102238)] p-8 text-left shadow-[0_0_34px_rgba(98,172,255,0.34),0_28px_72px_rgba(0,0,0,0.45)]"
        initial={reducedMotion ? false : { opacity: 0, y: 22, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: "easeOut" }}
      >
        <Sparkles aria-hidden className="h-8 w-8 text-[#ffd85a]" />
        <h2 className="mt-4 text-3xl font-black text-white">
          {section.content.cardTitle}
        </h2>
        {section.content.cardSubtitle ? (
          <p className="mt-2 inline-flex bg-[#005fff]/75 px-2 py-1 text-base font-black text-white">
            {section.content.cardSubtitle}
          </p>
        ) : null}
        <Heart
          aria-hidden
          className="absolute right-5 top-5 h-7 w-7 fill-[#ff4f91] text-[#ff4f91]"
        />
      </motion.div>

      <GoldButton type="button" className="mt-7" onClick={onContinue}>
        {section.content.buttonLabel ?? "Continue"}
      </GoldButton>
    </StageFrame>
  );
}
