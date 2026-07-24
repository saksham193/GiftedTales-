import { GiftDataError } from "@/lib/gifts/gift-errors";
import { mapDatabaseGift, type PublishedGiftQueryRow } from "@/lib/gifts/map-database-gift";
import {
  createMediaUrlMap,
  loadGiftMediaRows,
} from "@/lib/gifts/media-url-resolver";
import { createClient } from "@/lib/supabase/server";
import type { GiftConfig } from "@/types/gift";

type DraftPreviewResult =
  | {
      ok: true;
      gift: GiftConfig;
    }
  | {
      ok: false;
      reason: "not_found" | "unavailable";
      message: string;
    };

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function logDraftPreviewIssue(message: string, error?: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.warn(message, error);
  } else {
    console.warn(message);
  }
}

export async function getOwnedGiftDraftPreview(
  giftId: string,
): Promise<DraftPreviewResult> {
  if (!uuidPattern.test(giftId)) {
    return {
      ok: false,
      reason: "not_found",
      message: "Draft preview was not found.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      reason: "not_found",
      message: "Draft preview was not found.",
    };
  }

  const { data: gift, error: giftError } = await supabase
    .from("gifts")
    .select(
      `
        id,
        slug,
        occasion,
        recipient_name,
        recipient_nickname,
        sender_name,
        status,
        pin_required,
        theme_config,
        activation_at,
        expires_at,
        templates (
          id,
          name,
          slug,
          default_config,
          is_active
        ),
        gift_sections (
          id,
          builder_key,
          section_type,
          title,
          section_order,
          is_enabled,
          content
        )
      `,
    )
    .eq("id", giftId)
    .eq("owner_id", user.id)
    .eq("status", "draft")
    .maybeSingle()
    .returns<PublishedGiftQueryRow>();

  if (giftError || !gift) {
    if (giftError) {
      logDraftPreviewIssue("Failed to load draft preview gift.");
    }

    return {
      ok: false,
      reason: "not_found",
      message: "Draft preview was not found.",
    };
  }

  const { data: mediaRows, error: mediaError } = await loadGiftMediaRows({
    supabase,
    giftId: gift.id,
  });

  if (mediaError) {
    logDraftPreviewIssue("Failed to load draft preview media.");
    return {
      ok: false,
      reason: "unavailable",
      message: "Preview unavailable. We could not prepare the saved media.",
    };
  }

  const mediaUrlsById = await createMediaUrlMap({
    supabase,
    mediaRows: mediaRows ?? [],
    expiresInSeconds: 60 * 30,
  });

  try {
    return {
      ok: true,
      gift: mapDatabaseGift(gift, {
        requirePublicAvailability: false,
        mediaUrlsById,
      }),
    };
  } catch (error) {
    logDraftPreviewIssue("Failed to map draft preview gift.", error);

    if (error instanceof GiftDataError) {
      return {
        ok: false,
        reason: "unavailable",
        message: "Preview unavailable. Saved gift content needs attention.",
      };
    }

    return {
      ok: false,
      reason: "unavailable",
      message: "Preview unavailable. Please return to the editor and retry.",
    };
  }
}
