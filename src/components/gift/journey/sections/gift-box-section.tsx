"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ChevronRight, Heart, Sparkles } from "lucide-react";

import { LayeredGiftBox } from "@/components/gift/graphics/layered-gift-box/layered-gift-box";
import { CinematicStageLayout } from "@/components/gift/design/cinematic-stage-layout";
import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
} from "@/components/gift/journey/journey-visuals";
import type { GiftBoxObjectState } from "@/lib/gifts/design/opening-visual-states";
import type { GiftThemeId } from "@/lib/gifts/design/theme-types";
import type { GiftBoxGiftSection } from "@/types/gift";

function isRevealReady(state: GiftBoxObjectState) {
  return state === "open" || state === "revealed";
}

export function getGiftBoxPrimaryWish(section: GiftBoxGiftSection) {
  const revealWishes = (section.content.wishes ?? [])
    .map((wish) => wish.message.trim())
    .filter(Boolean)
    .slice(0, 3);

  return {
    revealWishes,
    primaryWish:
      revealWishes[0] ||
      section.content.revealTitle ||
      "Made with love, just for you",
  };
}

export function GiftBoxSceneView({
  state,
  title,
  subtitle = "Someone made this just for you.",
  instruction,
  buttonLabel,
  primaryWish,
  revealMessage,
  reducedMotion,
  titleId,
  themeId,
  hero,
  onOpen,
  onContinue,
}: {
  state: GiftBoxObjectState;
  title: string;
  subtitle?: string;
  instruction?: string;
  buttonLabel?: string;
  primaryWish: string;
  revealMessage: string;
  reducedMotion: boolean;
  titleId?: string;
  themeId?: GiftThemeId;
  hero?: ReactNode;
  onOpen?: () => void;
  onContinue?: () => void;
}) {
  const canContinue = isRevealReady(state);
  const instructionId = titleId ? `${titleId}-instruction` : undefined;
  const giftHero = hero ?? (
    <LayeredGiftBox
      state={state}
      primaryWish={primaryWish}
      revealMessage={revealMessage}
      reducedMotion={reducedMotion}
      themeId={themeId}
      instructionId={instructionId}
      onOpen={onOpen}
    />
  );

  return (
    <StageFrame
      atmosphere="gift"
      reducedMotion={reducedMotion}
      className="py-5 sm:py-7"
      aria-labelledby={titleId}
    >
      <CinematicStageLayout
        title={
          <span className="inline-flex max-w-full flex-col items-center justify-center gap-x-3 gap-y-1 text-[clamp(2rem,6.8vw,4.25rem)] whitespace-normal sm:flex-row sm:text-[clamp(2.2rem,4.8vw,4.25rem)]">
            <span className="block max-w-[11ch] text-balance sm:max-w-none">
              {title}
            </span>
            <Heart
              aria-hidden
              className="h-[0.72em] w-[0.72em] shrink-0 fill-[#ff4f91] text-[#ff4f91] drop-shadow-[0_0_20px_rgba(255,79,145,0.65)] sm:mt-2"
            />
          </span>
        }
        titleId={titleId}
        subtitle={subtitle}
        heroClassName="min-h-[clamp(17rem,43vh,30rem)]"
        hero={giftHero}
        instruction={
          canContinue ? null : (
            <p
              id={instructionId}
              className="text-pretty font-heading text-[clamp(1.05rem,2.1vw,1.55rem)] font-bold leading-tight text-[var(--gold-pale)] drop-shadow-[0_0_18px_rgba(216,166,78,0.24)]"
            >
              {instruction ?? "Tap the gift to open"}
            </p>
          )
        }
        action={
          canContinue ? (
            <GoldButton
              type="button"
              className="gap-3 px-10 text-lg"
              onClick={onContinue}
            >
              <Sparkles aria-hidden className="h-4 w-4" />
              {buttonLabel ?? "Unlock the surprise"}
              <ChevronRight aria-hidden className="h-5 w-5" />
            </GoldButton>
          ) : null
        }
      />
    </StageFrame>
  );
}

export function GiftBoxSection({
  gift,
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<GiftBoxGiftSection>) {
  const [visualState, setVisualState] = useState<GiftBoxObjectState>("idle");
  const { primaryWish } = useMemo(
    () => getGiftBoxPrimaryWish(section),
    [section],
  );

  useEffect(() => {
    if (visualState === "anticipation") {
      const timer = window.setTimeout(
        () => setVisualState("opening"),
        reducedMotion ? 0 : 280,
      );
      return () => window.clearTimeout(timer);
    }

    if (visualState === "opening") {
      const timer = window.setTimeout(
        () => setVisualState("open"),
        reducedMotion ? 0 : 1120,
      );
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [reducedMotion, visualState]);

  useEffect(() => {
    if (isRevealReady(visualState)) {
      onComplete();
    }
  }, [onComplete, visualState]);

  function openGift() {
    if (visualState !== "idle" && visualState !== "inspect") {
      return;
    }

    setVisualState(reducedMotion ? "open" : "anticipation");
  }

  return (
    <GiftBoxSceneView
      state={visualState}
      title={section.content.title}
      instruction={section.content.instruction ?? "Tap the gift to open"}
      buttonLabel={section.content.buttonLabel ?? "Unlock the surprise"}
      primaryWish={primaryWish}
      revealMessage={section.content.revealMessage}
      reducedMotion={reducedMotion}
      titleId={`${section.id}-title`}
      themeId={gift.theme.id}
      onOpen={openGift}
      onContinue={onContinue}
    />
  );
}
