"use server";

import { headers } from "next/headers";

import { authenticatedSupabase } from "@/lib/gifts/draft-actions";
import type { Database } from "@/types/database";

type GiftRow = Database["public"]["Tables"]["gifts"]["Row"];

type PublishErrorCode =
  | "AUTH_REQUIRED"
  | "INVALID_INPUT"
  | "GIFT_NOT_FOUND"
  | "GIFT_INCOMPLETE"
  | "ALREADY_PUBLISHED"
  | "PUBLISH_FAILED";

export type PublishResult =
  | {
      ok: true;
      slug: string;
      url: string;
      publishedAt: string;
    }
  | {
      ok: false;
      message: string;
      code: PublishErrorCode;
    };

const RESERVED_SLUGS = new Set([
  "gift",
  "gifts",
  "demo-birthday",
  "admin",
  "api",
  "app",
  "login",
  "signup",
  "templates",
]);

/**
 * Turns a recipient name into a short, url-safe, human-readable base slug.
 * e.g. "Priya S." -> "priya-s"
 */
function slugifyName(value: string): string {
  const base = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32)
    .replace(/-+$/g, "");

  return base || "gift";
}

const SUFFIX_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

function randomSuffix(length = 5): string {
  let out = "";

  for (let index = 0; index < length; index += 1) {
    out += SUFFIX_ALPHABET[Math.floor(Math.random() * SUFFIX_ALPHABET.length)];
  }

  return out;
}

async function getSiteUrl(): Promise<string> {
  try {
    const headerList = await headers();
    const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
    const proto = headerList.get("x-forwarded-proto") ?? (host?.includes("localhost") ? "http" : "https");

    if (host) {
      return `${proto}://${host}`;
    }
  } catch {
    // headers() is unavailable outside a request context (rare); fall through.
  }

  const configured = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL ?? "";
  return configured.replace(/\/$/, "") || "http://localhost:3000";
}

/**
 * Publishes a draft gift: finalizes a unique, human-readable slug and flips
 * status to "published" so it's reachable at /gift/{slug}. Retries the slug
 * a few times on collision (relies on the DB-level unique constraint as the
 * source of truth, so this is race-safe even with concurrent publishes).
 */
export async function publishGiftAction(input: unknown): Promise<PublishResult> {
  const giftId = typeof input === "string" ? input : (input as { giftId?: string })?.giftId;

  if (!giftId || typeof giftId !== "string") {
    return { ok: false, message: "Missing gift to publish.", code: "INVALID_INPUT" };
  }

  const auth = await authenticatedSupabase();

  if (!auth.ok) {
    return { ok: false, message: auth.message, code: "AUTH_REQUIRED" };
  }

  const { supabase, user } = auth;
  const siteUrl = await getSiteUrl();

  const { data: gift, error: giftError } = await supabase
    .from("gifts")
    .select("id,slug,status,recipient_name,owner_id")
    .eq("id", giftId)
    .eq("owner_id", user.id)
    .maybeSingle<Pick<GiftRow, "id" | "slug" | "status" | "recipient_name" | "owner_id">>();

  if (giftError || !gift) {
    return { ok: false, message: "We couldn't find this journey.", code: "GIFT_NOT_FOUND" };
  }

  if (gift.status === "published") {
    return {
      ok: true,
      slug: gift.slug,
      url: `${siteUrl}/gift/${gift.slug}`,
      publishedAt: new Date().toISOString(),
    };
  }

  if (gift.status !== "draft") {
    return {
      ok: false,
      message: "This journey can no longer be published.",
      code: "ALREADY_PUBLISHED",
    };
  }

  const { count: sectionCount } = await supabase
    .from("gift_sections")
    .select("id", { count: "exact", head: true })
    .eq("gift_id", gift.id);

  if (!sectionCount || sectionCount === 0) {
    return {
      ok: false,
      message: "Finish building the journey before creating a link.",
      code: "GIFT_INCOMPLETE",
    };
  }

  const baseSlug = slugifyName(gift.recipient_name);
  const now = new Date().toISOString();
  const maxAttempts = 6;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const candidate =
      attempt === 0 && !RESERVED_SLUGS.has(baseSlug)
        ? `${baseSlug}-${randomSuffix(4)}`
        : `${baseSlug}-${randomSuffix(5 + attempt)}`;

    const { data: updated, error: updateError } = await supabase
      .from("gifts")
      .update({
        slug: candidate,
        status: "published",
        published_at: now,
        updated_at: now,
      })
      .eq("id", gift.id)
      .eq("owner_id", user.id)
      .eq("status", "draft")
      .select("slug,published_at")
      .maybeSingle();

    if (!updateError && updated) {
      return {
        ok: true,
        slug: updated.slug,
        url: `${siteUrl}/gift/${updated.slug}`,
        publishedAt: updated.published_at ?? now,
      };
    }

    // 23505 = unique_violation. Try again with a new random suffix.
    if (updateError && updateError.code !== "23505") {
      return { ok: false, message: "We couldn't create the link. Please try again.", code: "PUBLISH_FAILED" };
    }
  }

  return {
    ok: false,
    message: "We couldn't create a unique link. Please try again.",
    code: "PUBLISH_FAILED",
  };
}
