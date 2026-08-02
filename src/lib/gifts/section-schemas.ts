import { z } from "zod";

import type {
  BalloonsSectionContent,
  CakeSectionContent,
  CurtainSectionContent,
  FinaleSectionContent,
  GallerySectionContent,
  GiftBoxSectionContent,
  GiftSection,
  GiftSectionType,
  ImplementedGiftSectionType,
  LetterSectionContent,
  OpeningSectionContent,
  PinSectionContent,
  PuzzleSectionContent,
  ScratchCardSectionContent,
  SurpriseRevealSectionContent,
} from "@/types/gift";
import { normalizeLetterParagraphs } from "@/lib/gifts/letter-content";

export const implementedSectionTypes = [
  "opening",
  "curtain",
  "pin",
  "gift-box",
  "balloons",
  "cake",
  "gallery",
  "puzzle",
  "scratch-card",
  "surprise-reveal",
  "letter",
  "finale",
] as const satisfies readonly ImplementedGiftSectionType[];

const futureSectionTypes = ["timeline"] as const satisfies readonly Exclude<
  GiftSectionType,
  ImplementedGiftSectionType
>[];

const text = z.string().trim().min(1);
const shortText = text.max(180);
const optionalText = z.string().trim().min(1).max(220).optional();
const paragraphText = text.max(900);
const safeAssetUrl = z.string().trim().refine((value) => {
  if (!value) {
    return false;
  }

  if (/^(?:javascript|data|vbscript|file|blob):/i.test(value)) {
    return false;
  }

  if (value.startsWith("/")) {
    return !value.startsWith("//") && !value.includes("..");
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}, "Use a safe local or HTTPS asset URL.");
const hexColor = z.string().regex(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i);
const pin = z.string().regex(/^\d{4}$/, {
  message: "Demo PIN must contain exactly four digits.",
});
const pinLength = z.number().int().min(4).max(8);
const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
  message: "Dates must use YYYY-MM-DD.",
});

export const openingContentSchema = z
  .object({
    eyebrow: optionalText,
    title: shortText,
    message: text.max(1200),
    buttonLabel: optionalText,
    avatarLabel: optionalText,
  })
  .strip();

export const curtainContentSchema = z
  .object({
    title: optionalText,
    buttonLabel: optionalText,
  })
  .strip();

export const pinContentSchema = z
  .object({
    title: shortText,
    subtitle: optionalText,
    pinHint: optionalText,
    pinLength: pinLength.default(4),
    showDemoPin: z.boolean().default(false),
    legacyDemoPin: pin.optional(),
    successMessage: optionalText,
  })
  .strip();

const balloonWishSchema = z
  .object({
    id: text.max(80),
    label: text.max(80),
    message: text.max(240),
    color: hexColor,
  })
  .strip();

export const giftBoxContentSchema = z
  .object({
    title: shortText,
    instruction: optionalText,
    revealTitle: optionalText,
    revealMessage: text.max(1400),
    buttonLabel: optionalText,
    wishes: z.array(balloonWishSchema).max(10).optional(),
  })
  .strip();

export const balloonsContentSchema = z
  .object({
    title: shortText,
    subtitle: optionalText,
    progressLabel: optionalText,
    buttonLabel: optionalText,
    wishes: z.array(balloonWishSchema).min(1).max(10),
  })
  .strip();

export const cakeContentSchema = z
  .object({
    title: shortText,
    subtitle: optionalText,
    recipientDisplayName: optionalText,
    birthDate: dateOnly,
    candleNumbers: z.string().trim().regex(/^\d{1,3}$/).optional(),
    cakeId: z
      .enum(["classic-pink", "chocolate", "vanilla", "rainbow", "red-velvet"])
      .default("classic-pink"),
    tapInstruction: optionalText,
    blownMessage: optionalText,
    buttonLabel: optionalText,
  })
  .strip();

const galleryItemSchema = z
  .object({
    id: text.max(80),
    imageUrl: safeAssetUrl,
    alt: text.max(220),
    caption: text.max(260),
    dateLabel: optionalText,
  })
  .strip();

export const galleryContentSchema = z
  .object({
    layout: z.enum(["polaroid", "cinema", "scrapbook"]).default("polaroid"),
    title: shortText,
    description: optionalText,
    hint: optionalText,
    buttonLabel: optionalText,
    items: z.array(galleryItemSchema).max(12).default([]),
  })
  .strip();

const memoryMatchPairSchema = z
  .object({
    id: text.max(80),
    label: text.max(80),
    symbol: z.string().trim().min(1).max(12),
  })
  .strip();

