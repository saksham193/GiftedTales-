import type { GiftThemeId } from "@/lib/gifts/design/theme-types";

export type Occasion = "birthday" | "friendship" | "anniversary";

export type GiftStatus = "draft" | "published" | "archived";

export type MemoryLayout = "polaroid" | "cinema" | "scrapbook";

export type GiftGameType = "sliding-puzzle" | "memory-match";

export type GiftSectionType =
  | ImplementedGiftSectionType
  | "timeline";

export type ImplementedGiftSectionType =
  | "opening"
  | "curtain"
  | "pin"
  | "gift-box"
  | "balloons"
  | "cake"
  | "gallery"
  | "puzzle"
  | "scratch-card"
  | "surprise-reveal"
  | "letter"
  | "finale";

export interface GiftRecipient {
  name: string;
  nickname?: string;
}

export interface GiftTheme {
  id: GiftThemeId;
  name: string;
  background: string;
  primary: string;
  secondary: string;
  text: string;
}

export interface BaseGiftSection<TType extends string, TContent> {
  id: string;
  type: TType;
  title: string;
  enabled: boolean;
  order: number;
  content: TContent;
}

export interface OpeningSectionContent {
  eyebrow?: string;
  title: string;
  message: string;
  buttonLabel?: string;
  avatarLabel?: string;
}

export interface CurtainSectionContent {
  title?: string;
  buttonLabel?: string;
}

export interface PinSectionContent {
  title: string;
  subtitle?: string;
  pinHint?: string;
  pinLength?: number;
  showDemoPin?: boolean;
  legacyDemoPin?: string;
  successMessage?: string;
}

export interface GiftBoxSectionContent {
  title: string;
  instruction?: string;
  revealTitle?: string;
  revealMessage: string;
  buttonLabel?: string;
  wishes?: BalloonWish[];
}

export interface BalloonWish {
  id: string;
  label: string;
  message: string;
  color: string;
}

export interface BalloonsSectionContent {
  title: string;
  subtitle?: string;
  progressLabel?: string;
  buttonLabel?: string;
  wishes: BalloonWish[];
}

export interface CakeSectionContent {
  title: string;
  subtitle?: string;
  recipientDisplayName?: string;
  birthDate: string;
  candleNumbers?: string;
  cakeId?: "classic-pink" | "chocolate" | "vanilla" | "rainbow" | "red-velvet";
  tapInstruction?: string;
  blownMessage?: string;
  buttonLabel?: string;
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  alt: string;
  caption: string;
  dateLabel?: string;
}

export interface GallerySectionContent {
  layout: MemoryLayout;
  title: string;
  description?: string;
  hint?: string;
  buttonLabel?: string;
  items: GalleryItem[];
}

export interface SlidingPuzzleSectionContent {
  gameType: "sliding-puzzle";
  title: string;
  subtitle?: string;
  imageUrl: string;
  alt: string;
  shuffleLabel?: string;
  solveLabel?: string;
  buttonLabel?: string;
}

export interface MemoryMatchPair {
  id: string;
  label: string;
  symbol: string;
}

export interface MemoryMatchSectionContent {
  gameType: "memory-match";
  title: string;
  subtitle?: string;
  pairs?: MemoryMatchPair[];
  shuffleLabel?: string;
  buttonLabel?: string;
}

export type PuzzleSectionContent =
  | SlidingPuzzleSectionContent
  | MemoryMatchSectionContent;

export interface ScratchCardSectionContent {
  title: string;
  subtitle?: string;
  coverTitle?: string;
  coverHint?: string;
  hiddenTitle: string;
  hiddenMessage: string;
  imageUrl?: string;
  revealLabel?: string;
  buttonLabel?: string;
}

export interface SurpriseRevealSectionContent {
  eyebrow?: string;
  title: string;
  message: string;
  cardTitle: string;
  cardSubtitle?: string;
  buttonLabel?: string;
}

export interface LetterSectionContent {
  title: string;
  envelopeLabel?: string;
  salutation?: string;
  paragraphs: string[];
  signature: string;
  showFullLetterLabel?: string;
}

export interface FinaleSectionContent {
  eyebrow?: string;
  title: string;
  message: string;
  replayLabel?: string;
}

export interface UnsupportedSectionContent {
  message?: string;
}

export type OpeningGiftSection = BaseGiftSection<
  "opening",
  OpeningSectionContent
>;

export type CurtainGiftSection = BaseGiftSection<
  "curtain",
  CurtainSectionContent
>;

export type PinGiftSection = BaseGiftSection<"pin", PinSectionContent>;

export type GiftBoxGiftSection = BaseGiftSection<
  "gift-box",
  GiftBoxSectionContent
>;

export type BalloonsGiftSection = BaseGiftSection<
  "balloons",
  BalloonsSectionContent
>;

export type CakeGiftSection = BaseGiftSection<"cake", CakeSectionContent>;

export type GalleryGiftSection = BaseGiftSection<
  "gallery",
  GallerySectionContent
>;

export type PuzzleGiftSection = BaseGiftSection<"puzzle", PuzzleSectionContent>;

export type ScratchCardGiftSection = BaseGiftSection<
  "scratch-card",
  ScratchCardSectionContent
>;

export type SurpriseRevealGiftSection = BaseGiftSection<
  "surprise-reveal",
  SurpriseRevealSectionContent
>;

export type LetterGiftSection = BaseGiftSection<"letter", LetterSectionContent>;

export type FinaleGiftSection = BaseGiftSection<"finale", FinaleSectionContent>;

export type ImplementedGiftSection =
  | OpeningGiftSection
  | CurtainGiftSection
  | PinGiftSection
  | GiftBoxGiftSection
  | BalloonsGiftSection
  | CakeGiftSection
  | GalleryGiftSection
  | PuzzleGiftSection
  | ScratchCardGiftSection
  | SurpriseRevealGiftSection
  | LetterGiftSection
  | FinaleGiftSection;

export type UnsupportedGiftSection = BaseGiftSection<
  Exclude<GiftSectionType, ImplementedGiftSectionType> | "unsupported",
  UnsupportedSectionContent
> & {
  originalType?: string;
};

export type GiftSection = ImplementedGiftSection | UnsupportedGiftSection;

export type GiftSectionContent = GiftSection["content"];

export interface GiftConfig {
  id: string;
  slug: string;
  occasion: Occasion;
  status: GiftStatus;
  recipient: GiftRecipient;
  senderName: string;
  introMessage: string;
  theme: GiftTheme;
  audio?: {
    audioId?: string;
    customAudioUrl?: string;
    builtInAudioUrl?: string;
  };
  security?: {
    pinRequired: boolean;
    pinLength: number;
    pinHint?: string;
  };
  sections: GiftSection[];
}
