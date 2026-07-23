"use server";

import { buildDraftSections, buildGiftThemeConfig, mapDraftRowsToBuilderDraft } from "@/lib/gifts/draft-mapper";
import {
  audioMimeTypes,
  draftMediaReferenceSchema,
  giftMediaBucket,
  imageMimeTypes,
  maxAudioUploadBytes,
  maxImageUploadBytes,
  finalizeMediaUploadInputSchema,
  mediaUploadRequestSchema,
  removeGiftMediaInputSchema,
  saveGiftDraftInputSchema,
  type DraftMediaKind,
  type DraftMediaReference,
  type JourneyBuilderDraft,
} from "@/lib/gifts/draft-schema";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type GiftRow = Database["public"]["Tables"]["gifts"]["Row"];
type GiftSectionRow = Database["public"]["Tables"]["gift_sections"]["Row"];
type MediaRow = Database["public"]["Tables"]["media"]["Row"];

type SafeResult<T> =
  | ({ ok: true } & T)
  | {
      ok: false;
      message: string;
    };

type SaveResult = SafeResult<{
  giftId: string;
  savedAt: string;
  draftRevision: number;
}>;

type MediaUploadResult = SafeResult<{
  giftId: string;
  media: DraftMediaReference;
}>;

export type LoadedGiftDraft = SafeResult<{
  giftId: string;
  draft: JourneyBuilderDraft;
  draftStep: number;
  savedAt: string | null;
  draftRevision: number;
}>;

const extensionByMime: Record<string, { preferred: string; allowed: string[] }> = {
  "image/jpeg": { preferred: "jpg", allowed: ["jpg", "jpeg"] },
  "image/png": { preferred: "png", allowed: ["png"] },
  "image/webp": { preferred: "webp", allowed: ["webp"] },
  "audio/mpeg": { preferred: "mp3", allowed: ["mp3", "mpeg"] },
  "audio/wav": { preferred: "wav", allowed: ["wav"] },
  "audio/ogg": { preferred: "ogg", allowed: ["ogg"] },
  "audio/mp4": { preferred: "m4a", allowed: ["m4a", "mp4"] },
  "audio/webm": { preferred: "webm", allowed: ["webm"] },
};

function safeMessage() {
  return "We could not save this draft. Please try again.";
}

function isImageKind(kind: DraftMediaKind) {
  return kind === "memory-image" || kind === "puzzle-image" || kind === "surprise-image";
}

function getFileExtension(fileName: string) {
  const match = /\.([A-Za-z0-9]+)$/.exec(fileName.trim());
  return match?.[1]?.toLowerCase();
}

function validateUploadFile(input: {
  kind: DraftMediaKind;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}) {
  const expectedMimes = isImageKind(input.kind) ? imageMimeTypes : audioMimeTypes;
  const maxBytes = isImageKind(input.kind)
    ? maxImageUploadBytes
    : maxAudioUploadBytes;

  if (!(expectedMimes as readonly string[]).includes(input.mimeType)) {
    return {
      ok: false as const,
      message: isImageKind(input.kind)
        ? "Upload a JPEG, PNG or WebP image."
        : "Upload an MP3, WAV, OGG, M4A or WebM audio file.",
    };
  }

  if (input.sizeBytes > maxBytes) {
    return {
      ok: false as const,
      message: isImageKind(input.kind)
        ? "Images must be 8 MB or smaller."
        : "Audio files must be 15 MB or smaller.",
    };
  }

  const extension = getFileExtension(input.fileName);
  const mimeConfig = extensionByMime[input.mimeType];

  if (!mimeConfig) {
    return { ok: false as const, message: "This file type is not supported." };
  }

  if (extension && !mimeConfig.allowed.includes(extension)) {
    return {
      ok: false as const,
      message: "The file extension does not match the uploaded file type.",
    };
  }

  return { ok: true as const, extension: mimeConfig.preferred };
}

