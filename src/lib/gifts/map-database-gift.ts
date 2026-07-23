import { z } from "zod";

import { GiftDataError } from "@/lib/gifts/gift-errors";
import { parseSectionFromDatabase } from "@/lib/gifts/section-schemas";
import type { GiftConfig, GiftSection } from "@/types/gift";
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

const themeSchema = z
  .object({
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

  return {
    ...themeSchema.parse({}),
    ...(templateDefaults.success ? templateDefaults.data : {}),
    ...giftTheme.data,
  };
}

function parseSection(row: GiftSectionQueryRow) {
  return parseSectionFromDatabase({
    id: row.id,
    type: row.section_type,
    title: row.title,
    enabled: row.is_enabled,
    order: row.section_order,
    content: row.content,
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
      (openingSection?.type === "opening"
        ? openingSection.content.message
        : undefined) ??
      defaultIntroMessage,
    theme: parseTheme(row),
    sections: sections satisfies GiftSection[],
  };
}
