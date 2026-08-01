"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useReducedMotion } from "motion/react";

import { SceneEnvironment } from "@/components/gift/design/scene-environment";
import { UtilityControls } from "@/components/gift/design/utility-controls";
import { JourneyStage } from "@/components/gift/journey/journey-stage";
import {
  HomeButton,
  MusicControl,
} from "@/components/gift/journey/journey-visuals";
import { useGiftJourney } from "@/components/gift/journey/use-gift-journey";
import { getSectionAtmosphere } from "@/lib/gifts/design/scene-atmospheres";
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
      <SceneEnvironment
        atmosphere="gift"
        reducedMotion={reducedMotion}
        themeId={gift.theme.id}
        className="flex items-center justify-center px-5 text-center"
        style={themeStyle}
      >
        <div className="relative">
          <span className="mx-auto mb-5 block h-10 w-10 animate-pulse rounded-full border border-[var(--glass-border)] bg-[var(--glass)] shadow-[0_0_40px_rgba(216,166,78,0.28)]" />
          <p className="font-sans text-sm font-medium uppercase tracking-[0.3em] text-[var(--ivory)]/65">
            Restoring your journey
          </p>
        </div>
      </SceneEnvironment>
    );
  }

  if (state.sections.length === 0) {
    return (
      <SceneEnvironment
        atmosphere="gift"
        reducedMotion={reducedMotion}
        themeId={gift.theme.id}
        className="flex items-center justify-center px-5 text-center"
        style={themeStyle}
      >
        <section className="max-w-md">
          <p className="font-sans text-sm font-bold uppercase tracking-[0.3em] text-[var(--muted-rose)]">
            Gifted Tales
          </p>
          <h1 className="mt-4 font-heading text-4xl font-bold text-[var(--gold-pale)]">
            This gift is not ready yet
          </h1>
          <p className="mt-4 font-sans text-[var(--muted-rose)]">
            The journey has no available stages right now.
          </p>
        </section>
      </SceneEnvironment>
    );
  }

  const currentSection = state.sections[state.currentIndex];
  const atmosphere = getSectionAtmosphere(currentSection);
  return (
    <SceneEnvironment
      atmosphere={atmosphere}
      reducedMotion={reducedMotion}
      themeId={gift.theme.id}
      className="text-[var(--gift-text)]"
      style={themeStyle}
    >
    <main
      ref={shellRef}
      className="gift-journey-main relative"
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
      {mode.type === "public" ? <HomeButton /> : null}
      <MusicControl audio={gift.audio} />
      <UtilityControls
        canGoBack={state.canGoBack}
        onPrevious={actions.goPrevious}
        onRestart={actions.restart}
      />
      <div className="gift-journey-content relative z-10 mx-auto w-full max-w-[120rem] px-[max(0.75rem,env(safe-area-inset-left))] py-[max(0.75rem,env(safe-area-inset-top))]">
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
    </SceneEnvironment>
  );
}