async function authenticatedSupabase() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false as const,
      message: "Sign in to continue.",
    };
  }

  return { ok: true as const, supabase, user };
}

async function createDraftGift(input: {
  ownerId: string;
  draft: JourneyBuilderDraft;
  draftStep: number;
  supabase: Awaited<ReturnType<typeof createClient>>;
}) {
  const now = new Date().toISOString();
  const slug = `draft-${crypto.randomUUID()}`;

  return input.supabase
    .from("gifts")
    .insert({
      owner_id: input.ownerId,
      slug,
      occasion: "birthday",
      recipient_name: input.draft.recipientName,
      sender_name: "Creator",
      status: "draft",
      pin_required: input.draft.pin.length === 4,
      builder_version: 1,
      draft_step: input.draftStep,
      draft_revision: 1,
      theme_config: buildGiftThemeConfig(input.draft),
      last_saved_at: now,
    })
    .select("id,last_saved_at,draft_revision")
    .single();
}

async function updateDraftGift(input: {
  giftId: string;
  ownerId: string;
  draft: JourneyBuilderDraft;
  draftStep: number;
  supabase: Awaited<ReturnType<typeof createClient>>;
}) {
  const { data: existing, error: existingError } = await input.supabase
    .from("gifts")
    .select("id,draft_revision,status,owner_id")
    .eq("id", input.giftId)
    .eq("owner_id", input.ownerId)
    .eq("status", "draft")
    .maybeSingle<Pick<GiftRow, "id" | "draft_revision" | "status" | "owner_id">>();

  if (existingError || !existing) {
    return {
      data: null,
      error: existingError ?? new Error("Draft was not found."),
    };
  }

  const now = new Date().toISOString();

  return input.supabase
    .from("gifts")
    .update({
      recipient_name: input.draft.recipientName,
      occasion: "birthday",
      sender_name: "Creator",
      status: "draft",
      pin_required: input.draft.pin.length === 4,
      builder_version: 1,
      draft_step: input.draftStep,
      draft_revision: existing.draft_revision + 1,
      theme_config: buildGiftThemeConfig(input.draft),
      last_saved_at: now,
    })
    .eq("id", existing.id)
    .eq("owner_id", input.ownerId)
    .eq("status", "draft")
    .select("id,last_saved_at,draft_revision")
    .single();
}

async function saveParsedDraft(input: {
  giftId?: string | null;
  ownerId: string;
  draft: JourneyBuilderDraft;
  draftStep: number;
  supabase: Awaited<ReturnType<typeof createClient>>;
}): Promise<SaveResult> {
  const { data: gift, error: giftError } = input.giftId
    ? await updateDraftGift({
        giftId: input.giftId,
        ownerId: input.ownerId,
        draft: input.draft,
        draftStep: input.draftStep,
        supabase: input.supabase,
      })
    : await createDraftGift({
        ownerId: input.ownerId,
        draft: input.draft,
        draftStep: input.draftStep,
        supabase: input.supabase,
      });

  if (giftError || !gift) {
    return { ok: false, message: safeMessage() };
  }

  const sections = buildDraftSections(input.draft).map((section) => ({
    ...section,
    gift_id: gift.id,
  }));

  const { error: sectionError } = await input.supabase
    .from("gift_sections")
    .upsert(sections, { onConflict: "gift_id,builder_key" });

  if (sectionError) {
    return { ok: false, message: safeMessage() };
  }

  return {
    ok: true,
    giftId: gift.id,
    savedAt: gift.last_saved_at ?? new Date().toISOString(),
    draftRevision: gift.draft_revision,
  };
}

export async function saveGiftDraftAction(input: unknown): Promise<SaveResult> {
  const parsed = saveGiftDraftInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Please check the draft.",
    };
  }

  const auth = await authenticatedSupabase();

  if (!auth.ok) {
    return auth;
  }

  return saveParsedDraft({
    giftId: parsed.data.giftId,
    ownerId: auth.user.id,
    draft: parsed.data.draft,
    draftStep: parsed.data.draftStep,
    supabase: auth.supabase,
  });
}

