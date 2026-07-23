import type { GiftConfig, GiftSection } from "@/types/gift";

export interface GiftSectionComponentProps<TSection extends GiftSection> {
  gift: GiftConfig;
  section: TSection;
  isActive: boolean;
  reducedMotion: boolean;
  onComplete: () => void;
  onContinue: () => void;
  onRestart: () => void;
}

export interface JourneySnapshot {
  currentSectionId: string;
  completedSectionIds: string[];
}
