"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence } from "motion/react";

import { SceneTransition } from "@/components/gift/design/scene-transition";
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
      <SceneTransition
        key={section.id}
        ref={stageRef}
        tabIndex={-1}
        role="group"
        aria-label={`${section.title} stage`}
        className="outline-none"
        direction={direction}
        reducedMotion={reducedMotion}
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
      </SceneTransition>
    </AnimatePresence>
  );
}