export async function loadGiftDraft(giftId: string): Promise<LoadedGiftDraft> {
  const auth = await authenticatedSupabase();

  if (!auth.ok) {
    return auth;
  }

  const { data: gift, error: giftError } = await auth.supabase
    .from("gifts")
    .select("*")
    .eq("id", giftId)
    .eq("owner_id", auth.user.id)
    .eq("status", "draft")
    .maybeSingle<GiftRow>();

  if (giftError || !gift) {
    return {
      ok: false,
      message: "Draft was not found.",
    };
  }

  const { data: sections, error: sectionsError } = await auth.supabase
    .from("gift_sections")
    .select("builder_key,section_type,title,section_order,content")
    .eq("gift_id", gift.id)
    .order("section_order", { ascending: true })
    .returns<
      Pick<
        GiftSectionRow,
        "builder_key" | "section_type" | "title" | "section_order" | "content"
      >[]
    >();

  const { data: mediaRows, error: mediaError } = await auth.supabase
    .from("media")
    .select("*")
    .eq("gift_id", gift.id)
    .order("sort_order", { ascending: true })
    .returns<MediaRow[]>();

  if (sectionsError || mediaError) {
    return {
      ok: false,
      message: "Draft was not found.",
    };
  }

  const signedUrls: Record<string, string | undefined> = {};

  await Promise.all(
    (mediaRows ?? []).map(async (row) => {
      const { data } = await auth.supabase.storage
        .from(giftMediaBucket)
        .createSignedUrl(row.storage_path, 60 * 60);

      signedUrls[row.id] = data?.signedUrl;
    }),
  );

  return {
    ok: true,
    giftId: gift.id,
    draft: mapDraftRowsToBuilderDraft({
      sections: sections ?? [],
      mediaRows: mediaRows ?? [],
      signedUrls,
    }),
    draftStep: gift.draft_step,
    savedAt: gift.last_saved_at,
    draftRevision: gift.draft_revision,
  };
}

export async function requestMediaUploadAction(
  input: unknown,
): Promise<MediaUploadResult> {
  const parsed = mediaUploadRequestSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Please check the file.",
    };
  }

  const validation = validateUploadFile(parsed.data.media);

  if (!validation.ok) {
    return validation;
  }

  const auth = await authenticatedSupabase();

  if (!auth.ok) {
    return auth;
  }

  const saved = await saveParsedDraft({
    giftId: parsed.data.giftId,
    ownerId: auth.user.id,
    draft: parsed.data.draft,
    draftStep: parsed.data.draftStep,
    supabase: auth.supabase,
  });

  if (!saved.ok) {
    return saved;
  }

  const mediaId = crypto.randomUUID();
  const storagePath = `${auth.user.id}/${saved.giftId}/${mediaId}.${validation.extension}`;

  return {
    ok: true,
    giftId: saved.giftId,
    media: {
      id: mediaId,
      kind: parsed.data.media.kind,
      storagePath,
      originalFilename: parsed.data.media.fileName,
      mimeType: parsed.data.media.mimeType,
      sizeBytes: parsed.data.media.sizeBytes,
    },
  };
}

function isExpectedMediaPath(input: {
  path: string;
  userId: string;
  giftId: string;
  mediaId: string;
}) {
  return input.path.startsWith(
    `${input.userId}/${input.giftId}/${input.mediaId}.`,
  );
}

