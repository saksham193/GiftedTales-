import { z } from "zod";

import { GiftDataError } from "@/lib/gifts/gift-errors";
import type {
  GiftConfig,
  GiftSection,
  GiftSectionContent,
  GiftSectionType,
} from "@/types/gift";
import type { Database } from "@/types/database";

type GiftRow = Database["public"]["Tables"]["gifts"]["Row"];
type GiftSectionRow = Database["public"]["Tables"]["gift_sections"]["Row"];
type TemplateRow = Database["public"]["Tables"]["templates"]["Row"];
type GiftSectionQueryRow = Pick<
  GiftSectionRow,
  "id" | "section_type" | "title" | "section_order" | "is_enabled" | "content"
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
    | "theme_config"
    | "activation_at"
    | "expires_at"
  > {
  templates:
    | Pick<TemplateRow, "id" | "name" | "slug" | "default_config" | "is_active">
    | null;
  gift_sections: GiftSectionQueryRow[] | null;
}

const giftSectionTypeSchema = z.enum([
  "opening",
  "pin",
  "gift-box",
  "balloons",
  "gallery",
  "timeline",
  "cake",
  "letter",
  "finale",
]);

const themeSchema = z
  .object({
    name: z.string().min(1).default("Magical Night"),
    background: z.string().min(1).default("#090514"),
    primary: z.string().min(1).default("#a78bfa"),
    secondary: z.string().min(1).default("#f9a8d4"),
    text: z.string().min(1).default("#fff7ed"),
  })
  .strip();

const sectionContentSchema = z
  .object({
    message: z.string().min(1).max(2000).optional(),
    body: z.string().min(1).max(4000).optional(),
    items: z.array(z.string().min(1).max(300)).max(20).optional(),
    imageUrls: z.array(z.string().url()).max(20).optional(),
    captions: z.array(z.string().min(1).max(300)).max(20).optional(),
    ctaLabel: z.string().min(1).max(80).optional(),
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

  return {
    ...themeSchema.parse({}),
    ...(templateDefaults.success ? templateDefaults.data : {}),
    ...giftTheme.data,
  };
}

function parseSection(row: GiftSectionQueryRow) {
  const sectionType = giftSectionTypeSchema.safeParse(row.section_type);
  const content = sectionContentSchema.safeParse(row.content ?? {});

  if (!sectionType.success || !content.success) {
    throw new GiftDataError("invalid_data", "Gift section data is invalid.", {
      cause: sectionType.success ? content.error : sectionType.error,
    });
  }

  return {
    id: row.id,
    type: sectionType.data as GiftSectionType,
    title: row.title,
    enabled: row.is_enabled,
    order: row.section_order,
    content: content.data satisfies GiftSectionContent,
  };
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

export function mapDatabaseGift(row: PublishedGiftQueryRow): GiftConfig {
  if (!isGiftPubliclyAvailable(row)) {
    throw new GiftDataError("invalid_data", "Gift is not publicly available.");
  }

  const sections = (row.gift_sections ?? [])
    .filter((section) => section.is_enabled)
    .sort((first, second) => first.section_order - second.section_order)
    .map(parseSection);

  const openingSection = sections.find((section) => section.type === "opening");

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
      openingSection?.content.message ??
      openingSection?.content.body ??
      defaultIntroMessage,
    theme: parseTheme(row),
    sections: sections satisfies GiftSection[],
  };
}
