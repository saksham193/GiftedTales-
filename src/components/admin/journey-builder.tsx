"use client";

import Link from "next/link";
import type { CSSProperties, ChangeEvent, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Check,
  Plus,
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
import { cn } from "@/lib/utils";

type DraftPatch = Partial<BuilderDraft>;

function isObjectUrl(value?: string) {
  return Boolean(value?.startsWith("blob:"));
}

function revokeObjectUrl(value: string | undefined, knownUrls: Set<string>) {
  if (value && knownUrls.has(value)) {
    URL.revokeObjectURL(value);
    knownUrls.delete(value);
  }
}

function mergeMemory(
  memory: MemoryDraft,
  patch: Partial<MemoryDraft>,
  knownUrls: Set<string>,
) {
  if (patch.previewUrl && patch.previewUrl !== memory.previewUrl) {
    if (isObjectUrl(patch.previewUrl)) {
      knownUrls.add(patch.previewUrl);
    }

    revokeObjectUrl(memory.previewUrl, knownUrls);
  }

  return { ...memory, ...patch };
}

export function JourneyBuilder() {
  const [draft, setDraft] = useState<BuilderDraft>(initialBuilderDraft);
  const [stepIndex, setStepIndex] = useState(0);
  const objectUrlsRef = useRef(new Set<string>());
  const step = builderSteps[stepIndex];
  const stepNumber = stepIndex + 1;
  const percent = Math.round((stepNumber / builderSteps.length) * 100);
  const canSkip = stepIndex >= 4 && stepIndex < builderSteps.length - 1;

  function updateDraft(patch: DraftPatch) {
    setDraft((current) => ({
      ...current,
      ...patch,
      createStatus: patch.createStatus,
    }));
  }

  function updateMemory(id: string, patch: Partial<MemoryDraft>) {
    setDraft((current) => ({
      ...current,
      createStatus: undefined,
      memories: current.memories.map((memory) =>
        memory.id === id ? mergeMemory(memory, patch, objectUrlsRef.current) : memory,
      ),
    }));
  }

  function addMemory() {
    setDraft((current) => ({
      ...current,
      createStatus: undefined,
      memories: [
        ...current.memories,
        {
          id: `memory-${current.memories.length + 1}-${Date.now()}`,
          caption: "A tiny perfect moment ✨",
          imageUrl: "/images/placeholders/memory-1.svg",
        },
      ],
    }));
  }

  function removeMemory(id: string) {
    setDraft((current) => ({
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

  function updateWish(index: number, value: string) {
    setDraft((current) => ({
      ...current,
      createStatus: undefined,
      wishes: current.wishes.map((wish, wishIndex) =>
        wishIndex === index ? value : wish,
      ),
    }));
  }

  function addWish() {
    setDraft((current) => ({
      ...current,
      createStatus: undefined,
      wishes: [...current.wishes, "A new little wish ✨"],
    }));
  }

  function removeWish(index: number) {
    setDraft((current) => ({
      ...current,
      createStatus: undefined,
      wishes:
        current.wishes.length > 1
          ? current.wishes.filter((_, wishIndex) => wishIndex !== index)
          : current.wishes,
    }));
  }

  function moveStep(delta: -1 | 1) {
    setStepIndex((current) =>
      Math.min(Math.max(current + delta, 0), builderSteps.length - 1),
    );
  }

  function goToNextStep() {
    moveStep(1);
  }

  function goToPreviousStep() {
    moveStep(-1);
  }

  function createDraft() {
    setDraft((current) => ({
      ...current,
      createStatus:
        "Draft is ready for backend save wiring. Preview uses the current values.",
    }));
  }

  const stepContent = useMemo(() => {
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
        return <MoodStep draft={draft} updateDraft={updateDraft} />;
      case "memories":
        return (
          <MemoriesStep
            draft={draft}
            updateDraft={updateDraft}
            updateMemory={updateMemory}
            addMemory={addMemory}
            removeMemory={removeMemory}
          />
        );
      case "game":
        return <GameStep draft={draft} updateDraft={updateDraft} />;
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
        return <SurpriseStep draft={draft} updateDraft={updateDraft} />;
      case "letter":
        return <LetterStep draft={draft} updateDraft={updateDraft} />;
      default:
        return null;
    }
  }, [draft, step.id]);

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

          <p className="text-center text-xs font-black uppercase tracking-[0.24em] text-[#817589]">
            Step {stepNumber} of {builderSteps.length}
          </p>

          <div className="flex items-center justify-start gap-3 md:justify-end">
            {stepIndex === builderSteps.length - 1 ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    updateDraft({
                      createStatus: "Live preview is showing the current draft.",
                    })
                  }
                  className="h-12 rounded-full border-white/16 bg-white/7 px-7 text-sm font-black text-white hover:bg-white/12"
                >
                  Preview
                </Button>
                <Button
                  type="button"
                  onClick={createDraft}
                  className="h-12 rounded-full bg-[#ec1983] px-9 text-sm font-black text-white shadow-[0_16px_42px_rgba(236,25,131,0.38)] hover:bg-[#f02c91]"
                >
                  Create
                </Button>
              </>
            ) : (
              <>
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
              id="birthday-date"
              value={draft.birthday}
              placeholder="25-06-2007"
              onChange={(event) => updateDraft({ birthday: event.target.value })}
              className={cn(inputClassName, "pr-12")}
            />
            <Calendar
              aria-hidden
              className="absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#afa1b9]"
            />
          </div>
        </FieldShell>
        <FieldShell id="pin" label="Secret PIN (4 digits)">
          <Input
            id="pin"
            inputMode="numeric"
            value={draft.pin}
            maxLength={4}
            onChange={(event) =>
              updateDraft({ pin: event.target.value.replace(/\D/g, "").slice(0, 4) })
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
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
}) {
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
              onChange={(event) =>
                updateDraft({ customAudioUrl: event.target.value })
              }
              className={inputClassName}
            />
          </FieldShell>
          <UploadControl
            id="custom-song-upload"
            label="Upload custom song"
            accept="audio/*"
            onChange={(url) => updateDraft({ customAudioUrl: url })}
          />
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
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
  updateMemory: (id: string, patch: Partial<MemoryDraft>) => void;
  addMemory: () => void;
  removeMemory: (id: string) => void;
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
        Polaroid, Cinema and Scrapbook all use the same memories below. Local
        uploads update this live preview only until backend save wiring exists.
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
                onClick={() => removeMemory(memory.id)}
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
                onChange={(event) =>
                  updateMemory(memory.id, { imageUrl: event.target.value })
                }
                className={inputClassName}
              />
            </FieldShell>

            <div className="mt-5 flex items-center gap-4">
              <div
                aria-hidden
                className="h-18 w-18 shrink-0 rounded-lg border border-white/12 bg-[#160914] bg-cover bg-center"
                style={{
                  backgroundImage: getPreviewImage(
                    memory.previewUrl,
                    memory.imageUrl,
                  ),
                }}
              />
              <UploadControl
                id={`memory-upload-${memory.id}`}
                label="Upload image"
                accept="image/*"
                onChange={(previewUrl) =>
                  updateMemory(memory.id, { previewUrl })
                }
              />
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
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
}) {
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
              onChange={(event) =>
                updateDraft({ puzzleImageUrl: event.target.value })
              }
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
                  draft.puzzleImageUrl,
                ),
              }}
            />
            <UploadControl
              id="puzzle-upload"
              label="Upload puzzle image"
              accept="image/*"
              onChange={(puzzlePreviewUrl) => updateDraft({ puzzlePreviewUrl })}
            />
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
  updateWish: (index: number, value: string) => void;
  addWish: () => void;
  removeWish: (index: number) => void;
}) {
  return (
    <div className="max-w-[48rem] space-y-5">
      {draft.wishes.map((wish, index) => (
        <div key={`${index}-${wish}`} className="flex items-end gap-4">
          <FieldShell
            id={`wish-${index}`}
            label={`Wish ${index + 1}`}
            className="flex-1"
          >
            <Input
              id={`wish-${index}`}
              value={wish}
              onChange={(event) => updateWish(index, event.target.value)}
              className={inputClassName}
            />
          </FieldShell>
          <IconButton
            label={`Remove wish ${index + 1}`}
            disabled={draft.wishes.length === 1}
            onClick={() => removeWish(index)}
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
}: {
  draft: BuilderDraft;
  updateDraft: (patch: DraftPatch) => void;
}) {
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
          onChange={(event) => updateDraft({ surpriseImageUrl: event.target.value })}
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
              draft.surpriseImageUrl,
            ),
          }}
        />
        <UploadControl
          id="surprise-upload"
          label="Upload reveal image"
          accept="image/*"
          onChange={(surprisePreviewUrl) =>
            updateDraft({ surprisePreviewUrl })
          }
        />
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
      className="relative h-20 overflow-hidden rounded-lg border border-white/7"
      style={{ background: theme.background }}
    >
      {[0, 1, 2, 3].map((dot) => (
        <span
          key={dot}
          className="absolute h-4 w-4 rounded-full"
          style={{
            left: `${18 + dot * 18}%`,
            top: `${26 + (dot % 2) * 26}%`,
            backgroundColor: theme.glow,
            boxShadow: `0 0 20px 7px ${theme.glow}44`,
          }}
        />
      ))}
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl">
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
  onChange,
}: {
  id: string;
  label: string;
  accept: string;
  onChange: (objectUrl: string) => void;
}) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    onChange(URL.createObjectURL(file));
  }

  return (
    <div>
      <input
        id={id}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="sr-only"
      />
      <label
        htmlFor={id}
        className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/7 px-5 text-sm font-black text-[#d9c9dd] transition hover:border-white/24 hover:text-white focus-within:outline-none focus-within:ring-2 focus-within:ring-[#ff6aaa]"
      >
        <Upload aria-hidden className="mr-2 h-4 w-4" />
        {label}
      </label>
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
