"use client";

import { GiftJourney } from "@/components/gift/journey/gift-journey";
import type { GiftConfig } from "@/types/gift";

interface GiftExperienceProps {
  gift: GiftConfig;
}

export function GiftExperience({ gift }: GiftExperienceProps) {
  return <GiftJourney gift={gift} />;
}
