"use server";

import {
  buildDraftSections,
  buildGiftThemeConfig,
  mapDraftRowsToBuilderDraft,
  type DraftSectionBuilderRow,
} from "@/lib/gifts/draft-mapper";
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
import { hashPin } from "@/lib/gifts/pin-crypto";
import { implementedSectionTypes } from "@/lib/gifts/section-schemas";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import type { ImplementedGiftSectionType } from "@/types/gift";

type GiftRow = Database["public"]["Tables"]["gifts"]["Row"];
type GiftSectionRow = Database["public"]["Tables"]["gift_sections"]["Row"];
type MediaRow = Database["public"]["Tables"]["media"]["Row"];

type DraftActionErrorCode =
  | "AUTH_REQUIRED"
  | "INVALID_INPUT"
  | "INVALID_UPLOAD"
  | "DRAFT_NOT_FOUND"
  | "DRAFT_PIN_INVALID"
  | "GIFT_SAVE_FAILED"
  | "DUPLICATE_SECTION_KEY"
  | "DUPLICATE_SECTION_ORDER"
  | "INVALID_SECTION_TYPE"
  | "INVALID_SECTION_ROW"
  | "SECTION_SAVE_FAILED"
  | "UPLOAD_PATH_INVALID"
  | "MEDIA_METADATA_FAILED";

type SafeResult<T> =
  | ({ ok: true } & T)
  | {
      ok: false;
      message: string;
      code?: DraftActionErrorCode;
      recoverableGiftId?: string;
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

type SafeDatabaseError = {
  code?: string;
  message: string;
  details?: string;
  hint?: string;
};

function isUnknownRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalErrorField(
  error: Record<string, unknown>,
  field: "code" | "details" | "hint",
) {
  const value = error[field];
  return typeof value === "string" && value ? value : undefined;
}

function normalizeDatabaseError(error: unknown): SafeDatabaseError {
  if (isUnknownRecord(error)) {
    return {
      code: optionalErrorField(error, "code"),
      message:
        typeof error.message === "string" && error.message
          ? error.message
          : "Database request failed.",
      details: optionalErrorField(error, "details"),
      hint: optionalErrorField(error, "hint"),
    };
  }

  if (typeof error === "string") {
    return { message: error || "Database request failed." };
  }

  return { message: "Database request failed." };
}

function logDraftActionIssue(
  label: string,
  error: unknown,
  context?: Record<string, unknown>,
) {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  const safeError = normalizeDatabaseError(error);
  console.error(`[draft-action] ${label}`, {
    code: safeError.code,
    message: safeError.message,
    details: safeError.details,
    hint: safeError.hint,
    ...context,
  });
}

type DraftSectionWriteRow = DraftSectionBuilderRow & {
  gift_id: string;
};

function duplicateValues<T extends string | number>(values: T[]) {
  const seen = new Set<T>();
  const duplicates = new Set<T>();

  values.forEach((value) => {
    if (seen.has(value)) {
      duplicates.add(value);
    }
    seen.add(value);
  });

  return [...duplicates];
}

function hasForbiddenDraftContent(
  value: unknown,
  key?: string,
): "blob-url" | "signed-url" | "plain-pin" | null {
  if (key === "signedUrl") {
    return "signed-url";
  }

  if (key === "pin" || key === "pinHash" || key === "pin_hash") {
    return "plain-pin";
  }

  if (typeof value === "string" && value.startsWith("blob:")) {
    return "blob-url";
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const issue = hasForbiddenDraftContent(item);
      if (issue) {
        return issue;
      }
    }
    return null;
  }

  if (isUnknownRecord(value)) {
    for (const [entryKey, entryValue] of Object.entries(value)) {
      const issue = hasForbiddenDraftContent(entryValue, entryKey);
      if (issue) {
        return issue;
      }
    }
  }

  return null;
}