const slidingPuzzleContentSchema = z
  .object({
    gameType: z.literal("sliding-puzzle").default("sliding-puzzle"),
    title: shortText,
    subtitle: optionalText,
    imageUrl: safeAssetUrl,
    alt: text.max(220),
    shuffleLabel: optionalText,
    solveLabel: optionalText,
    buttonLabel: optionalText,
  })
  .strip();

const memoryMatchContentSchema = z
  .object({
    gameType: z.literal("memory-match"),
    title: shortText,
    subtitle: optionalText,
    pairs: z.array(memoryMatchPairSchema).min(3).max(6).optional(),
    shuffleLabel: optionalText,
    buttonLabel: optionalText,
  })
  .strip();

export const puzzleContentSchema = z.union([
  memoryMatchContentSchema,
  slidingPuzzleContentSchema,
]);

export const scratchCardContentSchema = z
  .object({
    title: shortText,
    subtitle: optionalText,
    coverTitle: optionalText,
    coverHint: optionalText,
    hiddenTitle: shortText,
    hiddenMessage: text.max(900),
    imageUrl: safeAssetUrl.optional(),
    revealLabel: optionalText,
    buttonLabel: optionalText,
  })
  .strip();

export const surpriseRevealContentSchema = z
  .object({
    eyebrow: optionalText,
    title: shortText,
    message: text.max(900),
    cardTitle: shortText,
    cardSubtitle: optionalText,
    buttonLabel: optionalText,
  })
  .strip();

export const letterContentSchema = z
  .object({
    title: shortText,
    envelopeLabel: optionalText,
    salutation: optionalText,
    paragraphs: z.array(paragraphText).min(1).max(8),
    signature: text.max(120),
    showFullLetterLabel: optionalText,
  })
  .strip();

export const finaleContentSchema = z
  .object({
    eyebrow: optionalText,
    title: text.max(180),
    message: text.max(1400),
    replayLabel: optionalText,
  })
  .strip();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function legacyText(
  content: Record<string, unknown>,
  keys: string[],
  fallback: string,
) {
  for (const key of keys) {
    const value = content[key];

    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }

  return fallback;
}

function logSectionValidationIssue(sectionType: string, sectionId: string) {
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      `Gift section content was malformed and was replaced with safe defaults. sectionId=${sectionId} sectionType=${sectionType}`,
    );
  }
}

function safeParse<T>(
  sectionId: string,
  sectionType: string,
  schema: z.ZodType<T>,
  candidate: unknown,
  fallback: T,
): T {
  const parsed = schema.safeParse(candidate);

  if (parsed.success) {
    return parsed.data;
  }

  logSectionValidationIssue(sectionType, sectionId);
  return fallback;
}

export function isImplementedSectionType(
  type: string,
): type is ImplementedGiftSectionType {
  return implementedSectionTypes.includes(type as ImplementedGiftSectionType);
}

function getUnsupportedSectionType(
  type: string,
): Exclude<GiftSectionType, ImplementedGiftSectionType> | "unsupported" {
  return futureSectionTypes.includes(
    type as Exclude<GiftSectionType, ImplementedGiftSectionType>,
  )
    ? (type as Exclude<GiftSectionType, ImplementedGiftSectionType>)
    : "unsupported";
}

