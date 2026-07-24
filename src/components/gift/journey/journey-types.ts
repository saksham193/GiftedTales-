import type { GiftConfig, GiftSection } from "@/types/gift";

export type GiftExperienceMode =
  | {
      type: "public";
    }
  | {
      type: "draft-preview";
      progressKey: string;
    };

export interface GiftSectionComponentProps<TSection extends GiftSection> {
  gift: GiftConfig;
  section: TSection;
  mode: GiftExperienceMode;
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
