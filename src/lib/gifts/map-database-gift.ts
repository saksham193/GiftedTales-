import { z } from "zod";

import { GiftDataError } from "@/lib/gifts/gift-errors";
import {
  getGiftTheme,
  normalizeGiftThemeId,
} from "@/lib/gifts/design/theme-registry";
import { normalizeJourneySections } from "@/lib/gifts/journey-order";
import { parseSectionFromDatabase } from "@/lib/gifts/section-schemas";
import type { GiftConfig, GiftSection } from "@/types/gift";
import type { Database } from "@/types/database";

type GiftRow = Database["public"]["Tables"]["gifts"]["Row"];
type GiftSectionRow = Database["public"]["Tables"]["gift_sections"]["Row"];
type TemplateRow = Database["public"]["Tables"]["templates"]["Row"];
type GiftSectionQueryRow = Pick<
  GiftSectionRow,
  | "id"
  | "builder_key"
  | "section_type"
  | "title"
  | "section_order"
  | "is_enabled"
  | "content"
>;

export interface PublishedGiftQueryRow
  extends Pick<
    GiftRow,
    | "id"
    | "slug"
    | "occasion"
    | "recipient_name"
    | "recipient_nickname"
    | "sender_name"
    | "status"
    | "pin_required"
    | "theme_config"
    | "activation_at"
    | "expires_at"
  > {
  templates:
    | Pick<TemplateRow, "id" | "name" | "slug" | "default_config" | "is_active">
    | null;
  gift_sections: GiftSectionQueryRow[] | null;
}

const themeSchema = z
  .object({
    id: z.string().default("classic"),
    name: z.string().min(1).default("Magical Night"),
    background: z.string().min(1).default("#050309"),
    primary: z.string().min(1).default("#ff4f91"),
    secondary: z.string().min(1).default("#ffd85a"),
    text: z.string().min(1).default("#fff3bf"),
  })
  .strip();

const defaultIntroMessage =
  "A small corner of the internet was created especially for you.";