export async function finalizeMediaUploadAction(
  input: unknown,
): Promise<MediaUploadResult> {
  const parsed = finalizeMediaUploadInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Please check the upload.",
    };
  }

  const validation = validateUploadFile({
    kind: parsed.data.media.kind,
    fileName: parsed.data.media.fileName,
    mimeType: parsed.data.media.mimeType,
    sizeBytes: parsed.data.media.sizeBytes,
  });

  if (!validation.ok) {
    return validation;
  }

  const auth = await authenticatedSupabase();

  if (!auth.ok) {
    return auth;
  }

  if (
    !isExpectedMediaPath({
      path: parsed.data.media.storagePath,
      userId: auth.user.id,
      giftId: parsed.data.giftId,
      mediaId: parsed.data.media.id,
    })
  ) {
    return { ok: false, message: "Upload path was invalid." };
  }

  const saved = await saveParsedDraft({
    giftId: parsed.data.giftId,
    ownerId: auth.user.id,
    draft: parsed.data.draft,
    draftStep: parsed.data.draftStep,
    supabase: auth.supabase,
  });

  if (!saved.ok) {
    return saved;
  }

  const mediaType = isImageKind(parsed.data.media.kind) ? "image" : "audio";
  const { error: mediaError } = await auth.supabase.from("media").upsert({
    id: parsed.data.media.id,
    gift_id: parsed.data.giftId,
    media_type: mediaType,
    media_kind: parsed.data.media.kind,
    client_key: parsed.data.media.clientKey,
    storage_path: parsed.data.media.storagePath,
    original_filename: parsed.data.media.fileName,
    mime_type: parsed.data.media.mimeType,
    size_bytes: parsed.data.media.sizeBytes,
    sort_order: 0,
  });

  if (mediaError) {
    return {
      ok: false,
      message: "The upload finished, but the draft could not save it. Please retry.",
    };
  }

  if (parsed.data.media.oldMediaId) {
    await removeMediaById({
      supabase: auth.supabase,
      giftId: parsed.data.giftId,
      mediaId: parsed.data.media.oldMediaId,
    });
  }

  const { data: signed } = await auth.supabase.storage
    .from(giftMediaBucket)
    .createSignedUrl(parsed.data.media.storagePath, 60 * 60);

  const media = draftMediaReferenceSchema.parse({
    id: parsed.data.media.id,
    kind: parsed.data.media.kind,
    storagePath: parsed.data.media.storagePath,
    signedUrl: signed?.signedUrl,
    originalFilename: parsed.data.media.fileName,
    mimeType: parsed.data.media.mimeType,
    sizeBytes: parsed.data.media.sizeBytes,
  });

  return {
    ok: true,
    giftId: parsed.data.giftId,
    media,
  };
}

async function removeMediaById(input: {
  supabase: Awaited<ReturnType<typeof createClient>>;
  giftId: string;
  mediaId: string;
}) {
  const { data: media } = await input.supabase
    .from("media")
    .select("id,storage_path")
    .eq("id", input.mediaId)
    .eq("gift_id", input.giftId)
    .maybeSingle<Pick<MediaRow, "id" | "storage_path">>();

  if (!media) {
    return;
  }

  await input.supabase
    .from("media")
    .delete()
    .eq("id", media.id)
    .eq("gift_id", input.giftId);

  await input.supabase.storage
    .from(giftMediaBucket)
    .remove([media.storage_path]);
}

export async function removeGiftMediaAction(
  input: unknown,
): Promise<SafeResult<object>> {
  const parsed = removeGiftMediaInputSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, message: "Please check the media item." };
  }

  const auth = await authenticatedSupabase();

  if (!auth.ok) {
    return auth;
  }

  const { data: gift } = await auth.supabase
    .from("gifts")
    .select("id")
    .eq("id", parsed.data.giftId)
    .eq("owner_id", auth.user.id)
    .eq("status", "draft")
    .maybeSingle<Pick<GiftRow, "id">>();

  if (!gift) {
    return { ok: false, message: "Draft was not found." };
  }

  await removeMediaById({
    supabase: auth.supabase,
    giftId: parsed.data.giftId,
    mediaId: parsed.data.mediaId,
  });

  return { ok: true };
}