function validateDraftSectionRows(
  rows: DraftSectionWriteRow[],
):
  | { ok: true }
  | {
      ok: false;
      code:
        | "DUPLICATE_SECTION_KEY"
        | "DUPLICATE_SECTION_ORDER"
        | "INVALID_SECTION_TYPE"
        | "INVALID_SECTION_ROW";
      message: string;
      context: Record<string, unknown>;
    } {
  const duplicateKeys = duplicateValues(rows.map((row) => row.builder_key));
  if (duplicateKeys.length > 0) {
    return {
      ok: false,
      code: "DUPLICATE_SECTION_KEY",
      message: "Draft contains duplicate section keys.",
      context: { duplicateKeys },
    };
  }

  const duplicateOrders = duplicateValues(rows.map((row) => row.section_order));
  if (duplicateOrders.length > 0) {
    return {
      ok: false,
      code: "DUPLICATE_SECTION_ORDER",
      message: "Draft contains duplicate section positions.",
      context: { duplicateOrders },
    };
  }

  const allowedTypes = new Set<ImplementedGiftSectionType>(
    implementedSectionTypes,
  );
  const invalidTypes = rows
    .filter((row) => !allowedTypes.has(row.section_type))
    .map((row) => ({
      builderKey: row.builder_key,
      sectionType: row.section_type,
    }));

  if (invalidTypes.length > 0) {
    return {
      ok: false,
      code: "INVALID_SECTION_TYPE",
      message: "Draft contains an unsupported section type.",
      context: { invalidTypes },
    };
  }

  for (const row of rows) {
    if (!Number.isFinite(row.section_order) || !Number.isInteger(row.section_order)) {
      return {
        ok: false,
        code: "INVALID_SECTION_ROW",
        message: "Draft contains an invalid section position.",
        context: {
          builderKey: row.builder_key,
          sectionType: row.section_type,
          sectionOrder: row.section_order,
        },
      };
    }

    try {
      if (JSON.stringify(row.content) === undefined) {
        throw new TypeError("Section content was not JSON serializable.");
      }
    } catch {
      return {
        ok: false,
        code: "INVALID_SECTION_ROW",
        message: "Draft contains invalid section content.",
        context: {
          builderKey: row.builder_key,
          sectionType: row.section_type,
          sectionOrder: row.section_order,
        },
      };
    }

    const forbiddenContent = hasForbiddenDraftContent(row.content);
    if (forbiddenContent) {
      return {
        ok: false,
        code: "INVALID_SECTION_ROW",
        message: "Draft contains temporary or private section data.",
        context: {
          builderKey: row.builder_key,
          sectionType: row.section_type,
          sectionOrder: row.section_order,
          forbiddenContent,
        },
      };
    }
  }

  return { ok: true };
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

export async function authenticatedSupabase() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false as const,
      message: "Sign in to continue.",
      code: "AUTH_REQUIRED" as const,
    };
  }

  return { ok: true as const, supabase, user };
}

