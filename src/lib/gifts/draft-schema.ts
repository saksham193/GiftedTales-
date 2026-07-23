import { z } from "zod";

export const giftMediaBucket = "gift-media";

export const draftMediaKinds = [
  "memory-image",
  "puzzle-image",
  "surprise-image",
  "custom-audio",
] as const;

export const imageMimeTypes = ["image/jpeg", "image/png", "image/webp"] as const;
export const audioMimeTypes = [
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/mp4",
  "audio/webm",
] as const;

export const maxImageUploadBytes = 8 * 1024 * 1024;
export const maxAudioUploadBytes = 15 * 1024 * 1024;

const noHtml = (value: string) => !/[<>]/.test(value);

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine(noHtml, "HTML is not allowed.");

const nonEmptyText = (max: number) => text(max).min(1);

const internalId = z
  .string()
  .trim()
  .min(1)
  .max(90)
  .regex(/^[A-Za-z0-9_-]+$/);

const safeUrlOrPath = z
  .string()
  .trim()
  .max(700)
  .refine((value) => {
    if (!value) {
      return true;
    }

    if (/^(?:javascript|data|vbscript|file):/i.test(value)) {
      return false;
    }

    if (value.startsWith("/")) {
      return !value.startsWith("//") && !value.includes("..");
    }

    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "Use a safe URL or local asset path.");

export const draftMediaReferenceSchema = z
  .object({
    id: z.string().uuid(),
    kind: z.enum(draftMediaKinds),
    storagePath: z.string().trim().min(1).max(700),
    signedUrl: z.string().url().optional(),
    originalFilename: text(180).optional(),
    mimeType: text(100).optional(),
    sizeBytes: z.number().int().nonnegative().optional(),
  })
  .strip();

const memoryDraftSchema = z
  .object({
    id: internalId,
    caption: text(260),
    imageUrl: safeUrlOrPath,
    previewUrl: z.string().optional(),
    media: draftMediaReferenceSchema.optional(),
  })
  .strip();

const wishDraftSchema = z
  .object({
    id: internalId,
    text: text(240).min(1),
  })
  .strip();

export const journeyBuilderDraftSchema = z
  .object({
    recipientName: nonEmptyText(150),
    birthday: text(32),
    pin: z.string().trim().regex(/^\d{0,4}$/).default(""),
    pinHint: text(120),
    themeId: z.enum([
      "classic",
      "galaxy",
      "emerald",
      "frost",
      "midnight",
      "party",
      "floating-hearts",
      "neon-hearts",
      "sparkle-hearts",
      "two-hearts",
    ]),
    giftType: z.enum(["box", "envelope"]),
    wrapId: z.enum(["classic-pink", "royal-gold", "mint-silver", "rainbow-pop"]),
    cakeId: z.enum([
      "classic-pink",
      "chocolate",
      "vanilla",
      "rainbow",
      "red-velvet",
    ]),
    introTitle: nonEmptyText(180),
    introSubtitle: text(260),
    audioId: z.enum(["dooron", "soft-warm", "gentle-upbeat", "custom"]),
    customAudioUrl: safeUrlOrPath,
    customAudioMedia: draftMediaReferenceSchema.optional(),
    memoryLayoutId: z.enum(["polaroid", "cinema", "scrapbook"]),
    memories: z.array(memoryDraftSchema).min(1).max(12),
    gameId: z.enum(["sliding-puzzle", "memory-match"]),
    puzzleImageUrl: safeUrlOrPath,
    puzzleMedia: draftMediaReferenceSchema.optional(),
    wishes: z.array(wishDraftSchema).min(1).max(10),
    surpriseTitle: nonEmptyText(180),
    surpriseMessage: text(900),
    surpriseImageUrl: safeUrlOrPath,
    surpriseMedia: draftMediaReferenceSchema.optional(),
    letterGreeting: text(120),
    letterBody: nonEmptyText(2400),
    letterSignOff: text(120),
    createStatus: text(220).optional(),
  })
  .strip();

export const saveGiftDraftInputSchema = z
  .object({
    giftId: z.string().uuid().nullable().optional(),
    draftStep: z.number().int().min(0).max(10),
    draft: journeyBuilderDraftSchema,
  })
  .strip();

export const mediaUploadRequestSchema = z
  .object({
    giftId: z.string().uuid().nullable().optional(),
    draftStep: z.number().int().min(0).max(10),
    draft: journeyBuilderDraftSchema,
    media: z
      .object({
        kind: z.enum(draftMediaKinds),
        clientKey: internalId,
        fileName: text(180).min(1),
        mimeType: text(100),
        sizeBytes: z.number().int().positive(),
        oldMediaId: z.string().uuid().optional(),
      })
      .strip(),
  })
  .strip();

export const finalizeMediaUploadInputSchema = z
  .object({
    giftId: z.string().uuid(),
    draftStep: z.number().int().min(0).max(10),
    draft: journeyBuilderDraftSchema,
    media: z
      .object({
        id: z.string().uuid(),
        kind: z.enum(draftMediaKinds),
        clientKey: internalId,
        storagePath: z.string().trim().min(1).max(700),
        fileName: text(180).min(1),
        mimeType: text(100),
        sizeBytes: z.number().int().positive(),
        oldMediaId: z.string().uuid().optional(),
      })
      .strip(),
  })
  .strip();

export const removeGiftMediaInputSchema = z
  .object({
    giftId: z.string().uuid(),
    mediaId: z.string().uuid(),
  })
  .strip();

export type DraftMediaKind = (typeof draftMediaKinds)[number];
export type DraftMediaReference = z.infer<typeof draftMediaReferenceSchema>;
export type JourneyBuilderDraft = z.infer<typeof journeyBuilderDraftSchema>;
export type SaveGiftDraftInput = z.infer<typeof saveGiftDraftInputSchema>;
export type MediaUploadRequest = z.infer<typeof mediaUploadRequestSchema>;
export type FinalizeMediaUploadInput = z.infer<
  typeof finalizeMediaUploadInputSchema
>;
