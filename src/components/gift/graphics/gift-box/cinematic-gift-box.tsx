"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { motion } from "motion/react";

import { GiftBoxErrorBoundary } from "@/components/gift/graphics/gift-box/gift-box-error-boundary";
import { GiftBoxFallback } from "@/components/gift/graphics/gift-box/gift-box-fallback";
import {
  normalizeGiftBoxQuality,
} from "@/components/gift/graphics/gift-box/gift-box-quality";
import type {
  GiftBoxInspectionRotation,
  GiftBoxRenderQuality,
} from "@/components/gift/graphics/gift-box/gift-box-types";
import type { GiftBoxObjectState } from "@/lib/gifts/design/opening-visual-states";
import type { GiftThemeId } from "@/lib/gifts/design/theme-types";
import { cn } from "@/lib/utils";

const LazyGiftBoxCanvas = dynamic(
  () =>
    import("@/components/gift/graphics/gift-box/gift-box-canvas").then(
      (module) => module.GiftBoxCanvas,
    ),
  {
    ssr: false,
    loading: () => null,
  },
);

function isOpenState(state: GiftBoxObjectState) {
  return state === "opening" || state === "open" || state === "revealed";
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function CinematicGiftBox({
  state,
  primaryWish,
  revealMessage,
  reducedMotion,
  themeId,
  quality,
  titleId,
  instructionId,
  className,
  onOpen,
}: {
  state: GiftBoxObjectState;
  primaryWish: string;
  revealMessage: string;
  reducedMotion: boolean;
  themeId?: GiftThemeId;
  quality?: GiftBoxRenderQuality;
  titleId?: string;
  instructionId?: string;
  className?: string;
  onOpen?: () => void;
}) {
  const normalizedQuality = normalizeGiftBoxQuality(quality);
  const renderCanvas = normalizedQuality !== "fallback";
  const canvasKey = `${normalizedQuality}-${themeId ?? "classic"}`;
  const [readyCanvasKey, setReadyCanvasKey] = useState<string | null>(null);
  const canvasReady = readyCanvasKey === canvasKey;
  const [inspectionRotation, setInspectionRotation] =
    useState<GiftBoxInspectionRotation>({ x: 0, y: 0 });
  const renderedInspectionRotation =
    state === "inspect" &&
    Math.abs(inspectionRotation.x) < 0.001 &&
    Math.abs(inspectionRotation.y) < 0.001
      ? { x: -0.12, y: 0.24 }
      : inspectionRotation;
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const pointerMovedRef = useRef(false);
  const clickSuppressedRef = useRef(false);
  const frameRef = useRef<number | null>(null);
  const isOpen = isOpenState(state);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  function setInspection(next: GiftBoxInspectionRotation) {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
    }

    frameRef.current = window.requestAnimationFrame(() => {
      setInspectionRotation(next);
      frameRef.current = null;
    });
  }

  function resetInspection() {
    pointerStartRef.current = null;
    pointerMovedRef.current = false;
    setInspection({ x: 0, y: 0 });
  }

  function updateInspection(event: PointerEvent<HTMLButtonElement>) {
    if (reducedMotion || isOpen || !pointerStartRef.current) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    const moved =
      Math.abs(event.clientX - pointerStartRef.current.x) +
      Math.abs(event.clientY - pointerStartRef.current.y);

    pointerMovedRef.current = pointerMovedRef.current || moved > 10;
    setInspection({
      x: clamp(y * -0.34, -0.22, 0.22),
      y: clamp(x * 0.46, -0.3, 0.3),
    });
  }

  function handleClick() {
    if (isOpen || !onOpen) {
      return;
    }

    if (clickSuppressedRef.current) {
      clickSuppressedRef.current = false;
      return;
    }

    onOpen();
  }

  const fallback = (
    <GiftBoxFallback
      state={state}
      primaryWish={primaryWish}
      revealMessage={revealMessage}
      reducedMotion={reducedMotion}
    />
  );

  return (
    <motion.button
      type="button"
      aria-describedby={instructionId}
      aria-expanded={isOpen}
      aria-label={isOpen ? "Gift opened" : "Open the surprise gift"}
      aria-labelledby={titleId}
      className={cn(
        "group relative mx-auto block h-[clamp(19rem,48vw,34rem)] w-[min(94vw,50rem)] touch-none rounded-[2rem] [perspective:1200px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/70",
        isOpen ? "cursor-default" : "cursor-pointer",
        className,
      )}
      data-journey-no-swipe
      disabled={isOpen}
      onClick={handleClick}
      onPointerDown={(event) => {
        if (reducedMotion || isOpen) {
          return;
        }

        pointerStartRef.current = { x: event.clientX, y: event.clientY };
        pointerMovedRef.current = false;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={updateInspection}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }

        clickSuppressedRef.current = pointerMovedRef.current;
        resetInspection();
        if (clickSuppressedRef.current) {
          window.setTimeout(() => {
            clickSuppressedRef.current = false;
          }, 120);
        }
      }}
      onPointerCancel={resetInspection}
      onPointerLeave={() => {
        if (!pointerStartRef.current) {
          resetInspection();
        }
      }}
      whileHover={
        reducedMotion || isOpen ? undefined : { y: -6, scale: 1.012 }
      }
      whileTap={reducedMotion || isOpen ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 transition-opacity duration-500",
          canvasReady && renderCanvas ? "opacity-0" : "opacity-100",
        )}
      >
        {fallback}
      </span>
      {renderCanvas ? (
        <GiftBoxErrorBoundary
          fallback={<span className="absolute inset-0">{fallback}</span>}
        >
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 transition-opacity duration-500",
              canvasReady ? "opacity-100" : "opacity-0",
            )}
          >
            <LazyGiftBoxCanvas
              key={canvasKey}
              state={state}
              themeId={themeId}
              quality={normalizedQuality}
              reducedMotion={reducedMotion}
              inspectionRotation={renderedInspectionRotation}
              onReady={() => setReadyCanvasKey(canvasKey)}
            />
          </span>
        </GiftBoxErrorBoundary>
      ) : null}
      {renderCanvas && isOpen ? (
        <motion.span
          aria-live="polite"
          className="pointer-events-none absolute left-1/2 top-[39%] z-20 w-[min(64%,21rem)] -translate-x-1/2 rotate-[-3deg] rounded-xl border border-[#d89b57]/44 bg-[linear-gradient(135deg,#fff1cc_0%,#f2cfa0_58%,#d7a06b_100%)] px-5 py-5 text-center text-[#32150f] shadow-[0_24px_46px_rgba(0,0,0,0.38),0_0_30px_rgba(255,224,162,0.2),inset_0_1px_0_rgba(255,255,255,0.52)] sm:px-7 sm:py-6"
          initial={reducedMotion ? false : { opacity: 0, y: 26, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: reducedMotion ? 0 : 0.48,
            delay: reducedMotion ? 0 : 0.5,
            ease: "easeOut",
          }}
        >
          <span className="block font-heading text-[clamp(1.05rem,2.5vw,1.8rem)] font-bold leading-tight">
            {primaryWish}
          </span>
          <span className="mt-3 block text-xs font-semibold leading-5 text-[#774132] sm:text-sm">
            {revealMessage}
          </span>
        </motion.span>
      ) : null}
    </motion.button>
  );
}