export function parseSectionFromDatabase(input: {
  id: string;
  type: string;
  title: string;
  enabled: boolean;
  order: number;
  content: unknown;
}): GiftSection {
  const rawContent = isRecord(input.content) ? input.content : {};

  if (input.type === "opening") {
    const fallback: OpeningSectionContent = {
      eyebrow: "Someone made this for you",
      title: input.title,
      message: legacyText(rawContent, ["message", "body"], "A surprise awaits."),
      buttonLabel: legacyText(rawContent, ["buttonLabel", "ctaLabel"], "Begin"),
      avatarLabel: "Gifted Tales avatar",
    };

    return {
      ...input,
      type: "opening",
      content: safeParse(
        input.id,
        input.type,
        openingContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  if (input.type === "curtain") {
    const fallback: CurtainSectionContent = {
      title: "Open the surprise",
      buttonLabel: "Open",
    };

    return {
      ...input,
      type: "curtain",
      content: safeParse(
        input.id,
        input.type,
        curtainContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  if (input.type === "pin") {
    const fallback: PinSectionContent = {
      title: input.title,
      subtitle: "Enter the secret code",
      pinLength: 4,
      showDemoPin: false,
      successMessage: "Unlocked",
    };

    return {
      ...input,
      type: "pin",
      content: safeParse(
        input.id,
        input.type,
        pinContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  if (input.type === "gift-box") {
    const fallback: GiftBoxSectionContent = {
      title: input.title,
      instruction: "Tap the gift box to open it.",
      revealTitle: "A little surprise",
      revealMessage: legacyText(
        rawContent,
        ["revealMessage", "message", "body"],
        "This moment was made for you.",
      ),
      buttonLabel: legacyText(rawContent, ["buttonLabel", "ctaLabel"], "Continue"),
    };

    return {
      ...input,
      type: "gift-box",
      content: safeParse(
        input.id,
        input.type,
        giftBoxContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  if (input.type === "balloons") {
    const fallback: BalloonsSectionContent = {
      title: input.title,
      subtitle: "Tap each balloon to reveal a little wish.",
      progressLabel: "Popped",
      buttonLabel: "Continue",
      wishes: [
        {
          id: "wish-one",
          label: "Wish 1",
          message: "May this year feel lighter, brighter and full of small joys.",
          color: "#ff4f91",
        },
      ],
    };

    return {
      ...input,
      type: "balloons",
      content: safeParse(
        input.id,
        input.type,
        balloonsContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  if (input.type === "cake") {
    const fallback: CakeSectionContent = {
      title: input.title,
      subtitle: "The world has been better since you arrived.",
      birthDate: "2006-07-22",
      candleNumbers: "20",
      tapInstruction: "Tap the cake to blow out the candles",
      blownMessage: "Make a wish.",
      buttonLabel: "See the memories",
    };

    return {
      ...input,
      type: "cake",
      content: safeParse(
        input.id,
        input.type,
        cakeContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  if (input.type === "gallery") {
    const fallback: GallerySectionContent = {
      layout: "polaroid",
      title: input.title,
      description: legacyText(
        rawContent,
        ["description", "message"],
        "A few memories worth keeping.",
      ),
      hint: "Swipe, tap, or use the arrows",
      buttonLabel: "Next surprise",
      items: [],
    };

    return {
      ...input,
      type: "gallery",
      content: safeParse(
        input.id,
        input.type,
        galleryContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  if (input.type === "puzzle") {
    const fallback: PuzzleSectionContent = {
      gameType: "sliding-puzzle",
      title: input.title,
      subtitle: "Solve to unlock a small message.",
      imageUrl: "/images/placeholders/puzzle-birthday.svg",
      alt: "Original illustrated birthday puzzle",
      shuffleLabel: "Shuffle again",
      solveLabel: "Solve it for me",
      buttonLabel: "Continue",
    };

    return {
      ...input,
      type: "puzzle",
      content: safeParse(
        input.id,
        input.type,
        puzzleContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  if (input.type === "scratch-card") {
    const fallback: ScratchCardSectionContent = {
      title: input.title,
      subtitle: "Scratch the golden card to reveal it.",
      coverTitle: "Scratch here",
      coverHint: "Drag across the card",
      hiddenTitle: "You found a hidden wish",
      hiddenMessage: "There is always more magic waiting for you.",
      revealLabel: "Reveal without scratching",
      buttonLabel: "Unlock the surprise",
    };

    return {
      ...input,
      type: "scratch-card",
      content: safeParse(
        input.id,
        input.type,
        scratchCardContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  if (input.type === "surprise-reveal") {
    const fallback: SurpriseRevealSectionContent = {
      eyebrow: "You uncovered it",
      title: input.title,
      message: "A hidden surprise was waiting here all along.",
      cardTitle: "Happy birthday",
      cardSubtitle: "You found the secret moment",
      buttonLabel: "Read the letter",
    };

    return {
      ...input,
      type: "surprise-reveal",
      content: safeParse(
        input.id,
        input.type,
        surpriseRevealContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  if (input.type === "letter") {
    const fallback: LetterSectionContent = {
      title: input.title,
      envelopeLabel: "Open the letter",
      salutation: "Dear friend,",
      paragraphs: normalizeLetterParagraphs(
        legacyText(rawContent, ["body", "message"], "This letter is for you."),
      ),
      signature: "Your Best Friend",
      showFullLetterLabel: "Show the full letter",
    };

    return {
      ...input,
      type: "letter",
      content: safeParse(
        input.id,
        input.type,
        letterContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  if (input.type === "finale") {
    const fallback: FinaleSectionContent = {
      eyebrow: "One final wish",
      title: input.title,
      message: legacyText(rawContent, ["message", "body"], "Happy birthday."),
      replayLabel: legacyText(rawContent, ["replayLabel", "ctaLabel"], "Replay"),
    };

    return {
      ...input,
      type: "finale",
      content: safeParse(
        input.id,
        input.type,
        finaleContentSchema,
        { ...fallback, ...rawContent },
        fallback,
      ),
    };
  }

  return {
    ...input,
    type: getUnsupportedSectionType(input.type),
    originalType: input.type,
    content: {
      message: "This part of the journey is not available yet.",
    },
  };
}
