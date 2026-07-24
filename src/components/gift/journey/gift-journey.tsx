"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useReducedMotion } from "motion/react";

import { JourneyStage } from "@/components/gift/journey/journey-stage";
import {
  FireflyField,
  HomeButton,
  MusicControl,
} from "@/components/gift/journey/journey-visuals";
import { useGiftJourney } from "@/components/gift/journey/use-gift-journey";
import type { GiftExperienceMode } from "@/components/gift/journey/journey-types";
import type { GiftConfig } from "@/types/gift";

function isFormLikeTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return Boolean(
    target.closest(
      "input, textarea, select, button, a, [role='button'], [data-journey-no-swipe]",
    ),
  );
}

export function GiftJourney({
  gift,
  mode,
}: {
  gift: GiftConfig;
  mode: GiftExperienceMode;
}) {
  const reducedMotion = useReducedMotion() ?? false;
  const [state, actions] = useGiftJourney(gift, {
    progressKey: mode.type === "draft-preview" ? mode.progressKey : undefined,
  });
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(
    null,
  );
  const liveMessage = state.sections[state.currentIndex]
    ? `Stage ${state.currentIndex + 1} of ${state.sections.length}: ${
        state.sections[state.currentIndex].title
      }`
    : "No gift stages are available.";
  const shellRef = useRef<HTMLElement>(null);

  const themeStyle = useMemo(
    () =>
      ({
        "--gift-background": gift.theme.background || "#050309",
        "--gift-primary": gift.theme.primary || "#ff4f91",
        "--gift-secondary": gift.theme.secondary || "#ffd85a",
        "--gift-text": gift.theme.text || "#fff3bf",
        "--gift-gold": "#ffd85a",
        "--gift-warm-gold": "#f4b942",
        "--gift-rose": "#ff4f91",
      }) as CSSProperties,
    [gift.theme.background, gift.theme.primary, gift.theme.secondary, gift.theme.text],
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (isFormLikeTarget(event.target)) {
        return;
      }

      if (event.key === "ArrowLeft" && state.canGoBack) {
        event.preventDefault();
        actions.goPrevious();
      }

      if (event.key === "ArrowRight" && state.canGoForward) {
        event.preventDefault();
        actions.goNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [actions, state.canGoBack, state.canGoForward]);

  if (!state.isRestored) {
    return (
      <main
        className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#050309] px-5 text-center text-[#fff3bf]"
        style={themeStyle}
      >
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(255,255,255,0.12),transparent_34%),radial-gradient(circle_at_15%_80%,rgba(249,168,212,0.18),transparent_28%)]"
        />
        <div className="relative">
          <span className="mx-auto mb-5 block h-10 w-10 animate-pulse rounded-full border border-white/25 bg-white/10 shadow-[0_0_40px_rgba(255,255,255,0.35)]" />
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-white/65">
            Restoring your journey
          </p>
        </div>
      </main>
    );
  }

  if (state.sections.length === 0) {
    return (
      <main
        className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#050309] px-5 text-center text-[var(--gift-text)]"
        style={themeStyle}
      >
        <FireflyField reducedMotion={reducedMotion} />
        <section className="max-w-md">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#c79652]">
            GiftStory
          </p>
          <h1 className="mt-4 text-4xl font-black text-[#ffd85a]">
            This gift is not ready yet
          </h1>
          <p className="mt-4 text-[#e8c98e]/75">
            The journey has no available stages right now.
          </p>
        </section>
      </main>
    );
  }

  const currentSection = state.sections[state.currentIndex];
  return (
    <main
      ref={shellRef}
      className="relative min-h-svh overflow-hidden bg-[#050309] text-[var(--gift-text)]"
      style={themeStyle}
      onTouchStart={(event) => {
        if (isFormLikeTarget(event.target)) {
          return;
        }

        const touch = event.touches[0];
        setTouchStart({ x: touch.clientX, y: touch.clientY });
      }}
      onTouchEnd={(event) => {
        if (!touchStart || isFormLikeTarget(event.target)) {
          return;
        }

        const touch = event.changedTouches[0];
        const deltaX = touch.clientX - touchStart.x;
        const deltaY = touch.clientY - touchStart.y;

        setTouchStart(null);

        if (Math.abs(deltaX) < 64 || Math.abs(deltaX) < Math.abs(deltaY) * 1.4) {
          return;
        }

        if (deltaX < 0 && state.canGoForward) {
          actions.goNext();
        } else if (deltaX > 0 && state.canGoBack) {
          actions.goPrevious();
        }
      }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_102%,rgba(82,10,14,0.74),transparent_42%),radial-gradient(circle_at_50%_35%,rgba(45,8,40,0.36),transparent_46%),linear-gradient(180deg,#050309_0%,#08040b_48%,#170409_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_bottom,rgba(96,16,18,0.46),transparent_62%)]" />
      </div>
      <FireflyField reducedMotion={reducedMotion} />
      {mode.type === "public" ? <HomeButton /> : null}
      <MusicControl audio={gift.audio} />
      <div className="relative z-10 mx-auto min-h-svh w-full max-w-[120rem] px-[max(0.75rem,env(safe-area-inset-left))] py-[max(0.75rem,env(safe-area-inset-top))]">
        <JourneyStage
          gift={gift}
          mode={mode}
          section={currentSection}
          direction={state.direction}
          reducedMotion={reducedMotion}
          onComplete={actions.completeCurrent}
          onContinue={actions.goNext}
          onRestart={actions.restart}
        />
        <p className="sr-only" aria-live="polite">
          {liveMessage}
        </p>
      </div>
    </main>
  );
}
