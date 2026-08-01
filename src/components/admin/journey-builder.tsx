"use client";

/* eslint-disable @next/next/no-img-element -- Theme selector uses generated local WebP thumbnails. */

import Link from "next/link";
import type { CSSProperties, ChangeEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  Eye,
  Loader2,
  Plus,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";

import {
  type AudioId,
  type BuilderDraft,
  type CakeId,
  type GameId,
  type MemoryDraft,
  type MemoryLayoutId,
  type ThemeId,
  type WrapId,
  type WishDraft,
  audioOptions,
  builderSteps,
  cakeOptions,
  gameOptions,
  getPreviewImage,
  getThemeOption,
  initialBuilderDraft,
  memoryLayoutOptions,
  themeOptions,
  wrapOptions,
} from "@/components/admin/journey-builder-data";
import {
  CakeObject,
  GiftObject,
  JourneyBuilderPreview,
} from "@/components/admin/journey-builder-preview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  finalizeMediaUploadAction,
  removeGiftMediaAction,
  requestMediaUploadAction,
  saveGiftDraftAction,
} from "@/lib/gifts/draft-actions";
import { publishGiftAction } from "@/lib/gifts/publish-actions";
import { PublishSuccessDialog } from "@/components/admin/publish-success-dialog";
import type {
  DraftMediaReference,
} from "@/lib/gifts/draft-schema";
import { createClient as createBrowserSupabaseClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type DraftPatch = Partial<BuilderDraft>;
type SaveStatus = "idle" | "saving" | "saved" | "failed";
type SaveDraftActionResult = Awaited<ReturnType<typeof saveGiftDraftAction>>;
type UploadStatus =
  | "idle"
  | "validating"
  | "uploading"
  | "finalizing"
  | "saving"
  | "success"
  | "error";

type UploadState = {
  status: UploadStatus;
  error: string | null;
};

type SaveDraftOptions = {
  finalStep?: boolean;
  quiet?: boolean;
  successMessage?: string;
};

type SaveQueueBatch = {
  snapshot: BuilderDraft;
  options?: SaveDraftOptions;
  waiters: Array<(result: SaveDraftActionResult) => void>;
};

function mergeSaveOptions(
  current: SaveDraftOptions | undefined,
  next: SaveDraftOptions | undefined,
): SaveDraftOptions {
  return {
    finalStep: Boolean(current?.finalStep || next?.finalStep),
    quiet: Boolean(current?.quiet) && Boolean(next?.quiet),
    successMessage: next?.successMessage ?? current?.successMessage,
  };
}

type MediaTarget =
  | {
      kind: "memory-image";
      clientKey: string;
      oldMedia?: DraftMediaReference;
      applyPreview: (objectUrl: string | undefined) => void;
      applyMedia: (media: DraftMediaReference) => void;
    }
  | {
      kind: "puzzle-image" | "surprise-image" | "custom-audio";
      clientKey: string;
      oldMedia?: DraftMediaReference;
      applyPreview?: (objectUrl: string | undefined) => void;
      applyMedia: (media: DraftMediaReference) => void;
    };

const uploadBusyStatuses: UploadStatus[] = [
  "validating",
  "uploading",
  "finalizing",
  "saving",
];

const uploadImageTypes = ["image/jpeg", "image/png", "image/webp"];
const uploadAudioTypes = [
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/mp4",
  "audio/webm",
];
const maxImageBytes = 8 * 1024 * 1024;
const maxAudioBytes = 15 * 1024 * 1024;

function cloneDraft(draft: BuilderDraft) {
  return structuredClone(draft) as BuilderDraft;
}

function mediaForSave(media: DraftMediaReference | undefined) {
  if (!media) {
    return undefined;
  }

  return {
    id: media.id,
    kind: media.kind,
    storagePath: media.storagePath,
    originalFilename: media.originalFilename,
    mimeType: media.mimeType,
    sizeBytes: media.sizeBytes,
  } satisfies DraftMediaReference;
}

function draftForSave(draft: BuilderDraft) {
  const clean = normalizeDraft(draft);

  clean.createStatus = undefined;
  clean.customAudioMedia = mediaForSave(clean.customAudioMedia);
  clean.puzzleMedia = mediaForSave(clean.puzzleMedia);
  clean.surpriseMedia = mediaForSave(clean.surpriseMedia);
  clean.puzzlePreviewUrl = undefined;
  clean.surprisePreviewUrl = undefined;
  clean.memories = clean.memories.map((memory) => ({
    ...memory,
    previewUrl: undefined,
    media: mediaForSave(memory.media),
  }));

  return clean;
}

function mediaPreview(media: DraftMediaReference | undefined) {
  return media?.signedUrl;
}

function isStableWish(wish: WishDraft): wish is Exclude<WishDraft, string> {
  return typeof wish !== "string";
}

function normalizeWishes(wishes: WishDraft[]) {
  return wishes.map((wish, index) =>
    isStableWish(wish)
      ? wish
      : {
          id: `wish-${index + 1}`,
          text: wish,
        },
  );
}

function normalizeDraft(draft: BuilderDraft) {
  const cloned = cloneDraft(draft);

  return {
    ...cloned,
    pinEnabled: Boolean(cloned.pinEnabled),
    pinConfigured: Boolean(cloned.pinConfigured),
    wishes: normalizeWishes(draft.wishes),
  };
}

export function getMemoryPreviewSource(memory: MemoryDraft) {
  return memory.previewUrl || mediaPreview(memory.media) || memory.imageUrl;
}

function isObjectUrl(value?: string) {
  return Boolean(value?.startsWith("blob:"));
}

function revokeObjectUrl(value: string | undefined, knownUrls: Set<string>) {
  if (value && knownUrls.has(value)) {
    URL.revokeObjectURL(value);
    knownUrls.delete(value);
  }
}

function uploadKeyFor(target: Pick<MediaTarget, "kind" | "clientKey">) {
  return `${target.kind}:${target.clientKey}`;
}

function uploadKeyForMedia(media: DraftMediaReference | undefined) {
  if (!media) {
    return undefined;
  }

  if (media.kind === "custom-audio") {
    return "custom-audio:custom-audio";
  }

  if (media.kind === "puzzle-image") {
    return "puzzle-image:puzzle";
  }

  if (media.kind === "surprise-image") {
    return "surprise-image:surprise";
  }

  return undefined;
}

function isUploadBusy(uploadState: UploadState | undefined) {
  return uploadState ? uploadBusyStatuses.includes(uploadState.status) : false;
}

function uploadLabel(state: UploadState | undefined, fallback: string) {
  switch (state?.status) {
    case "validating":
      return "Checking...";
    case "uploading":
      return "Uploading...";
    case "finalizing":
      return "Finalizing...";
    case "saving":
      return "Saving...";
    case "success":
      return "Uploaded";
    case "error":
    case "idle":
    default:
      return fallback;
  }
}

function validateClientUpload(file: File, kind: MediaTarget["kind"]) {
  const isImage =
    kind === "memory-image" ||
    kind === "puzzle-image" ||
    kind === "surprise-image";
  const allowedTypes = isImage ? uploadImageTypes : uploadAudioTypes;
  const maxBytes = isImage ? maxImageBytes : maxAudioBytes;

  if (!allowedTypes.includes(file.type)) {
    return isImage
      ? "Upload a JPEG, PNG or WebP image."
      : "Upload an MP3, WAV, OGG, M4A or WebM audio file.";
  }

  if (file.size > maxBytes) {
    return isImage
      ? "Images must be 8 MB or smaller."
      : "Audio files must be 15 MB or smaller.";
  }

  return null;
}

function toSafeUploadMessage(error: unknown) {
  if (error instanceof Error) {
    if (error.message && !/https?:\/\//i.test(error.message)) {
      return error.message;
    }
  }

  return "The upload failed. Please try again.";
}

class UploadFlowError extends Error {
  stage: "prepare" | "storage" | "metadata" | "draft-attachment";

  constructor(
    message: string,
    stage: "prepare" | "storage" | "metadata" | "draft-attachment",
  ) {
    super(message);
    this.stage = stage;
  }
}

function draftWithMedia(
  draft: BuilderDraft,
  target: MediaTarget,
  media: DraftMediaReference,
) {
  const next = normalizeDraft(draft);

  if (target.kind === "memory-image") {
    return {
      ...next,
      createStatus: undefined,
      memories: next.memories.map((memory) =>
        memory.id === target.clientKey
          ? {
              ...memory,
              media,
              previewUrl: undefined,
            }
          : memory,
      ),
    };
  }

  if (target.kind === "puzzle-image") {
    return {
      ...next,
      createStatus: undefined,
      puzzleMedia: media,
      puzzlePreviewUrl: undefined,
    };
  }

  if (target.kind === "surprise-image") {
    return {
      ...next,
      createStatus: undefined,
      surpriseMedia: media,
      surprisePreviewUrl: undefined,
    };
  }

  return {
    ...next,
    createStatus: undefined,
    customAudioMedia: media,
    customAudioUrl: "",
  };
}

function mergeMemory(
  memory: MemoryDraft,
  patch: Partial<MemoryDraft>,
  knownUrls: Set<string>,
) {
  if ("previewUrl" in patch && patch.previewUrl !== memory.previewUrl) {
    if (patch.previewUrl && isObjectUrl(patch.previewUrl)) {
      knownUrls.add(patch.previewUrl);
    }

    revokeObjectUrl(memory.previewUrl, knownUrls);
  }

  return { ...memory, ...patch };
}

export function JourneyBuilder({
  initialDraft = initialBuilderDraft,
  initialDraftId,
  initialSavedAt,
  initialDraftStep = 0,
}: {
  initialDraft?: BuilderDraft;
  initialDraftId?: string;
  initialSavedAt?: string | null;
  initialDraftStep?: number;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<BuilderDraft>(() =>
    normalizeDraft(initialDraft),
  );
  const [stepIndex, setStepIndex] = useState(initialDraftStep);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(
    initialSavedAt ? "saved" : "idle",
  );
  const [saveMessage, setSaveMessage] = useState(
    initialSavedAt ? "Saved" : "Not saved yet",
  );
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(
    initialSavedAt ?? null,
  );
  const [uploadStates, setUploadStates] = useState<Record<string, UploadState>>(
    {},
  );
  const [isOpeningPreview, setIsOpeningPreview] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedLink, setPublishedLink] = useState<{ url: string; slug: string } | null>(null);
  const pendingSaveRef = useRef<SaveQueueBatch | null>(null);
  const saveWorkerRef = useRef<Promise<void> | null>(null);
  const mountedRef = useRef(false);
  const latestDraftRef = useRef(draft);
  const latestStepRef = useRef(stepIndex);
  const giftIdRef = useRef<string | null>(initialDraftId ?? null);
  const routeReplacedRef = useRef(Boolean(initialDraftId));
  const objectUrlsRef = useRef(new Set<string>());
  const nextLocalIdRef = useRef(1);
  const uploadRetryRef = useRef(new Map<string, () => void>());
  const activeUploadKeysRef = useRef(new Set<string>());
  const step = builderSteps[stepIndex];
  const stepNumber = stepIndex + 1;
  const percent = Math.round((stepNumber / builderSteps.length) * 100);
  const canSkip = stepIndex >= 4 && stepIndex < builderSteps.length - 1;

  function createUniqueId(prefix: string, existingIds: string[]) {
    const existing = new Set(existingIds);
    let id = `${prefix}-${nextLocalIdRef.current}`;

    while (existing.has(id)) {
      nextLocalIdRef.current += 1;
      id = `${prefix}-${nextLocalIdRef.current}`;
    }

    nextLocalIdRef.current += 1;

    return id;
  }

  function setUploadState(key: string, state: UploadState) {
    setUploadStates((current) => ({
      ...current,
      [key]: state,
    }));
  }

  function clearUploadIssue(key: string | undefined) {
    if (!key) {
      return;
    }

    uploadRetryRef.current.delete(key);
    setUploadStates((current) => {
      if (!current[key]) {
        return current;
      }

      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function retryUpload(key: string) {
    uploadRetryRef.current.get(key)?.();
  }

  function hasBusyUpload() {
    return (
      activeUploadKeysRef.current.size > 0 ||
      Object.values(uploadStates).some(isUploadBusy)
    );
  }

  function hasFailedUpload() {
    return Object.entries(uploadStates).some(
      ([key, state]) => state.status === "error" && uploadRetryRef.current.has(key),
    );
  }

  function commitDraftSnapshot(nextDraft: BuilderDraft) {
    latestDraftRef.current = nextDraft;
    setDraft(nextDraft);
  }

  function setTrackedDraft(updater: (current: BuilderDraft) => BuilderDraft) {
    setDraft((current) => {
      const next = updater(current);
      latestDraftRef.current = next;
      return next;
    });
  }

  function updateDraft(patch: DraftPatch) {
    setTrackedDraft((current) => ({
      ...current,
      ...patch,
      createStatus: patch.createStatus,
    }));
  }

  function updateMemory(id: string, patch: Partial<MemoryDraft>) {
    setTrackedDraft((current) => ({
      ...current,
      createStatus: undefined,
      memories: current.memories.map((memory) =>
        memory.id === id ? mergeMemory(memory, patch, objectUrlsRef.current) : memory,
      ),
    }));
  }

  function addMemory() {
    setTrackedDraft((current) => ({
      ...current,
      createStatus: undefined,
      memories: [
        ...current.memories,
        {
          id: createUniqueId(
            "memory",
            current.memories.map((memory) => memory.id),
          ),
          caption: "A tiny perfect moment ✨",
          imageUrl: "/images/placeholders/memory-1.svg",
        },
      ],
    }));
  }

  function removeMemory(id: string) {
    setTrackedDraft((current) => ({
      ...current,
      createStatus: undefined,
      memories:
        current.memories.length > 1
          ? current.memories.filter((memory) => {
              const keep = memory.id !== id;

              if (!keep) {
                revokeObjectUrl(memory.previewUrl, objectUrlsRef.current);
              }

              return keep;
            })
          : current.memories,
    }));
  }

  useEffect(() => {
    const urls = objectUrlsRef.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  useEffect(() => {
    latestDraftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    latestStepRef.current = stepIndex;
  }, [stepIndex]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    setSaveStatus((current) => (current === "saving" ? current : "idle"));
    setSaveMessage("Unsaved changes");

    const timeout = window.setTimeout(() => {
      void saveDraft({ quiet: true });
    }, 1200);

    return () => window.clearTimeout(timeout);
  // The save queue reads the latest draft and step from refs to avoid stale autosaves.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, stepIndex]);

  function updateWish(wishId: string, value: string) {
    setTrackedDraft((current) => ({
      ...current,
      createStatus: undefined,
      wishes: normalizeWishes(current.wishes).map((wish) =>
        wish.id === wishId ? { ...wish, text: value } : wish,
      ),
    }));
  }

  function addWish() {
    setTrackedDraft((current) => ({
      ...current,
      createStatus: undefined,
      wishes: [
        ...normalizeWishes(current.wishes),
        {
          id: createUniqueId(
            "wish",
            normalizeWishes(current.wishes).map((wish) => wish.id),
          ),
          text: "A new little wish",
        },
      ],
    }));
  }

  function removeWish(wishId: string) {
    setTrackedDraft((current) => ({
      ...current,
      createStatus: undefined,
      wishes:
        current.wishes.length > 1
          ? normalizeWishes(current.wishes).filter((wish) => wish.id !== wishId)
          : current.wishes,
    }));
  }

  function moveStep(delta: -1 | 1) {
    setStepIndex((current) => {
      const next = Math.min(Math.max(current + delta, 0), builderSteps.length - 1);
      latestStepRef.current = next;
      return next;
    });
  }

  function goToNextStep() {
    moveStep(1);
  }

  function goToPreviousStep() {
    moveStep(-1);
  }

  function applySavedDraftState(
    saveResult: Extract<SaveDraftActionResult, { ok: true }>,
    savedSnapshot: BuilderDraft,
    options?: SaveDraftOptions,
  ) {
    giftIdRef.current = saveResult.giftId;
    setLastSavedAt(saveResult.savedAt);

    if (
      savedSnapshot.pin.length === 4 &&
      latestDraftRef.current.pin === savedSnapshot.pin
    ) {
      setTrackedDraft((current) => ({
        ...current,
        pin: "",
        pinConfigured: current.pinEnabled,
      }));
    }

    setSaveStatus("saved");
    setSaveMessage(
      options?.successMessage ??
        (options?.finalStep
          ? "Draft saved. Publishing and public links arrive in Milestone 4.6."
          : "Saved"),
    );

    if (!routeReplacedRef.current) {
      routeReplacedRef.current = true;
      window.history.replaceState(
        window.history.state,
        "",
        `/admin/gifts/${saveResult.giftId}/edit`,
      );
    }
  }

  async function performDraftSave(
    snapshot: BuilderDraft,
    options?: SaveDraftOptions,
  ): Promise<SaveDraftActionResult> {
    if (!options?.quiet) {
      setSaveStatus("saving");
      setSaveMessage("Saving draft...");
    }

    try {
      const currentGiftId = giftIdRef.current;
      const saveResult = await saveGiftDraftAction({
        giftId: currentGiftId,
        draftStep: latestStepRef.current,
        draft: draftForSave(snapshot),
      });

      if (saveResult.ok) {
        const storedGiftId = giftIdRef.current;
        if (
          !storedGiftId ||
          storedGiftId === currentGiftId ||
          storedGiftId === saveResult.giftId
        ) {
          applySavedDraftState(saveResult, snapshot, options);
        }
      } else {
        if (
          saveResult.recoverableGiftId &&
          (!giftIdRef.current || giftIdRef.current === currentGiftId)
        ) {
          giftIdRef.current = saveResult.recoverableGiftId;
        }
        setSaveStatus("failed");
        setSaveMessage(saveResult.message);
      }

      return saveResult;
    } catch {
      const failedResult = {
        ok: false as const,
        message: "We could not save this draft. Please try again.",
      };
      setSaveStatus("failed");
      setSaveMessage(failedResult.message);
      return failedResult;
    }
  }

  async function drainSaveQueue() {
    while (pendingSaveRef.current) {
      const batch = pendingSaveRef.current;
      pendingSaveRef.current = null;
      const result = await performDraftSave(batch.snapshot, batch.options);
      batch.waiters.forEach((resolve) => resolve(result));

      if (pendingSaveRef.current) {
        setSaveStatus("saving");
        setSaveMessage("Saving latest changes...");
      }
    }
  }

  function ensureSaveWorker() {
    if (saveWorkerRef.current) {
      return;
    }

    const worker = drainSaveQueue();
    saveWorkerRef.current = worker;
    void worker.finally(() => {
      if (saveWorkerRef.current === worker) {
        saveWorkerRef.current = null;
      }

      if (pendingSaveRef.current) {
        ensureSaveWorker();
      }
    });
  }

  function saveDraftSnapshot(
    snapshot: BuilderDraft,
    options?: SaveDraftOptions,
  ): Promise<SaveDraftActionResult> {
    return new Promise((resolve) => {
      if (pendingSaveRef.current) {
        pendingSaveRef.current.snapshot = snapshot;
        pendingSaveRef.current.options = mergeSaveOptions(
          pendingSaveRef.current.options,
          options,
        );
        pendingSaveRef.current.waiters.push(resolve);
      } else {
        pendingSaveRef.current = {
          snapshot,
          options,
          waiters: [resolve],
        };
      }

      ensureSaveWorker();
    });
  }

  function saveDraft(options?: SaveDraftOptions) {
    return saveDraftSnapshot(latestDraftRef.current, options);
  }

  async function previewFullJourney() {
    if (isOpeningPreview) {
      return;
    }

    if (hasBusyUpload()) {
      setSaveStatus("failed");
      setSaveMessage("Wait for the active upload to finish before previewing.");
      return;
    }

    if (hasFailedUpload()) {
      setSaveStatus("failed");
      setSaveMessage("Resolve the failed upload before opening the full preview.");
      return;
    }

    setIsOpeningPreview(true);
    setSaveStatus("saving");
    setSaveMessage("Saving before preview...");

    const result = await saveDraft();

    if (result.ok) {
      router.push(`/admin/gifts/${result.giftId}/preview`);
      return;
    }

    setIsOpeningPreview(false);
  }

  async function publishJourney() {
    if (isPublishing) {
      return;
    }

    if (hasBusyUpload()) {
      setSaveStatus("failed");
      setSaveMessage("Wait for the active upload to finish before creating the link.");
      return;
    }

    if (hasFailedUpload()) {
      setSaveStatus("failed");
      setSaveMessage("Resolve the failed upload before creating the link.");
      return;
    }

    setIsPublishing(true);
    setSaveStatus("saving");
    setSaveMessage("Saving before creating your link...");

    const saveResult = await saveDraft();

    if (!saveResult.ok) {
      setIsPublishing(false);
      setSaveStatus("failed");
      setSaveMessage(saveResult.message);
      return;
    }

    setSaveMessage("Creating your shareable link...");

    const publishResult = await publishGiftAction(saveResult.giftId);

    setIsPublishing(false);

    if (!publishResult.ok) {
      setSaveStatus("failed");
      setSaveMessage(publishResult.message);
      return;
    }

    setSaveStatus("saved");
    setSaveMessage(`Live at ${publishResult.url}`);
    setPublishedLink({ url: publishResult.url, slug: publishResult.slug });
  }

  async function attachFinalizedMedia(
    uploadKey: string,
    target: MediaTarget,
    media: DraftMediaReference,
  ) {
    const startedTracking = !activeUploadKeysRef.current.has(uploadKey);

    if (startedTracking) {
      activeUploadKeysRef.current.add(uploadKey);
    }

    try {
      setUploadState(uploadKey, { status: "saving", error: null });
      setSaveStatus("saving");
      setSaveMessage("Saving uploaded media to draft...");

      const nextDraft = draftWithMedia(latestDraftRef.current, target, media);
      commitDraftSnapshot(nextDraft);
      target.applyPreview?.(undefined);

      const saved = await saveDraftSnapshot(nextDraft, {
        quiet: true,
        successMessage: "Uploaded and saved",
      });

      if (!saved.ok) {
        uploadRetryRef.current.set(uploadKey, () => {
          void attachFinalizedMedia(uploadKey, target, media);
        });
        throw new UploadFlowError(
          saved.message,
          "draft-attachment",
        );
      }

      if (target.oldMedia && target.oldMedia.id !== media.id && giftIdRef.current) {
        await removeGiftMediaAction({
          giftId: giftIdRef.current,
          mediaId: target.oldMedia.id,
        });
      }

      uploadRetryRef.current.delete(uploadKey);
      setUploadState(uploadKey, { status: "success", error: null });
      setSaveStatus("saved");
      setSaveMessage("Uploaded and saved");
    } finally {
      if (startedTracking) {
        activeUploadKeysRef.current.delete(uploadKey);
      }
    }
  }

  async function uploadMedia(file: File, target: MediaTarget) {
    const uploadKey = uploadKeyFor(target);
    let objectUrl: string | undefined;
    let finalizedMedia: DraftMediaReference | undefined;

    uploadRetryRef.current.set(uploadKey, () => {
      void uploadMedia(file, target);
    });

    setUploadState(uploadKey, { status: "validating", error: null });
    setSaveStatus("saving");
    setSaveMessage("Preparing upload...");
    activeUploadKeysRef.current.add(uploadKey);

    try {
      const validationError = validateClientUpload(file, target.kind);

      if (validationError) {
        throw new Error(validationError);
      }

      objectUrl = URL.createObjectURL(file);
      objectUrlsRef.current.add(objectUrl);
      target.applyPreview?.(objectUrl);

      setUploadState(uploadKey, { status: "saving", error: null });
      setSaveMessage("Saving draft before upload...");
      const persisted = await saveDraft({
        quiet: true,
        successMessage: "Draft ready for upload",
      });

      if (!persisted.ok) {
        throw new UploadFlowError(persisted.message, "prepare");
      }

      const requested = await requestMediaUploadAction({
        giftId: persisted.giftId,
        media: {
          kind: target.kind,
          clientKey: target.clientKey,
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          oldMediaId: target.oldMedia?.id,
        },
      });

      if (!requested.ok) {
        throw new UploadFlowError(requested.message, "prepare");
      }

      setUploadState(uploadKey, { status: "uploading", error: null });
      setSaveMessage("Uploading media...");
      const supabase = createBrowserSupabaseClient();
      const { error: uploadError } = await supabase.storage
        .from("gift-media")
        .upload(requested.media.storagePath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        throw new UploadFlowError("The upload failed. Please try again.", "storage");
      }

      setUploadState(uploadKey, { status: "finalizing", error: null });
      setSaveMessage("Finalizing upload...");
      const finalized = await finalizeMediaUploadAction({
        giftId: requested.giftId,
        media: {
          id: requested.media.id,
          kind: target.kind,
          clientKey: target.clientKey,
          storagePath: requested.media.storagePath,
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          oldMediaId: target.oldMedia?.id,
        },
      });

      if (!finalized.ok) {
        throw new UploadFlowError(finalized.message, "metadata");
      }

      finalizedMedia = finalized.media;
      await attachFinalizedMedia(uploadKey, target, finalized.media);
      target.applyMedia(finalized.media);
      target.applyPreview?.(undefined);
      revokeObjectUrl(objectUrl, objectUrlsRef.current);
      objectUrl = undefined;
    } catch (error) {
      target.applyPreview?.(undefined);
      revokeObjectUrl(objectUrl, objectUrlsRef.current);
      objectUrl = undefined;
      if (
        finalizedMedia &&
        error instanceof UploadFlowError &&
        error.stage === "draft-attachment"
      ) {
        const retryMedia = finalizedMedia;
        uploadRetryRef.current.set(uploadKey, () => {
          void attachFinalizedMedia(uploadKey, target, retryMedia);
        });
      }
      const message = toSafeUploadMessage(error);
      setUploadState(uploadKey, { status: "error", error: message });
      setSaveStatus("failed");
      setSaveMessage(message);
    } finally {
      activeUploadKeysRef.current.delete(uploadKey);
      target.applyPreview?.(undefined);
      revokeObjectUrl(objectUrl, objectUrlsRef.current);
    }
  }

  async function removeMedia(
    media: DraftMediaReference | undefined,
    apply: () => void,
    uploadKey?: string,
  ) {
    clearUploadIssue(uploadKey ?? uploadKeyForMedia(media));

    if (!giftIdRef.current || !media) {
      apply();
      return;
    }

    setSaveStatus("saving");
    setSaveMessage("Removing media...");
    const result = await removeGiftMediaAction({
      giftId: giftIdRef.current,
      mediaId: media.id,
    });

    if (!result.ok) {
      setSaveStatus("failed");
      setSaveMessage(result.message);
      return;
    }

    apply();
    setSaveStatus("saved");
    setSaveMessage("Media removed");
  }

  const stepContent = (() => {
    switch (step.id) {
      case "recipient":
        return <RecipientStep draft={draft} updateDraft={updateDraft} />;
      case "theme":
        return <ThemeStep draft={draft} updateDraft={updateDraft} />;
      case "wrap":
        return <WrapStep draft={draft} updateDraft={updateDraft} />;
      case "cake":
        return <CakeStep draft={draft} updateDraft={updateDraft} />;
      case "welcome":
        return <WelcomeStep draft={draft} updateDraft={updateDraft} />;
      case "mood":
        return (
          <MoodStep
            draft={draft}
            updateDraft={updateDraft}
            uploadMedia={uploadMedia}
            removeMedia={removeMedia}
            uploadStates={uploadStates}
            retryUpload={retryUpload}
            clearUploadIssue={clearUploadIssue}
          />
        );
      case "memories":
        return (
          <MemoriesStep
            draft={draft}
            updateDraft={updateDraft}
            updateMemory={updateMemory}
            addMemory={addMemory}
            removeMemory={removeMemory}
            uploadMedia={uploadMedia}
            removeMedia={removeMedia}
            uploadStates={uploadStates}
            retryUpload={retryUpload}
            clearUploadIssue={clearUploadIssue}
          />
        );
      case "game":
        return (
          <GameStep
            draft={draft}
            updateDraft={updateDraft}
            uploadMedia={uploadMedia}
            removeMedia={removeMedia}
            uploadStates={uploadStates}
            retryUpload={retryUpload}
            clearUploadIssue={clearUploadIssue}
          />
        );
      case "wishes":
        return (
          <WishesStep
            draft={draft}
            addWish={addWish}
            removeWish={removeWish}
            updateWish={updateWish}
          />
        );
      case "surprise":
        return (
          <SurpriseStep
            draft={draft}
            updateDraft={updateDraft}
            uploadMedia={uploadMedia}
            removeMedia={removeMedia}
            uploadStates={uploadStates}
            retryUpload={retryUpload}
            clearUploadIssue={clearUploadIssue}
          />
        );
      case "letter":
        return <LetterStep draft={draft} updateDraft={updateDraft} />;
      default:
        return null;
    }
  })();

  return (
    <main className="min-h-svh overflow-hidden bg-[#050108] text-white lg:grid lg:grid-cols-[minmax(0,60%)_minmax(27rem,40%)]">
      <section className="relative flex min-h-svh flex-col overflow-hidden bg-[radial-gradient(circle_at_0%_0%,rgba(101,20,76,0.38),transparent_34%),linear-gradient(180deg,#130617_0%,#07030b_100%)] px-5 py-7 sm:px-8 lg:px-12 xl:px-[4.5rem]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_55%_48%,rgba(118,34,92,0.12),transparent_42%)]" />

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/12 bg-white/6 px-4 text-sm font-black text-[#d9c9dd] transition hover:border-[#ff6aaa]/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa]"
          >
            <ArrowLeft aria-hidden className="h-4 w-4" />
            Home
          </Link>

          <div className="mt-7 flex items-center gap-4">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#ff65a3] shadow-[0_0_22px_rgba(255,101,163,0.55)] transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="min-w-fit text-xs font-black tracking-[0.08em] text-[#817589]">
              Step {stepNumber} / {builderSteps.length} - {percent}%
            </p>
          </div>
        </div>

        <div className="relative z-10 min-h-0 flex-1 overflow-y-auto pb-8 pt-10 [scrollbar-color:#3f2a45_transparent] lg:pr-7">
          <div className="max-w-[58rem]">
            <StepHeading
              prefix={step.prefix}
              emphasis={step.emphasis}
              suffix={step.suffix}
              description={step.description}
            />
            <div className="mt-9">{stepContent}</div>
          </div>
        </div>

        <div className="relative z-20 flex flex-col gap-4 border-t border-white/8 bg-[#07030b]/70 py-5 backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            {stepIndex === 0 ? (
              <Link
                href="/"
                className="inline-flex h-12 min-w-24 items-center justify-center rounded-full border border-white/12 bg-white/7 px-7 text-sm font-black text-[#bdb1c4] transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa]"
              >
                Home
              </Link>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={goToPreviousStep}
                className="h-12 min-w-24 rounded-full border-white/12 bg-white/7 px-7 text-sm font-black text-[#bdb1c4] hover:bg-white/12 hover:text-white"
              >
                Back
              </Button>
            )}
          </div>

          <div className="text-center">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-[#817589]">
              Step {stepNumber} of {builderSteps.length}
            </p>
            <p
              role="status"
              className={cn(
                "mt-1 text-xs font-bold",
                saveStatus === "failed"
                  ? "text-[#ff8fbd]"
                  : saveStatus === "saved"
                    ? "text-[#ffe680]"
                    : "text-[#bdb1c4]",
              )}
            >
              {saveStatus === "saving" ? "Saving..." : saveMessage}
              {lastSavedAt && saveStatus === "saved"
                ? ` at ${new Date(lastSavedAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}`
                : null}
            </p>
          </div>

          <div className="flex items-center justify-start gap-3 md:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isOpeningPreview}
              onClick={() => void previewFullJourney()}
              className="h-12 rounded-full border-[#b98536]/45 bg-[#1a0d16]/78 px-5 text-sm font-black text-[#ffe680] hover:border-[#ffd85a] hover:bg-[#24101e] hover:text-white disabled:opacity-55"
            >
              {isOpeningPreview ? (
                <Loader2 aria-hidden className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Eye aria-hidden className="mr-2 h-4 w-4" />
              )}
              Preview full journey
            </Button>
            {stepIndex === builderSteps.length - 1 ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void saveDraft()}
                  className="h-12 rounded-full border-white/16 bg-white/7 px-7 text-sm font-black text-white hover:bg-white/12"
                >
                  Save Draft
                </Button>
                <Button
                  type="button"
                  disabled={isPublishing}
                  onClick={() => void publishJourney()}
                  className="h-12 rounded-full bg-[#ec1983] px-9 text-sm font-black text-white shadow-[0_16px_42px_rgba(236,25,131,0.38)] hover:bg-[#f02c91] disabled:opacity-60"
                >
                  {isPublishing ? (
                    <Loader2 aria-hidden className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {isPublishing ? "Creating link..." : "Create"}
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void saveDraft()}
                  className="h-12 rounded-full border-white/12 bg-white/7 px-5 text-sm font-black text-[#d9c9dd] hover:bg-white/10 hover:text-white"
                >
                  {saveStatus === "failed" ? (
                    <RotateCcw aria-hidden className="mr-2 h-4 w-4" />
                  ) : saveStatus === "saving" ? (
                    <Loader2 aria-hidden className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {saveStatus === "failed" ? "Retry" : "Save Draft"}
                </Button>
                {canSkip ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={goToNextStep}
                    className="h-12 rounded-full border-white/12 bg-transparent px-7 text-sm font-black text-[#bdb1c4] hover:bg-white/9 hover:text-white"
                  >
                    Skip
                  </Button>
                ) : null}
                <Button
                  type="button"
                  onClick={goToNextStep}
                  className="h-12 rounded-full bg-white px-9 text-sm font-black text-[#120817] shadow-[0_16px_42px_rgba(255,255,255,0.12)] hover:bg-[#fff4fb]"
                >
                  Next
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <JourneyBuilderPreview
        draft={draft}
        stepIndex={stepIndex}
        onStepDelta={moveStep}
      />

      {publishedLink ? (
        <PublishSuccessDialog
          url={publishedLink.url}
          recipientName={draft.recipientName}
          onClose={() => setPublishedLink(null)}
        />
      ) : null}
    </main>
  );
}

function StepHeading({
  prefix,
  emphasis,
  suffix,
  description,
}: {
  prefix: string;
  emphasis: string;
  suffix: string;
  description: string;
}) {
  return (
    <header>
      <div className="mb-8 h-0.5 w-10 rounded-full bg-[#ff4f91]" />
      <h1 className="text-balance font-serif text-[clamp(3.1rem,5.4vw,5.85rem)] leading-[0.92] tracking-normal text-[#fbf4fb]">
        {prefix}
        <span className="italic underline decoration-[#ff4f91] decoration-wavy decoration-4 underline-offset-[0.18em]">
          {emphasis}
        </span>
        {suffix}
      </h1>
      <p className="mt-7 max-w-2xl text-base font-medium leading-7 text-[#d3c4df]">
        {description}
      </p>
    </header>
  );
}

function RecipientStep({
  draft,
  updateDraft,
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
}) {
  const birthdayInputRef = useRef<HTMLInputElement>(null);

  function openBirthdayPicker() {
    const input = birthdayInputRef.current;

    if (!input) {
      return;
    }

    if (typeof input.showPicker === "function") {
      input.showPicker();
      return;
    }

    input.focus();
    input.click();
  }

  return (
    <div className="max-w-[48rem] space-y-6">
      <FieldShell
        id="recipient-name"
        label="Birthday person's name *"
        count={`${draft.recipientName.length} / 150`}
      >
        <Input
          id="recipient-name"
          value={draft.recipientName}
          maxLength={150}
          onChange={(event) =>
            updateDraft({ recipientName: event.target.value })
          }
          className={inputClassName}
        />
      </FieldShell>

      <div className="grid gap-5 md:grid-cols-2">
        <FieldShell id="birthday-date" label="Date of birthday">
          <div className="relative">
            <Input
              ref={birthdayInputRef}
              id="birthday-date"
              type="date"
              value={draft.birthday}
              onChange={(event) => updateDraft({ birthday: event.target.value })}
              className={cn(inputClassName, "pr-14")}
            />
            <button
              type="button"
              aria-label="Open birthday date picker"
              onClick={openBirthdayPicker}
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#afa1b9] transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa]"
            >
              <Calendar aria-hidden className="h-4 w-4" />
            </button>
          </div>
        </FieldShell>
        <FieldShell id="pin" label="Secret PIN (4 digits)">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <div>
              <p className="text-sm font-black text-white">Require a PIN</p>
              <p className="text-xs font-semibold text-[#8f8299]">
                {draft.pinConfigured && draft.pinEnabled
                  ? "A saved PIN is active. Enter a new one to change it."
                  : "Turn this on to lock the recipient journey."}
              </p>
            </div>
            <button
              type="button"
              aria-pressed={draft.pinEnabled}
              onClick={() =>
                updateDraft({
                  pinEnabled: !draft.pinEnabled,
                  pin: "",
                  pinConfigured: draft.pinEnabled ? false : draft.pinConfigured,
                })
              }
              className={cn(
                "inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-black transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa]",
                draft.pinEnabled
                  ? "border-[#ff6aaa]/60 bg-[#ec1983]/25 text-[#ffd7eb]"
                  : "border-white/14 bg-white/7 text-[#bdb1c4]",
              )}
            >
              {draft.pinEnabled ? "Enabled" : "Disabled"}
            </button>
          </div>
          <Input
            id="pin"
            inputMode="numeric"
            disabled={!draft.pinEnabled}
            value={draft.pin}
            maxLength={4}
            placeholder={
              draft.pinConfigured && draft.pinEnabled ? "PIN already set" : "1901"
            }
            onChange={(event) =>
              updateDraft({
                pin: event.target.value.replace(/\D/g, "").slice(0, 4),
                pinConfigured: false,
              })
            }
            className={inputClassName}
          />
        </FieldShell>
      </div>

      <FieldShell
        id="pin-hint"
        label="PIN hint (optional)"
        count={`${draft.pinHint.length} / 120`}
        hint="Shown on the lock screen so the recipient knows what to enter. Leave it blank to show no hint."
      >
        <Input
          id="pin-hint"
          value={draft.pinHint}
          maxLength={120}
          placeholder="e.g. Our anniversary (DDMM) 💕"
          onChange={(event) => updateDraft({ pinHint: event.target.value })}
          className={inputClassName}
        />
      </FieldShell>
    </div>
  );
}

function ThemeStep({
  draft,
  updateDraft,
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
}) {
  return (
    <OptionGrid>
      {themeOptions.map((theme) => (
        <OptionCard
          key={theme.id}
          selected={draft.themeId === theme.id}
          onClick={() => updateDraft({ themeId: theme.id })}
          title={theme.title}
          description={theme.description}
          icon={theme.icon}
          visual={<ThemePreview themeId={theme.id} />}
        />
      ))}
    </OptionGrid>
  );
}

function WrapStep({
  draft,
  updateDraft,
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
}) {
  return (
    <div className="space-y-6">
      <SegmentedControl
        label="Gift type"
        value={draft.giftType}
        options={[
          { id: "box", label: "🎁 3D Gift Box" },
          { id: "envelope", label: "💌 Envelope" },
        ]}
        onChange={(giftType) => updateDraft({ giftType })}
      />
      <OptionGrid>
        {wrapOptions.map((wrap) => (
          <OptionCard
            key={wrap.id}
            selected={draft.wrapId === wrap.id}
            onClick={() => updateDraft({ wrapId: wrap.id })}
            title={wrap.title}
            description={wrap.description}
            icon={wrap.icon}
            visual={
              <GiftObject
                giftType={draft.giftType}
                wrapId={wrap.id}
                compact
                className="h-24 w-36"
              />
            }
          />
        ))}
      </OptionGrid>
      <p className="max-w-3xl text-sm font-medium leading-6 text-[#8f8299]">
        This changes the gift object colors only, the shape and opening
        animation stay the same.
      </p>
    </div>
  );
}

function CakeStep({
  draft,
  updateDraft,
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
}) {
  return (
    <div className="space-y-6">
      <OptionGrid>
        {cakeOptions.map((cake) => (
          <OptionCard
            key={cake.id}
            selected={draft.cakeId === cake.id}
            onClick={() => updateDraft({ cakeId: cake.id })}
            title={cake.title}
            description={cake.description}
            icon={cake.icon}
            visual={<CakeObject cakeId={cake.id} compact className="h-24 w-36" />}
          />
        ))}
      </OptionGrid>
      <p className="max-w-3xl text-sm font-medium leading-6 text-[#8f8299]">
        This changes the cake frosting colors only, the shape, candles and
        blow-out interaction stay the same.
      </p>
    </div>
  );
}

function WelcomeStep({
  draft,
  updateDraft,
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
}) {
  return (
    <div className="max-w-[48rem] space-y-6">
      <FieldShell id="intro-title" label="Intro title">
        <Input
          id="intro-title"
          value={draft.introTitle}
          onChange={(event) => updateDraft({ introTitle: event.target.value })}
          className={inputClassName}
        />
      </FieldShell>
      <FieldShell id="intro-subtitle" label="Intro subtitle">
        <Input
          id="intro-subtitle"
          value={draft.introSubtitle}
          onChange={(event) => updateDraft({ introSubtitle: event.target.value })}
          className={inputClassName}
        />
      </FieldShell>
    </div>
  );
}

function MoodStep({
  draft,
  updateDraft,
  uploadMedia,
  removeMedia,
  uploadStates,
  retryUpload,
  clearUploadIssue,
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
  uploadMedia: (file: File, target: MediaTarget) => Promise<void>;
  removeMedia: (
    media: DraftMediaReference | undefined,
    apply: () => void,
    uploadKey?: string,
  ) => Promise<void>;
  uploadStates: Record<string, UploadState>;
  retryUpload: (key: string) => void;
  clearUploadIssue: (key: string | undefined) => void;
}) {
  const customAudioUploadKey = "custom-audio:custom-audio";

  return (
    <div className="space-y-6">
      <OptionGrid>
        {audioOptions.map((audio) => (
          <OptionCard
            key={audio.id}
            selected={draft.audioId === audio.id}
            onClick={() => updateDraft({ audioId: audio.id })}
            title={audio.title}
            description={audio.description}
            icon={audio.icon}
            visual={
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#35172b] text-3xl">
                {audio.icon}
              </div>
            }
          />
        ))}
      </OptionGrid>

      {draft.audioId === "custom" ? (
        <div className="max-w-[48rem] space-y-5">
          <FieldShell id="custom-song-url" label="Custom song URL">
            <Input
              id="custom-song-url"
              value={draft.customAudioUrl}
              placeholder="/audio/your-song.mp3"
              onChange={(event) => {
                clearUploadIssue(customAudioUploadKey);
                updateDraft({
                  customAudioUrl: event.target.value,
                  customAudioMedia: undefined,
                });
              }}
              className={inputClassName}
            />
          </FieldShell>
          <UploadControl
            id="custom-song-upload"
            label="Upload custom song"
            accept="audio/*"
            state={uploadStates[customAudioUploadKey]}
            onRetry={() => retryUpload(customAudioUploadKey)}
            onChange={(file) =>
              uploadMedia(file, {
                kind: "custom-audio",
                clientKey: "custom-audio",
                oldMedia: draft.customAudioMedia,
                applyMedia: (customAudioMedia) =>
                  updateDraft({
                    customAudioMedia,
                    customAudioUrl: "",
                  }),
              })
            }
          />
          {draft.customAudioMedia ? (
            <UploadedMediaNote
              label={draft.customAudioMedia.originalFilename ?? "Custom audio saved"}
              onRemove={() =>
                void removeMedia(draft.customAudioMedia, () =>
                  updateDraft({ customAudioMedia: undefined }),
                  customAudioUploadKey,
                )
              }
            />
          ) : null}
        </div>
      ) : null}

      <p className="max-w-4xl text-sm font-medium leading-6 text-[#8f8299]">
        Tap a card to preview it, tap again to stop. Pick one of the built-in
        tracks, or choose Custom to use a direct audio file link or upload your
        own.
      </p>
    </div>
  );
}

function MemoriesStep({
  draft,
  updateDraft,
  updateMemory,
  addMemory,
  removeMemory,
  uploadMedia,
  removeMedia,
  uploadStates,
  retryUpload,
  clearUploadIssue,
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
  updateMemory: (id: string, patch: Partial<MemoryDraft>) => void;
  addMemory: () => void;
  removeMemory: (id: string) => void;
  uploadMedia: (file: File, target: MediaTarget) => Promise<void>;
  removeMedia: (
    media: DraftMediaReference | undefined,
    apply: () => void,
    uploadKey?: string,
  ) => Promise<void>;
  uploadStates: Record<string, UploadState>;
  retryUpload: (key: string) => void;
  clearUploadIssue: (key: string | undefined) => void;
}) {
  return (
    <div className="max-w-[48rem] space-y-6">
      <SegmentedControl
        label="Memories layout"
        value={draft.memoryLayoutId}
        options={memoryLayoutOptions.map((layout) => ({
          id: layout.id,
          label: `${layout.icon} ${layout.label}`,
        }))}
        onChange={(memoryLayoutId) => updateDraft({ memoryLayoutId })}
      />
      <p className="max-w-3xl text-sm font-medium leading-6 text-[#8f8299]">
        Polaroid, Cinema and Scrapbook all use the same memories below.
      </p>

      <div className="space-y-4">
        {draft.memories.map((memory, index) => (
          <div
            key={memory.id}
            className="rounded-lg border border-white/10 bg-white/[0.035] p-5 shadow-[0_18px_48px_rgba(0,0,0,0.14)]"
          >
            <div className="flex items-start justify-between gap-4">
              <Label
                htmlFor={`memory-caption-${memory.id}`}
                className={labelClassName}
              >
                Caption {index + 1}
              </Label>
              <IconButton
                label={`Remove memory ${index + 1}`}
                disabled={draft.memories.length === 1}
                onClick={() => {
                  if (memory.media) {
                    void removeMedia(
                      memory.media,
                      () => removeMemory(memory.id),
                      `memory-image:${memory.id}`,
                    );
                  } else {
                    removeMemory(memory.id);
                  }
                }}
              >
                <X aria-hidden className="h-4 w-4" />
              </IconButton>
            </div>
            <Input
              id={`memory-caption-${memory.id}`}
              value={memory.caption}
              onChange={(event) =>
                updateMemory(memory.id, { caption: event.target.value })
              }
              className={cn(inputClassName, "mt-3")}
            />

            <FieldShell
              id={`memory-image-${memory.id}`}
              label="Image URL or upload"
              className="mt-5"
            >
              <Input
                id={`memory-image-${memory.id}`}
                value={memory.imageUrl}
                onChange={(event) => {
                  clearUploadIssue(`memory-image:${memory.id}`);
                  updateMemory(memory.id, {
                    imageUrl: event.target.value,
                    media: undefined,
                  });
                }}
                className={inputClassName}
              />
            </FieldShell>

            <div className="mt-5 flex items-center gap-4">
              <div
                aria-hidden
                className="h-18 w-18 shrink-0 rounded-lg border border-white/12 bg-[#160914] bg-cover bg-center"
                style={{
                  backgroundImage: getPreviewImage(
                    getMemoryPreviewSource(memory),
                    memory.imageUrl,
                  ),
                }}
              />
              <UploadControl
                id={`memory-upload-${memory.id}`}
                label="Upload image"
                accept="image/*"
                state={uploadStates[`memory-image:${memory.id}`]}
                onRetry={() => retryUpload(`memory-image:${memory.id}`)}
                onChange={(file) =>
                  uploadMedia(file, {
                    kind: "memory-image",
                    clientKey: memory.id,
                    oldMedia: memory.media,
                    applyPreview: (previewUrl) =>
                      updateMemory(memory.id, { previewUrl }),
                    applyMedia: (media) =>
                      updateMemory(memory.id, {
                        media,
                        previewUrl: undefined,
                      }),
                  })
                }
              />
              {memory.media ? (
                <UploadedMediaNote
                  label={memory.media.originalFilename ?? "Image saved"}
                  onRemove={() =>
                    void removeMedia(
                      memory.media,
                      () =>
                        updateMemory(memory.id, {
                          media: undefined,
                          previewUrl: undefined,
                        }),
                      `memory-image:${memory.id}`,
                    )
                  }
                />
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={addMemory}
        className="h-11 rounded-full border-dashed border-white/18 bg-white/5 px-5 text-sm font-black text-[#d9c9dd] hover:bg-white/10 hover:text-white"
      >
        <Plus aria-hidden className="mr-2 h-4 w-4" />
        Add memory
      </Button>
    </div>
  );
}

function GameStep({
  draft,
  updateDraft,
  uploadMedia,
  removeMedia,
  uploadStates,
  retryUpload,
  clearUploadIssue,
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
  uploadMedia: (file: File, target: MediaTarget) => Promise<void>;
  removeMedia: (
    media: DraftMediaReference | undefined,
    apply: () => void,
    uploadKey?: string,
  ) => Promise<void>;
  uploadStates: Record<string, UploadState>;
  retryUpload: (key: string) => void;
  clearUploadIssue: (key: string | undefined) => void;
}) {
  const puzzleUploadKey = "puzzle-image:puzzle";

  return (
    <div className="max-w-[48rem] space-y-6">
      <SegmentedControl
        label="Game"
        value={draft.gameId}
        options={gameOptions.map((game) => ({
          id: game.id,
          label: `${game.icon} ${game.label}`,
        }))}
        onChange={(gameId) => updateDraft({ gameId })}
      />

      {draft.gameId === "sliding-puzzle" ? (
        <>
          <p className="max-w-3xl text-sm font-medium leading-6 text-[#8f8299]">
            A classic image puzzle using your selected picture. Shuffle, slide
            tiles and solve to unlock the next stage.
          </p>

          <FieldShell id="puzzle-image" label="Puzzle image URL">
            <Input
              id="puzzle-image"
              value={draft.puzzleImageUrl}
              onChange={(event) => {
                clearUploadIssue(puzzleUploadKey);
                updateDraft({
                  puzzleImageUrl: event.target.value,
                  puzzleMedia: undefined,
                });
              }}
              className={inputClassName}
            />
          </FieldShell>

          <div className="flex items-center gap-4">
            <div
              aria-hidden
              className="h-18 w-18 shrink-0 rounded-lg border border-white/12 bg-[#160914] bg-cover bg-center"
              style={{
                backgroundImage: getPreviewImage(
                  draft.puzzlePreviewUrl,
                  mediaPreview(draft.puzzleMedia) || draft.puzzleImageUrl,
                ),
              }}
            />
            <UploadControl
              id="puzzle-upload"
              label="Upload puzzle image"
              accept="image/*"
              state={uploadStates[puzzleUploadKey]}
              onRetry={() => retryUpload(puzzleUploadKey)}
              onChange={(file) =>
                uploadMedia(file, {
                  kind: "puzzle-image",
                  clientKey: "puzzle",
                  oldMedia: draft.puzzleMedia,
                  applyPreview: (puzzlePreviewUrl) =>
                    updateDraft({ puzzlePreviewUrl }),
                  applyMedia: (puzzleMedia) =>
                    updateDraft({
                      puzzleMedia,
                      puzzlePreviewUrl: undefined,
                    }),
                })
              }
            />
            {draft.puzzleMedia ? (
              <UploadedMediaNote
                label={draft.puzzleMedia.originalFilename ?? "Puzzle image saved"}
                onRemove={() =>
                  void removeMedia(draft.puzzleMedia, () =>
                    updateDraft({
                      puzzleMedia: undefined,
                      puzzlePreviewUrl: undefined,
                    }),
                    puzzleUploadKey,
                  )
                }
              />
            ) : null}
          </div>
        </>
      ) : (
        <p className="max-w-3xl text-sm font-medium leading-6 text-[#8f8299]">
          A quick flip-and-match game with 3 pairs of playful symbols, 6 cards
          total and no photos needed.
        </p>
      )}
    </div>
  );
}

function WishesStep({
  draft,
  updateWish,
  addWish,
  removeWish,
}: {
  draft: BuilderDraft;
  updateWish: (wishId: string, value: string) => void;
  addWish: () => void;
  removeWish: (wishId: string) => void;
}) {
  const wishes = normalizeWishes(draft.wishes);

  return (
    <div className="max-w-[48rem] space-y-5">
      {wishes.map((wish, index) => (
        <div key={wish.id} className="flex items-end gap-4">
          <FieldShell
            id={`wish-${wish.id}`}
            label={`Wish ${index + 1}`}
            className="flex-1"
          >
            <Input
              id={`wish-${wish.id}`}
              value={wish.text}
              onChange={(event) => updateWish(wish.id, event.target.value)}
              className={inputClassName}
            />
          </FieldShell>
          <IconButton
            label={`Remove wish ${index + 1}`}
            disabled={wishes.length === 1}
            onClick={() => removeWish(wish.id)}
            className="mb-0.5"
          >
            <X aria-hidden className="h-5 w-5" />
          </IconButton>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={addWish}
        className="h-11 rounded-full border-dashed border-white/18 bg-white/5 px-5 text-sm font-black text-[#d9c9dd] hover:bg-white/10 hover:text-white"
      >
        <Plus aria-hidden className="mr-2 h-4 w-4" />
        Add wish
      </Button>
    </div>
  );
}

function SurpriseStep({
  draft,
  updateDraft,
  uploadMedia,
  removeMedia,
  uploadStates,
  retryUpload,
  clearUploadIssue,
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
  uploadMedia: (file: File, target: MediaTarget) => Promise<void>;
  removeMedia: (
    media: DraftMediaReference | undefined,
    apply: () => void,
    uploadKey?: string,
  ) => Promise<void>;
  uploadStates: Record<string, UploadState>;
  retryUpload: (key: string) => void;
  clearUploadIssue: (key: string | undefined) => void;
}) {
  const surpriseUploadKey = "surprise-image:surprise";

  return (
    <div className="max-w-[48rem] space-y-6">
      <FieldShell id="surprise-title" label="Title">
        <Input
          id="surprise-title"
          value={draft.surpriseTitle}
          onChange={(event) => updateDraft({ surpriseTitle: event.target.value })}
          className={inputClassName}
        />
      </FieldShell>
      <FieldShell id="surprise-message" label="Message">
        <Input
          id="surprise-message"
          value={draft.surpriseMessage}
          onChange={(event) => updateDraft({ surpriseMessage: event.target.value })}
          className={inputClassName}
        />
      </FieldShell>
      <FieldShell id="surprise-image" label="Image URL">
        <Input
          id="surprise-image"
          value={draft.surpriseImageUrl}
          onChange={(event) => {
            clearUploadIssue(surpriseUploadKey);
            updateDraft({
              surpriseImageUrl: event.target.value,
              surpriseMedia: undefined,
            });
          }}
          className={inputClassName}
        />
      </FieldShell>

      <div className="flex items-center gap-4">
        <div
          aria-hidden
          className="h-18 w-18 shrink-0 rounded-lg border border-white/12 bg-[#160914] bg-cover bg-center"
          style={{
            backgroundImage: getPreviewImage(
              draft.surprisePreviewUrl,
              mediaPreview(draft.surpriseMedia) || draft.surpriseImageUrl,
            ),
          }}
        />
        <UploadControl
          id="surprise-upload"
          label="Upload reveal image"
          accept="image/*"
          state={uploadStates[surpriseUploadKey]}
          onRetry={() => retryUpload(surpriseUploadKey)}
          onChange={(file) =>
            uploadMedia(file, {
              kind: "surprise-image",
              clientKey: "surprise",
              oldMedia: draft.surpriseMedia,
              applyPreview: (surprisePreviewUrl) =>
                updateDraft({ surprisePreviewUrl }),
              applyMedia: (surpriseMedia) =>
                updateDraft({
                  surpriseMedia,
                  surprisePreviewUrl: undefined,
                }),
            })
          }
        />
        {draft.surpriseMedia ? (
          <UploadedMediaNote
            label={draft.surpriseMedia.originalFilename ?? "Reveal image saved"}
            onRemove={() =>
              void removeMedia(
                draft.surpriseMedia,
                () =>
                  updateDraft({
                    surpriseMedia: undefined,
                    surprisePreviewUrl: undefined,
                  }),
                surpriseUploadKey,
              )
            }
          />
        ) : null}
      </div>
    </div>
  );
}

function LetterStep({
  draft,
  updateDraft,
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
}) {
  return (
    <div className="max-w-[48rem] space-y-6">
      <FieldShell id="letter-greeting" label="Greeting">
        <Input
          id="letter-greeting"
          value={draft.letterGreeting}
          onChange={(event) => updateDraft({ letterGreeting: event.target.value })}
          className={inputClassName}
        />
      </FieldShell>
      <FieldShell id="letter-body" label="Body (one paragraph per line)">
        <textarea
          id="letter-body"
          value={draft.letterBody}
          onChange={(event) => updateDraft({ letterBody: event.target.value })}
          className={cn(inputClassName, "min-h-48 resize-y py-4 leading-7")}
        />
      </FieldShell>
      <FieldShell id="letter-signoff" label="Sign-off">
        <Input
          id="letter-signoff"
          value={draft.letterSignOff}
          onChange={(event) => updateDraft({ letterSignOff: event.target.value })}
          className={inputClassName}
        />
      </FieldShell>

      {draft.createStatus ? (
        <div
          role="status"
          className="rounded-lg border border-[#ff65a3]/35 bg-[#ec1983]/12 px-4 py-3 text-sm font-bold text-[#ffd1e6]"
        >
          {draft.createStatus}
        </div>
      ) : null}
    </div>
  );
}

function ThemePreview({ themeId }: { themeId: ThemeId }) {
  const theme = getThemeOption(themeId);

  return (
    <div
      aria-hidden
      className="relative h-20 overflow-hidden rounded-lg border border-white/10 bg-[#09050d]"
      style={{ background: theme.fallbackGradient }}
    >
      <img
        src={theme.assets.thumbnail}
        alt=""
        draggable={false}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: theme.background.previewPosition }}
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
      <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.02),rgba(0,0,0,0.28))]" />
      <span
        className="absolute left-3 top-3 rounded-full border border-white/18 bg-black/42 px-2 py-1 text-[0.62rem] font-black uppercase tracking-[0.16em] text-white shadow-[0_0_22px_rgba(0,0,0,0.3)]"
        style={{ color: theme.palette.text }}
      >
        {theme.icon}
      </span>
    </div>
  );
}

function FieldShell({
  id,
  label,
  children,
  count,
  hint,
  className,
}: {
  id: string;
  label: string;
  children: ReactNode;
  count?: string;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <Label htmlFor={id} className={labelClassName}>
          {label}
        </Label>
        {count ? (
          <span className="text-xs font-black text-[#ff4f91]">{count}</span>
        ) : null}
      </div>
      {children}
      {hint ? (
        <p className="mt-4 text-sm font-medium leading-6 text-[#8f8299]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function OptionGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid max-w-[50rem] grid-cols-2 gap-4 md:grid-cols-4">
      {children}
    </div>
  );
}

function OptionCard({
  selected,
  onClick,
  title,
  description,
  icon,
  visual,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  description: string;
  icon: string;
  visual: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "relative flex min-h-[12.6rem] flex-col justify-start rounded-lg border border-white/12 bg-white/[0.035] p-3 text-center transition hover:border-white/24 hover:bg-white/[0.055] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa]",
        selected &&
          "border-[#d8c7dc]/70 bg-white/[0.055] shadow-[0_0_0_1px_rgba(255,255,255,0.18),0_16px_48px_rgba(0,0,0,0.24)]",
      )}
    >
      {selected ? (
        <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#ff65a3] text-white">
          <Check aria-hidden className="h-4 w-4" />
        </span>
      ) : null}
      {visual}
      <span className="mt-3 text-base font-black leading-tight text-white">
        <span className="mr-1">{icon}</span>
        {title}
      </span>
      <span className="mt-2 text-xs font-medium leading-5 text-[#d3c4df]">
        {description}
      </span>
    </button>
  );
}

function SegmentedControl<TValue extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: TValue;
  options: { id: TValue; label: string }[];
  onChange: (value: TValue) => void;
}) {
  return (
    <div className="space-y-3">
      <p className={labelClassName}>{label}</p>
      <div
        className="grid max-w-[48rem] grid-cols-[repeat(var(--segment-count),minmax(0,1fr))] overflow-hidden rounded-lg border border-white/12 bg-white/[0.045] p-1"
        style={{ "--segment-count": options.length } as CSSProperties}
      >
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
            className={cn(
              "min-h-10 rounded-md px-4 text-sm font-black text-[#817589] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa]",
              value === option.id
                ? "bg-[#6b1d43] text-[#ff4f91]"
                : "hover:text-white",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function UploadControl({
  id,
  label,
  accept,
  state,
  onRetry,
  onChange,
}: {
  id: string;
  label: string;
  accept: string;
  state?: UploadState;
  onRetry: () => void;
  onChange: (file: File) => void;
}) {
  const busy = isUploadBusy(state);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    onChange(file);
    event.target.value = "";
  }

  return (
    <div className="space-y-2">
      <input
        id={id}
        type="file"
        accept={accept}
        disabled={busy}
        onChange={handleChange}
        className="sr-only"
      />
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={id}
          aria-disabled={busy}
          className={cn(
            "inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/7 px-5 text-sm font-black text-[#d9c9dd] transition hover:border-white/24 hover:text-white focus-within:outline-none focus-within:ring-2 focus-within:ring-[#ff6aaa]",
            busy && "pointer-events-none opacity-60",
          )}
        >
          {busy ? (
            <Loader2 aria-hidden className="mr-2 h-4 w-4 animate-spin" />
          ) : state?.status === "success" ? (
            <Check aria-hidden className="mr-2 h-4 w-4" />
          ) : (
            <Upload aria-hidden className="mr-2 h-4 w-4" />
          )}
          {uploadLabel(state, label)}
        </label>
        {state?.status === "error" ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-10 items-center justify-center rounded-full border border-white/12 bg-white/6 px-4 text-xs font-black text-[#ffd1e6] transition hover:border-[#ff7bb2]/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa]"
          >
            <RotateCcw aria-hidden className="mr-2 h-3.5 w-3.5" />
            Retry
          </button>
        ) : null}
      </div>
      {state?.status === "error" && state.error ? (
        <p className="max-w-md text-xs font-bold leading-5 text-[#ff9fc8]">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}

function UploadedMediaNote({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-full border border-[#ffe680]/18 bg-[#ffe680]/8 px-3 py-2 text-xs font-bold text-[#ffe680]">
      <Check aria-hidden className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{label}</span>
      <button
        type="button"
        onClick={onRemove}
        className="ml-1 rounded-full p-1 text-[#ffd1e6] outline-none transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-[#ff6aaa]"
        aria-label="Remove uploaded media"
      >
        <X aria-hidden className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function IconButton({
  label,
  children,
  onClick,
  disabled,
  className,
}: {
  label: string;
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ec1983]/22 text-[#ff4f91] transition hover:bg-[#ec1983]/34 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa] disabled:opacity-35",
        className,
      )}
    >
      {children}
    </button>
  );
}

const inputClassName =
  "h-14 rounded-lg border-white/12 bg-white/[0.055] px-5 text-base font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] placeholder:text-[#817589] focus-visible:border-[#ff65a3]/70 focus-visible:ring-[#ff65a3]/22";

const labelClassName =
  "text-xs font-black uppercase tracking-[0.22em] text-[#ff4f91]";

export type {
  AudioId,
  CakeId,
  GameId,
  MemoryLayoutId,
  ThemeId,
  WrapId,
};
