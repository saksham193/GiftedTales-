"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";

import styles from "@/components/gift/graphics/layered-gift-box/layered-gift-box.module.css";
import type { GiftBoxObjectState } from "@/lib/gifts/design/opening-visual-states";
import type { GiftThemeId } from "@/lib/gifts/design/theme-types";
import { cn } from "@/lib/utils";

function isOpenState(state: GiftBoxObjectState) {
  return state === "opening" || state === "open" || state === "revealed";
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function LayeredGiftBox({
  state,
  primaryWish,
  revealMessage,
  reducedMotion,
  instructionId,
  themeId,
  className,
  onOpen,
}: {
  state: GiftBoxObjectState;
  primaryWish: string;
  revealMessage: string;
  reducedMotion: boolean;
  instructionId?: string;
  themeId?: GiftThemeId;
  className?: string;
  onOpen?: () => void;
}) {
  const shellRef = useRef<HTMLButtonElement>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const pointerMovedRef = useRef(false);
  const suppressClickRef = useRef(false);
  const frameRef = useRef<number | null>(null);
  const isOpen = isOpenState(state);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  function setTilt(x: number, y: number) {
    if (!shellRef.current || reducedMotion || isOpen) {
      return;
    }

    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
    }

    frameRef.current = window.requestAnimationFrame(() => {
      shellRef.current?.style.setProperty("--gift-tilt-x", `${x}deg`);
      shellRef.current?.style.setProperty("--gift-tilt-y", `${y}deg`);
      frameRef.current = null;
    });
  }

  function resetTilt() {
    shellRef.current?.style.setProperty("--gift-tilt-x", "0deg");
    shellRef.current?.style.setProperty("--gift-tilt-y", "0deg");
  }

  function updateTilt(event: PointerEvent<HTMLButtonElement>) {
    if (reducedMotion || isOpen) {
      return;
    }

    const isMouseHover = event.pointerType === "mouse";
    if (!isMouseHover && !pointerStartRef.current) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const normalizedX = (event.clientX - rect.left) / rect.width - 0.5;
    const normalizedY = (event.clientY - rect.top) / rect.height - 0.5;

    if (pointerStartRef.current) {
      const distance =
        Math.abs(event.clientX - pointerStartRef.current.x) +
        Math.abs(event.clientY - pointerStartRef.current.y);
      pointerMovedRef.current = pointerMovedRef.current || distance > 8;
    }

    setTilt(
      clamp(normalizedY * -8, -4, 4),
      clamp(normalizedX * 14, -7, 7),
    );
  }

  function handleClick() {
    if (isOpen || !onOpen) {
      return;
    }

    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    onOpen();
  }

  return (
    <button
      ref={shellRef}
      type="button"
      aria-describedby={isOpen ? undefined : instructionId}
      aria-expanded={isOpen}
      aria-label={isOpen ? "Gift opened" : "Open the surprise gift"}
      aria-disabled={isOpen ? "true" : undefined}
      className={cn(styles.shell, className)}
      data-state={state}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      data-theme={themeId ?? "classic"}
      data-journey-no-swipe
      onClick={handleClick}
      onPointerDown={(event) => {
        if (reducedMotion || isOpen) {
          return;
        }

        pointerStartRef.current = { x: event.clientX, y: event.clientY };
        pointerMovedRef.current = false;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={updateTilt}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }

        suppressClickRef.current = pointerMovedRef.current;
        pointerStartRef.current = null;
        pointerMovedRef.current = false;
        resetTilt();

        if (suppressClickRef.current) {
          window.setTimeout(() => {
            suppressClickRef.current = false;
          }, 120);
        }
      }}
      onPointerCancel={() => {
        pointerStartRef.current = null;
        pointerMovedRef.current = false;
        resetTilt();
      }}
      onPointerLeave={() => {
        if (!pointerStartRef.current) {
          resetTilt();
        }
      }}
    >
      <span className={styles.spotlight} aria-hidden />
      <span className={styles.artboard} aria-hidden>
        <span className={styles.closedGroup}>
          <span className={styles.closedBody}>
            <Image
              src="/gift-assets/opening/gift-closed-art.webp"
              alt=""
              fill
              unoptimized
              priority
              sizes="(max-width: 640px) 92vw, 720px"
              className={styles.artImage}
            />
          </span>
          <span className={styles.closedLid}>
            <Image
              src="/gift-assets/opening/gift-closed-art.webp"
              alt=""
              fill
              unoptimized
              priority
              sizes="(max-width: 640px) 92vw, 720px"
              className={styles.artImage}
            />
          </span>
        </span>

        <span className={styles.openGroup}>
          <Image
            src="/gift-assets/opening/gift-open-art.webp"
            alt=""
            fill
              unoptimized
            sizes="(max-width: 640px) 96vw, 820px"
            className={styles.openImage}
          />
          <span className={styles.wishCard}>
            <strong>{primaryWish}</strong>
            <small>{revealMessage}</small>
          </span>
        </span>

        <span className={styles.sparkles}>
          {Array.from({ length: 10 }, (_, index) => (
            <span key={index} className={styles.sparkle} />
          ))}
        </span>
      </span>
      <span className="sr-only" aria-live="polite">
        {isOpen ? `Gift opened. ${primaryWish}` : "Gift is ready to open."}
      </span>
    </button>
  );
}