async function createDraftGift(input: {
  ownerId: string;
  draft: JourneyBuilderDraft;
  draftStep: number;
  supabase: Awaited<ReturnType<typeof createClient>>;
  pinHash: string | null;
  pinRequired: boolean;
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
      pin_hash: input.pinHash,
      pin_required: input.pinRequired,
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
    .select("id,draft_revision,status,owner_id,pin_hash,pin_required")
    .eq("id", input.giftId)
    .eq("owner_id", input.ownerId)
    .eq("status", "draft")
    .maybeSingle<
      Pick<
        GiftRow,
        "id" | "draft_revision" | "status" | "owner_id" | "pin_hash" | "pin_required"
      >
    >();

  if (existingError || !existing) {
    return {
      data: null,
      error: existingError ?? new Error("Draft was not found."),
    };
  }

  const now = new Date().toISOString();
  const pinFields = await resolvePinFields({
    draft: input.draft,
    existingHash: existing.pin_hash,
  });

  if (!pinFields.ok) {
    return {
      data: null,
      error: new Error(pinFields.message),
      safeMessage: pinFields.message,
    };
  }

  return input.supabase
    .from("gifts")
    .update({
      recipient_name: input.draft.recipientName,
      occasion: "birthday",
      sender_name: "Creator",
      status: "draft",
      pin_hash: pinFields.pinHash,
      pin_required: pinFields.pinRequired,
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

async function resolvePinFields(input: {
  draft: JourneyBuilderDraft;
  existingHash?: string | null;
}): Promise<
  | {
      ok: true;
      pinHash: string | null;
      pinRequired: boolean;
    }
  | {
      ok: false;
      message: string;
    }
> {
  if (!input.draft.pinEnabled) {
    return {
      ok: true,
      pinHash: null,
      pinRequired: false,
    };
  }

  if (/^\d{4}$/.test(input.draft.pin)) {
    return {
      ok: true,
      pinHash: await hashPin(input.draft.pin),
      pinRequired: true,
    };
  }

  if (!input.draft.pin && input.existingHash) {
    return {
      ok: true,
      pinHash: input.existingHash,
      pinRequired: true,
    };
  }

  return {
    ok: false,
    message: "Enter a 4-digit PIN or turn PIN protection off.",
  };
}

async function saveParsedDraft(input: {
  giftId?: string | null;
  ownerId: string;
  draft: JourneyBuilderDraft;
  draftStep: number;
  supabase: Awaited<ReturnType<typeof createClient>>;
}): Promise<SaveResult> {
  const createPinFields = input.giftId
    ? null
    : await resolvePinFields({ draft: input.draft });

  if (createPinFields && !createPinFields.ok) {
    return {
      ok: false,
      message: createPinFields.message,
      code: "DRAFT_PIN_INVALID",
    };
  }

  const giftResult = input.giftId
    ? await updateDraftGift({
        giftId: input.giftId,
        ownerId: input.ownerId,
        draft: input.draft,
        draftStep: input.draftStep,
        supabase: input.supabase,
      })
    : createPinFields
      ? await createDraftGift({
          ownerId: input.ownerId,
          draft: input.draft,
          draftStep: input.draftStep,
          supabase: input.supabase,
          pinHash: createPinFields.pinHash,
          pinRequired: createPinFields.pinRequired,
        })
      : {
          data: null,
          error: new Error("Draft could not prepare PIN settings."),
        };
  const { data: gift, error: giftError } = giftResult;

  if (giftError || !gift) {
    logDraftActionIssue("gift-save-failed", giftError, {
      hasGiftId: Boolean(input.giftId),
    });

    return {
      ok: false,
      message:
        giftError?.message === "Enter a 4-digit PIN or turn PIN protection off."
          ? giftError.message
          : safeMessage(),
      code:
        giftError?.message === "Enter a 4-digit PIN or turn PIN protection off."
          ? "DRAFT_PIN_INVALID"
          : "GIFT_SAVE_FAILED",
    };
  }

  const sections = buildDraftSections(input.draft).map((section) => ({
    ...section,
    gift_id: gift.id,
  }));
  const sectionValidation = validateDraftSectionRows(sections);

  if (!sectionValidation.ok) {
    logDraftActionIssue("section-validation-failed", sectionValidation.message, {
      giftId: gift.id,
      sectionCount: sections.length,
      ...sectionValidation.context,
      sections: sections.map((section) => ({
        builderKey: section.builder_key,
        sectionType: section.section_type,
        sectionOrder: section.section_order,
      })),
    });

    return {
      ok: false,
      message: sectionValidation.message,
      code: sectionValidation.code,
      recoverableGiftId: gift.id,
    };
  }

  const { error: sectionError } = await input.supabase
    .from("gift_sections")
    .upsert(sections, { onConflict: "gift_id,builder_key" });

  if (sectionError) {
    logDraftActionIssue("section-upsert-failed", sectionError, {
      giftId: gift.id,
      sectionCount: sections.length,
      sections: sections.map((section) => ({
        builderKey: section.builder_key,
        sectionType: section.section_type,
        sectionOrder: section.section_order,
      })),
    });

    return {
      ok: false,
      message: safeMessage(),
      code: "SECTION_SAVE_FAILED",
      recoverableGiftId: gift.id,
    };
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
      code: "INVALID_INPUT",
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
    logDraftActionIssue("draft-load-failed", giftError, { giftId });

    return {
      ok: false,
      message: "Draft was not found.",
      code: "DRAFT_NOT_FOUND",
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
    logDraftActionIssue("draft-load-sections-or-media-failed", sectionsError ?? mediaError, {
      giftId: gift.id,
    });

    return {
      ok: false,
      message: "Draft was not found.",
      code: "DRAFT_NOT_FOUND",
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

  const draft = mapDraftRowsToBuilderDraft({
    sections: sections ?? [],
    mediaRows: mediaRows ?? [],
    signedUrls,
  });
  draft.pinEnabled = gift.pin_required;
  draft.pinConfigured = gift.pin_required && Boolean(gift.pin_hash);
  draft.pin = "";

  return {
    ok: true,
    giftId: gift.id,
    draft,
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
      code: "INVALID_INPUT",
    };
  }

  const validation = validateUploadFile(parsed.data.media);

  if (!validation.ok) {
    return { ...validation, code: "INVALID_UPLOAD" };
  }

  const auth = await authenticatedSupabase();

  if (!auth.ok) {
    return auth;
  }

  const { data: gift, error: giftError } = await auth.supabase
    .from("gifts")
    .select("id")
    .eq("id", parsed.data.giftId)
    .eq("owner_id", auth.user.id)
    .eq("status", "draft")
    .maybeSingle<Pick<GiftRow, "id">>();

  if (giftError || !gift) {
    logDraftActionIssue("media-request-draft-not-found", giftError, {
      giftId: parsed.data.giftId,
    });

    return {
      ok: false,
      message: "Draft was not found.",
      code: "DRAFT_NOT_FOUND",
    };
  }

  const mediaId = crypto.randomUUID();
  const storagePath = `${auth.user.id}/${gift.id}/${mediaId}.${validation.extension}`;

  return {
    ok: true,
    giftId: gift.id,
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
      code: "INVALID_INPUT",
    };
  }

  const validation = validateUploadFile({
    kind: parsed.data.media.kind,
    fileName: parsed.data.media.fileName,
    mimeType: parsed.data.media.mimeType,
    sizeBytes: parsed.data.media.sizeBytes,
  });

  if (!validation.ok) {
    return { ...validation, code: "INVALID_UPLOAD" };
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
    return {
      ok: false,
      message: "Upload path was invalid.",
      code: "UPLOAD_PATH_INVALID",
    };
  }

  const { data: gift, error: giftError } = await auth.supabase
    .from("gifts")
    .select("id")
    .eq("id", parsed.data.giftId)
    .eq("owner_id", auth.user.id)
    .eq("status", "draft")
    .maybeSingle<Pick<GiftRow, "id">>();

  if (giftError || !gift) {
    logDraftActionIssue("media-finalize-draft-not-found", giftError, {
      giftId: parsed.data.giftId,
    });

    return {
      ok: false,
      message: "Draft was not found.",
      code: "DRAFT_NOT_FOUND",
    };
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
    logDraftActionIssue("media-metadata-upsert-failed", mediaError, {
      giftId: parsed.data.giftId,
      mediaKind: parsed.data.media.kind,
    });

    await auth.supabase.storage
      .from(giftMediaBucket)
      .remove([parsed.data.media.storagePath]);

    return {
      ok: false,
      message: "The upload finished, but the draft could not save it. Please retry.",
      code: "MEDIA_METADATA_FAILED",
    };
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
    return {
      ok: false,
      message: "Please check the media item.",
      code: "INVALID_INPUT",
    };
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
    return {
      ok: false,
      message: "Draft was not found.",
      code: "DRAFT_NOT_FOUND",
    };
  }

  await removeMediaById({
    supabase: auth.supabase,
    giftId: parsed.data.giftId,
    mediaId: parsed.data.mediaId,
  });

  return { ok: true };
}
