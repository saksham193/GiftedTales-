"use server";

import { isGiftPubliclyAvailable } from "@/lib/gifts/map-database-gift";
import { verifyPin } from "@/lib/gifts/pin-crypto";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type GiftPinRow = Pick<
  Database["public"]["Tables"]["gifts"]["Row"],
  | "id"
  | "owner_id"
  | "status"
  | "pin_hash"
  | "pin_required"
  | "activation_at"
  | "expires_at"
>;

type VerifyGiftPinResult = {
  ok: boolean;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function verifyGiftPinAction(input: {
  giftId: string;
  pin: string;
  context: "draft-preview" | "public";
}): Promise<VerifyGiftPinResult> {
  if (!uuidPattern.test(input.giftId) || !/^\d{4}$/.test(input.pin)) {
    return { ok: false };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase
    .from("gifts")
    .select("id,owner_id,status,pin_hash,pin_required,activation_at,expires_at")
    .eq("id", input.giftId);

  if (input.context === "draft-preview") {
    if (!user) {
      return { ok: false };
    }

    query = query.eq("owner_id", user.id).eq("status", "draft");
  } else {
    query = query.eq("status", "published");
  }

  const { data: gift, error } = await query.maybeSingle<GiftPinRow>();

  if (error || !gift || !gift.pin_required) {
    return { ok: false };
  }

  if (input.context === "public" && !isGiftPubliclyAvailable(gift)) {
    return { ok: false };
  }

  return {
    ok: await verifyPin(input.pin, gift.pin_hash),
  };
}
