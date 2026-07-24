import { cache } from "react";

import { GiftDataError } from "@/lib/gifts/gift-errors";
import {
  isGiftPubliclyAvailable,
  mapDatabaseGift,
  type PublishedGiftQueryRow,
} from "@/lib/gifts/map-database-gift";
import {
  createMediaUrlMap,
  loadGiftMediaRows,
} from "@/lib/gifts/media-url-resolver";
import type { GiftConfig } from "@/types/gift";

function logGiftDataError(message: string, error: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.error(message, error);
  } else {
    console.error(message);
  }
}

export const getPublishedGiftBySlug = cache(
  async (slug: string): Promise<GiftConfig | null> => {
    let supabase: Awaited<
      ReturnType<typeof import("@/lib/supabase/server").createClient>
    >;

    try {
      const { createClient } = await import("@/lib/supabase/server");
      supabase = await createClient();
    } catch (error) {
      throw new GiftDataError(
        "configuration",
        "Supabase is not configured for gift loading.",
        { cause: error },
      );
    }

    const { data, error } = await supabase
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
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle()
      .returns<PublishedGiftQueryRow>();

    if (error) {
      logGiftDataError("Failed to load published gift.", error);
      throw new GiftDataError("query_failed", "Unable to load gift.", {
        cause: error,
      });
    }

    if (!data || !isGiftPubliclyAvailable(data)) {
      return null;
    }

    const { data: mediaRows, error: mediaError } = await loadGiftMediaRows({
      supabase,
      giftId: data.id,
    });

    if (mediaError) {
      logGiftDataError("Failed to load published gift media.", mediaError);
      throw new GiftDataError("query_failed", "Unable to load gift media.", {
        cause: mediaError,
      });
    }

    const mediaUrlsById = await createMediaUrlMap({
      supabase,
      mediaRows: mediaRows ?? [],
    });

    try {
      return mapDatabaseGift(data, { mediaUrlsById });
    } catch (error) {
      logGiftDataError("Failed to map published gift.", error);

      if (error instanceof GiftDataError) {
        throw error;
      }

      throw new GiftDataError("invalid_data", "Gift data is invalid.", {
        cause: error,
      });
    }
  },
);
