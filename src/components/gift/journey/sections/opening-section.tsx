import { HeartHandshake } from "lucide-react";
import { motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { OpeningGiftSection } from "@/types/gift";

export function OpeningSection({
  gift,
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<OpeningGiftSection>) {
  return (
    <StageFrame
      className="relative"
      aria-labelledby={`${section.id}-title`}
    >
      <motion.div
        aria-hidden
        className="relative mb-8 flex h-24 w-24 items-center justify-center rounded-full border border-[#b98536]/70 bg-[#160914]/80 shadow-[0_0_42px_rgba(255,216,90,0.18)]"
        animate={reducedMotion ? undefined : { y: [0, -8, 0], scale: [1, 1.04, 1] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="absolute inset-3 rounded-full bg-[radial-gradient(circle_at_45%_30%,rgba(255,255,255,0.28),rgba(255,79,145,0.22)_48%,transparent_72%)]" />
        <HeartHandshake
          className="relative h-11 w-11 text-[#ff79b0] drop-shadow-[0_0_20px_rgba(255,79,145,0.45)]"
          aria-label={section.content.avatarLabel ?? "GiftStory surprise"}
        />
      </motion.div>

      <StageKicker>
        {section.content.eyebrow ?? "Someone made this for you"}
      </StageKicker>
      <StageTitle
        id={`${section.id}-title`}
        className="mt-4 max-w-5xl text-[clamp(2.65rem,8vw,5.2rem)]"
      >
        {section.content.title}
      </StageTitle>
      <p className="mx-auto mt-6 max-w-2xl text-pretty text-base font-semibold leading-7 text-[#d8b87a] sm:text-lg">
        {section.content.message}
      </p>
      <p className="mt-5 text-sm font-bold text-[#b98b4a]">
        From {gift.senderName} to {gift.recipient.nickname ?? gift.recipient.name}
      </p>
      <GoldButton
        type="button"
        className="mt-10"
        onClick={() => {
          onComplete();
          onContinue();
        }}
      >
        {section.content.buttonLabel ?? "Continue ✨"}
      </GoldButton>
    </StageFrame>
  );
}