function parseTheme(row: PublishedGiftQueryRow) {
  const templateDefaults = themeSchema
    .partial()
    .safeParse(row.templates?.default_config ?? {});
  const giftTheme = themeSchema.safeParse(row.theme_config);

  if (!giftTheme.success) {
    throw new GiftDataError(
      "invalid_data",
      "Gift theme configuration is invalid.",
      { cause: giftTheme.error },
    );
  }

  const parsedTheme = {
    ...themeSchema.parse({}),
    ...(templateDefaults.success ? templateDefaults.data : {}),
    ...giftTheme.data,
  };
  const themeId = normalizeGiftThemeId(parsedTheme.id);
  const registeredTheme = getGiftTheme(themeId);

  return {
    id: themeId,
    name: parsedTheme.name || registeredTheme.name,
    background: parsedTheme.background || registeredTheme.fallbackGradient,
    primary: parsedTheme.primary || registeredTheme.palette.primary,
    secondary: parsedTheme.secondary || registeredTheme.palette.secondary,
    text: parsedTheme.text || registeredTheme.palette.text,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function safeAssetValue(value: unknown) {
  const input = stringValue(value);

  if (!input) {
    return undefined;
  }

  if (/^(?:javascript|data|vbscript|file|blob):/i.test(input)) {
    return undefined;
  }

  if (input.startsWith("/")) {
    return input.startsWith("//") || input.includes("..") ? undefined : input;
  }

  try {
    const parsed = new URL(input);
    return parsed.protocol === "https:" ? input : undefined;
  } catch {
    return undefined;
  }
}

function withResolvedMedia(
  section: GiftSectionQueryRow,
  mediaUrlsById: Record<string, string | undefined>,
) {
  const content = isRecord(section.content) ? { ...section.content } : {};

  if (section.section_type === "gallery" && Array.isArray(content.items)) {
    content.items = content.items.map((item) => {
      if (!isRecord(item)) {
        return item;
      }

      const mediaId = stringValue(item.mediaId);
      const signedUrl = mediaId ? mediaUrlsById[mediaId] : undefined;

      return signedUrl ? { ...item, imageUrl: signedUrl } : item;
    });
  }

  if (section.section_type === "puzzle") {
    const mediaId = stringValue(content.mediaId);
    const signedUrl = mediaId ? mediaUrlsById[mediaId] : undefined;

    if (signedUrl) {
      content.imageUrl = signedUrl;
    }
  }

  if (section.section_type === "scratch-card") {
    const mediaId = stringValue(content.mediaId);
    const signedUrl = mediaId ? mediaUrlsById[mediaId] : undefined;

    if (signedUrl) {
      content.imageUrl = signedUrl;
    }
  }

  return content;
}

function getGiftAudio(
  sections: GiftSectionQueryRow[],
  mediaUrlsById: Record<string, string | undefined>,
) {
  const mood = sections.find((section) => section.builder_key === "mood");
  const content = isRecord(mood?.content) ? mood.content : {};
  const customAudioMediaId = stringValue(content.customAudioMediaId);
  const signedAudioUrl = customAudioMediaId
    ? mediaUrlsById[customAudioMediaId]
    : undefined;

  return {
    audioId: stringValue(content.audioId),
    customAudioUrl: signedAudioUrl ?? safeAssetValue(content.customAudioUrl),
  };
}

function parseSection(
  row: GiftSectionQueryRow,
  mediaUrlsById: Record<string, string | undefined>,
  options: {
    allowLegacyDemoPin: boolean;
  },
) {
  const resolvedContent = withResolvedMedia(row, mediaUrlsById);

  if (
    options.allowLegacyDemoPin &&
    row.section_type === "pin" &&
    isRecord(row.content)
  ) {
    const legacyDemoPin = stringValue(row.content.demoPin);

    if (legacyDemoPin && /^\d{4}$/.test(legacyDemoPin)) {
      resolvedContent.legacyDemoPin = legacyDemoPin;
      resolvedContent.showDemoPin = true;
    }
  }

  return parseSectionFromDatabase({
    id: row.id,
    type: row.section_type,
    title: row.title,
    enabled: row.is_enabled,
    order: row.section_order,
    content: resolvedContent,
  });
}

export function isGiftPubliclyAvailable(
  row: Pick<GiftRow, "status" | "activation_at" | "expires_at">,
  now = new Date(),
) {
  if (row.status !== "published") {
    return false;
  }

  if (row.activation_at && new Date(row.activation_at) > now) {
    return false;
  }

  if (row.expires_at && new Date(row.expires_at) <= now) {
    return false;
  }

  return true;
}

export function mapDatabaseGift(
  row: PublishedGiftQueryRow,
  options: {
    requirePublicAvailability?: boolean;
    mediaUrlsById?: Record<string, string | undefined>;
  } = {},
): GiftConfig {
  const requirePublicAvailability = options.requirePublicAvailability ?? true;
  const mediaUrlsById = options.mediaUrlsById ?? {};

  if (requirePublicAvailability && !isGiftPubliclyAvailable(row)) {
    throw new GiftDataError("invalid_data", "Gift is not publicly available.");
  }

  const parsedSections = (row.gift_sections ?? [])
    .sort((first, second) => first.section_order - second.section_order)
    .map((section) =>
      parseSection(section, mediaUrlsById, {
        allowLegacyDemoPin: row.slug === "demo-birthday",
      }),
    );
  const sections = normalizeJourneySections({
    sections: parsedSections,
    pinRequired: row.pin_required,
    slug: row.slug,
  });

  const openingSection = sections.find((section) => section.type === "opening");
  const pinSection = sections.find((section) => section.type === "pin");
  const legacySubtitleHint =
    pinSection?.type === "pin" &&
    pinSection.content.subtitle !== "Enter the secret code" &&
    pinSection.content.subtitle !== "Enter the secret code to continue"
      ? pinSection.content.subtitle
      : undefined;
  const pinHint =
    pinSection?.type === "pin"
      ? pinSection.content.pinHint ?? legacySubtitleHint
      : undefined;

  return {
    id: row.id,
    slug: row.slug,
    occasion: row.occasion,
    status: row.status,
    recipient: {
      name: row.recipient_name,
      nickname: row.recipient_nickname ?? undefined,
    },
    senderName: row.sender_name,
    introMessage:
      (openingSection?.type === "opening"
        ? openingSection.content.message
        : undefined) ??
      defaultIntroMessage,
    theme: parseTheme(row),
    audio: getGiftAudio(row.gift_sections ?? [], mediaUrlsById),
    security: {
      pinRequired: row.pin_required,
      pinLength: 4,
      pinHint,
    },
    sections: sections satisfies GiftSection[],
  };
}
