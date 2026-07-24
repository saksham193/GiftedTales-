import { giftMediaBucket } from "@/lib/gifts/draft-schema";
import type { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type MediaRow = Database["public"]["Tables"]["media"]["Row"];
type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export type GiftMediaRow = Pick<
  MediaRow,
  "id" | "gift_id" | "storage_path" | "media_kind" | "client_key"
>;

export async function loadGiftMediaRows(input: {
  supabase: SupabaseServerClient;
  giftId: string;
}) {
  return input.supabase
    .from("media")
    .select("id,gift_id,storage_path,media_kind,client_key")
    .eq("gift_id", input.giftId)
    .order("sort_order", { ascending: true })
    .returns<GiftMediaRow[]>();
}

export async function createMediaUrlMap(input: {
  supabase: SupabaseServerClient;
  mediaRows: GiftMediaRow[];
  expiresInSeconds?: number;
}) {
  const urlsByPath = new Map<string, string | undefined>();
  const uniquePaths = Array.from(
    new Set(input.mediaRows.map((row) => row.storage_path).filter(Boolean)),
  );

  await Promise.all(
    uniquePaths.map(async (storagePath) => {
      const { data } = await input.supabase.storage
        .from(giftMediaBucket)
        .createSignedUrl(storagePath, input.expiresInSeconds ?? 60 * 30);

      urlsByPath.set(storagePath, data?.signedUrl);
    }),
  );

  return Object.fromEntries(
    input.mediaRows.map((row) => [row.id, urlsByPath.get(row.storage_path)]),
  );
}
