"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";

import { renderGiftSection } from "@/components/gift/journey/section-registry";
import type { GiftExperienceMode } from "@/components/gift/journey/journey-types";
import type { GiftConfig, GiftSection } from "@/types/gift";

interface JourneyStageProps {
  gift: GiftConfig;
  mode: GiftExperienceMode;
  section: GiftSection;
  direction: 1 | -1;
  reducedMotion: boolean;
  onComplete: () => void;
  onContinue: () => void;
  onRestart: () => void;
}

export function JourneyStage({
  gift,
  mode,
  section,
  direction,
  reducedMotion,
  onComplete,
  onContinue,
  onRestart,
}: JourneyStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    stageRef.current?.focus({ preventScroll: true });
  }, [section.id]);

  return (
    <AnimatePresence custom={direction} mode="wait">
      <motion.div
        key={section.id}
        ref={stageRef}
        tabIndex={-1}
        role="group"
        aria-label={`${section.title} stage`}
        className="outline-none"
        custom={direction}
        initial={reducedMotion ? false : { opacity: 0, x: direction * 36, scale: 0.985 }}
        animate={{ opacity: 1, x: 0 }}
        exit={
          reducedMotion
            ? undefined
            : { opacity: 0, x: direction * -36, scale: 0.985 }
        }
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      >
        {renderGiftSection(section, {
          gift,
          mode,
          isActive: true,
          reducedMotion,
          onComplete,
          onContinue,
          onRestart,
        })}
      </motion.div>
    </AnimatePresence>
  );
}
