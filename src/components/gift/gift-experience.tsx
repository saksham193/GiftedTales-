"use client";

import { GiftJourney } from "@/components/gift/journey/gift-journey";
import type { GiftExperienceMode } from "@/components/gift/journey/journey-types";
import type { GiftConfig } from "@/types/gift";

export type { GiftExperienceMode };

interface GiftExperienceProps {
  gift: GiftConfig;
  mode?: GiftExperienceMode;
}

export function GiftExperience({
  gift,
  mode = { type: "public" },
}: GiftExperienceProps) {
  return <GiftJourney gift={gift} mode={mode} />;
}
