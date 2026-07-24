"use client";

/* eslint-disable @next/next/no-img-element -- Builder previews can render blob: object URLs that next/image does not support. */

import type { KeyboardEvent, ReactNode, TouchEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize2, Pause, Play, X } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import type { GalleryItem, MemoryLayout } from "@/types/gift";

interface MemoryLayoutsProps {
  title: string;
  description?: string;
  hint?: string;
  buttonLabel?: string;
  items: GalleryItem[];
  layout: MemoryLayout;
  reducedMotion: boolean;
  onComplete?: () => void;
  onContinue?: () => void;
  previewMode?: boolean;
}

export function MemoryLayoutExperience({
  title,
  description,
  hint,
  buttonLabel = "Next Surprise",
  items,
  layout,
  reducedMotion,
  onComplete,
  onContinue,
  previewMode = false,
}: MemoryLayoutsProps) {
  const [enlargedIndex, setEnlargedIndex] = useState<number | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  function openFrame(index: number, trigger: HTMLElement | null) {
    restoreFocusRef.current = trigger;
    setEnlargedIndex(index);
  }

  function closeFrame() {
    setEnlargedIndex(null);
    window.setTimeout(() => restoreFocusRef.current?.focus(), 0);
  }

  function completeAndContinue() {
    onComplete?.();
    onContinue?.();
  }

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center text-center text-[#ffe66f]",
        previewMode ? "justify-center" : "justify-start",
      )}
    >
      <h2
        className={cn(
          "font-black leading-tight drop-shadow-[0_0_18px_rgba(255,216,90,0.5)]",
          previewMode ? "text-[1.9rem]" : "text-4xl sm:text-5xl",
        )}
      >
        {title}
      </h2>
      <div aria-hidden className="mt-2 text-3xl leading-none">
        💕
      </div>
      {description ? (
        <p
          className={cn(
            "mt-3 font-bold leading-6 text-[#d7b26a]",
            previewMode ? "hidden" : "max-w-xl",
          )}
        >
          {description}
        </p>
      ) : null}

      {layout === "cinema" ? (
        <CinemaMemories
          items={items}
          hint={hint}
          reducedMotion={reducedMotion}
          previewMode={previewMode}
          onOpenFrame={openFrame}
        />
      ) : layout === "scrapbook" ? (
        <ScrapbookMemories
          items={items}
          previewMode={previewMode}
          onOpenFrame={openFrame}
        />
      ) : (
        <PolaroidMemories
          items={items}
          hint={hint}
          reducedMotion={reducedMotion}
          previewMode={previewMode}
          onComplete={onComplete}
          onOpenFrame={openFrame}
        />
      )}

      <button
        type="button"
        onClick={completeAndContinue}
        className={cn(
          "rounded-full border border-[#b98536]/70 bg-black/44 font-black text-[#ffe680] shadow-[0_0_24px_rgba(244,185,66,0.12)] transition hover:border-[#ffd85a] hover:bg-[#160914] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/55",
          previewMode ? "mt-5 px-8 py-3 text-base" : "mt-7 px-9 py-3 text-lg",
        )}
      >
        {buttonLabel} 🎁
      </button>

      {enlargedIndex !== null && items[enlargedIndex] ? (
        <FullFrameViewer
          item={items[enlargedIndex]}
          onClose={closeFrame}
          onPrevious={() =>
            setEnlargedIndex((current) =>
              current === null ? 0 : Math.max(current - 1, 0),
            )
          }
          onNext={() =>
            setEnlargedIndex((current) =>
              current === null ? 0 : Math.min(current + 1, items.length - 1),
            )
          }
          canPrevious={enlargedIndex > 0}
          canNext={enlargedIndex < items.length - 1}
        />
      ) : null}
    </div>
  );
}

function PolaroidMemories({
  items,
  hint,
  reducedMotion,
  previewMode,
  onComplete,
  onOpenFrame,
}: {
  items: GalleryItem[];
  hint?: string;
  reducedMotion: boolean;
  previewMode: boolean;
  onComplete?: () => void;
  onOpenFrame: (index: number, trigger: HTMLElement | null) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeItem = items[activeIndex];

  useEffect(() => {
    if (items.length === 0 || activeIndex === items.length - 1) {
      onComplete?.();
    }
  }, [activeIndex, items.length, onComplete]);

  return (
    <div
      className={cn("w-full", previewMode ? "mt-5" : "mt-7 max-w-md")}
      data-journey-no-swipe
    >
      {activeItem ? (
        <motion.button
          type="button"
          aria-label={`Enlarge ${activeItem.caption}`}
          className={cn(
            "relative mx-auto block focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/55",
            previewMode ? "h-64 w-52" : "h-[24rem] w-[min(82vw,20rem)]",
          )}
          onClick={(event) => onOpenFrame(activeIndex, event.currentTarget)}
          onDoubleClick={(event) => onOpenFrame(activeIndex, event.currentTarget)}
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="absolute inset-0 translate-x-4 rotate-6 rounded-sm bg-[#f0ddea]" />
          <span className="absolute inset-0 translate-x-2 rotate-3 rounded-sm bg-[#fff1f7]" />
          <figure className="absolute inset-0 -rotate-4 rounded-sm bg-[#fffaf0] p-3 pb-14 shadow-[0_26px_58px_rgba(0,0,0,0.5)]">
            <img
              src={activeItem.imageUrl}
              alt={activeItem.alt}
              className="h-full w-full bg-[#160914] object-cover"
            />
            <figcaption className="absolute inset-x-3 bottom-4 text-center font-serif text-base italic leading-tight text-[#76553e]">
              {activeItem.caption}
            </figcaption>
          </figure>
        </motion.button>
      ) : (
        <p className="rounded-xl border border-[#b98536]/40 bg-black/45 p-6 text-[#d8b87a]">
          This gallery is waiting for memories.
        </p>
      )}

      <div className="mt-5 flex items-center justify-center gap-3">
        <RoundControl
          label="Previous memory"
          disabled={activeIndex === 0}
          onClick={() => setActiveIndex((current) => Math.max(current - 1, 0))}
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
        </RoundControl>
        <div className="flex min-h-10 items-center gap-2">
          {items.map((item, index) => (
            <button
              type="button"
              key={item.id}
              aria-label={`Show memory ${index + 1}`}
              aria-pressed={index === activeIndex}
              className={cn(
                "h-2.5 w-2.5 rounded-full bg-[#7e5530] transition hover:bg-[#f4b942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/80",
                index === activeIndex &&
                  "bg-[#ffd85a] shadow-[0_0_16px_rgba(255,216,90,0.55)]",
              )}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
        <RoundControl
          label="Next memory"
          disabled={activeIndex >= items.length - 1}
          onClick={() =>
            setActiveIndex((current) => Math.min(current + 1, items.length - 1))
          }
        >
          <ArrowRight aria-hidden className="h-4 w-4" />
        </RoundControl>
      </div>
      <p className="mt-3 text-xs font-bold text-[#a9783f]">
        {hint ?? "Swipe, tap, or use the arrows"}
      </p>
    </div>
  );
}

function CinemaMemories({
  items,
  hint,
  reducedMotion,
  previewMode,
  onOpenFrame,
}: {
  items: GalleryItem[];
  hint?: string;
  reducedMotion: boolean;
  previewMode: boolean;
  onOpenFrame: (index: number, trigger: HTMLElement | null) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(
    null,
  );
  const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeItem = items[activeIndex];

  useEffect(() => {
    if (!playing || reducedMotion || items.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 3200);

    return () => window.clearInterval(timer);
  }, [items.length, playing, reducedMotion]);

  useEffect(() => {
    const next = items[activeIndex + 1];
    if (next?.imageUrl) {
      const image = new window.Image();
      image.src = next.imageUrl;
    }
  }, [activeIndex, items]);

  useEffect(() => {
    thumbnailRefs.current[activeIndex]?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeIndex, reducedMotion]);

  function go(delta: -1 | 1) {
    setActiveIndex((current) =>
      Math.min(Math.max(current + delta, 0), Math.max(items.length - 1, 0)),
    );
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    }
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (!touchStart || items.length <= 1) {
      return;
    }

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    setTouchStart(null);

    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) {
      return;
    }

    go(deltaX < 0 ? 1 : -1);
  }

  if (!started) {
    return (
      <div
        className={cn(
          "flex w-full flex-1 flex-col items-center justify-center",
          previewMode ? "mt-5" : "mt-8 min-h-[24rem]",
        )}
        data-journey-no-swipe
      >
        <ProjectorIllustration playing={false} reducedMotion={reducedMotion} />
        <button
          type="button"
          onClick={() => {
            setStarted(true);
            setPlaying(true);
          }}
          className="mt-4 rounded-full border border-[#b98536]/70 bg-[#2d150e]/70 px-5 py-2 text-xs font-black text-[#ffe680] shadow-[0_0_20px_rgba(244,185,66,0.16)] transition hover:border-[#ffd85a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/45"
        >
          ▶ Start our movie
        </button>
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      className={cn(
        "mx-auto w-full focus-visible:outline-none",
        previewMode ? "mt-2 max-w-[24rem]" : "mt-7 max-w-[36rem]",
      )}
      data-journey-no-swipe
      onKeyDown={handleKeyDown}
      onTouchStart={(event) => {
        const touch = event.touches[0];
        setTouchStart({ x: touch.clientX, y: touch.clientY });
      }}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative mx-auto w-full max-w-[24rem]">
        <ProjectorIllustration
          playing={playing}
          reducedMotion={reducedMotion}
          compact={previewMode}
        />
        <button
          type="button"
          aria-label={playing ? "Pause projector" : "Play projector"}
          onClick={() => setPlaying((current) => !current)}
          className="absolute right-6 top-[4.1rem] z-10 inline-flex items-center rounded-full border border-[#b98536]/70 bg-[#2d150e]/84 px-3 py-1.5 text-[0.64rem] font-black text-[#fff0a1] shadow-[0_0_18px_rgba(244,185,66,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/70"
        >
          {playing ? (
            <Pause aria-hidden className="mr-1 h-3 w-3" />
          ) : (
            <Play aria-hidden className="mr-1 h-3 w-3" />
          )}
          {playing ? "Pause projector" : "Play projector"}
        </button>
      </div>

      {activeItem ? (
        <button
          type="button"
          aria-label={`View full frame: ${activeItem.caption}`}
          className="relative mx-auto mt-3 block w-full max-w-[27rem] rounded-md border-[0.45rem] border-[#120d0d] bg-black p-2 shadow-[0_18px_42px_rgba(0,0,0,0.42)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/55"
          onClick={(event) => onOpenFrame(activeIndex, event.currentTarget)}
          onDoubleClick={(event) => onOpenFrame(activeIndex, event.currentTarget)}
        >
          <span className="absolute right-4 top-3 z-10 rounded bg-black/70 px-2 py-1 text-[0.58rem] font-black text-[#ffe680]">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </span>
          <img
            src={activeItem.imageUrl}
            alt={activeItem.alt}
            className={cn(
              "aspect-[4/3] w-full rounded-sm bg-[#160914] object-cover",
              !reducedMotion && "transition-opacity duration-300",
            )}
          />
          <span className="mt-2 block text-center text-sm font-black leading-tight text-white">
            {activeItem.caption}
          </span>
        </button>
      ) : null}

      <div className="mt-3 flex items-center justify-center gap-3">
        <RoundControl
          label="Previous cinema frame"
          disabled={activeIndex === 0}
          onClick={() => go(-1)}
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
        </RoundControl>
        <button
          type="button"
          onClick={(event) => onOpenFrame(activeIndex, event.currentTarget)}
          className="rounded-full border border-[#b98536]/70 bg-[#2d150e]/70 px-5 py-2 text-xs font-black text-[#ffe680] transition hover:border-[#ffd85a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/45"
        >
          View full frame
        </button>
        <RoundControl
          label="Next cinema frame"
          disabled={activeIndex >= items.length - 1}
          onClick={() => go(1)}
        >
          <ArrowRight aria-hidden className="h-4 w-4" />
        </RoundControl>
      </div>

      <div className="mx-auto mt-4 max-w-[27rem] overflow-hidden">
        <div className="flex snap-x justify-start gap-2 overflow-x-auto pb-2 [scrollbar-width:thin] sm:justify-center">
          {items.map((item, index) => (
            <button
              ref={(node) => {
                thumbnailRefs.current[index] = node;
              }}
              key={item.id}
              type="button"
              aria-label={`Select cinema frame ${index + 1}`}
              aria-pressed={index === activeIndex}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative h-16 w-24 shrink-0 snap-center border-2 border-[#4b3421] bg-[#130d0b] p-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/80",
                "before:absolute before:inset-x-1 before:top-0 before:h-1.5 before:bg-[repeating-linear-gradient(90deg,#a68148_0,#a68148_4px,transparent_4px,transparent_10px)] after:absolute after:inset-x-1 after:bottom-0 after:h-1.5 after:bg-[repeating-linear-gradient(90deg,#a68148_0,#a68148_4px,transparent_4px,transparent_10px)]",
                index === activeIndex &&
                  "border-[#ffd85a] shadow-[0_0_18px_rgba(255,216,90,0.32)]",
              )}
            >
              <img
                src={item.imageUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
      <p className="mx-auto mt-3 max-w-sm text-center text-[0.66rem] font-bold leading-4 text-[#c99755]">
        {hint ??
          "Swipe the screen or drag the filmstrip, double-tap a frame to enlarge."}
      </p>
    </div>
  );
}

function ProjectorIllustration({
  playing,
  reducedMotion,
  compact = false,
}: {
  playing: boolean;
  reducedMotion: boolean;
  compact?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative mx-auto rounded-lg border border-[#a67d49]/70 bg-[#2b2224]/86 shadow-[0_16px_34px_rgba(0,0,0,0.36)]",
        compact ? "h-[5.2rem] w-[12.5rem]" : "h-28 w-64",
      )}
    >
      <span className="absolute left-4 top-4 h-12 w-12 rounded-full border-4 border-[#b89b64] bg-[#171113]">
        <span
          className={cn(
            "absolute inset-2 rounded-full border border-[#b89b64]",
            playing && !reducedMotion && "animate-spin",
          )}
          style={{ animationDuration: "2.2s" }}
        >
          <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[#b89b64]" />
          <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-[#b89b64]" />
          <span className="absolute left-1/2 top-1/2 h-px w-full -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#b89b64]" />
        </span>
      </span>
      <span className="absolute left-[4.3rem] top-4 h-12 w-12 rounded-full border-4 border-[#b89b64] bg-[#22191b]">
        <span
          className={cn(
            "absolute inset-2 rounded-full border border-[#b89b64]",
            playing && !reducedMotion && "animate-spin",
          )}
          style={{ animationDuration: "2.8s" }}
        >
          <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[#b89b64]" />
          <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-[#b89b64]" />
          <span className="absolute left-1/2 top-1/2 h-px w-full -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-[#b89b64]" />
        </span>
      </span>
      <span className="absolute right-3 top-7 h-11 w-11 rounded-full border-4 border-[#8b5b2f] bg-[#f4b942] shadow-[0_0_24px_rgba(244,185,66,0.7)]" />
      <span className="absolute left-[48%] top-[4.2rem] h-24 w-20 -skew-x-[18deg] bg-[#fff7b0]/18 blur-[1px]" />
    </div>
  );
}

function ScrapbookMemories({
  items,
  previewMode,
  onOpenFrame,
}: {
  items: GalleryItem[];
  previewMode: boolean;
  onOpenFrame: (index: number, trigger: HTMLElement | null) => void;
}) {
  return (
    <div
      className={cn(
        "w-full overflow-y-auto rounded-xl bg-[#efe0c4] p-4 text-[#6d4a31] shadow-[inset_0_0_30px_rgba(91,57,25,0.18),0_18px_38px_rgba(0,0,0,0.35)] [scrollbar-color:#b58b57_transparent]",
        previewMode ? "mt-5 max-h-[21.8rem]" : "mt-7 max-h-[32rem] max-w-lg",
      )}
      data-journey-no-swipe
    >
      <div className="grid grid-cols-2 gap-4">
        {items.map((item, index) => (
          <button
            type="button"
            key={item.id}
            aria-label={`Enlarge scrapbook memory ${index + 1}: ${item.caption}`}
            onClick={(event) => onOpenFrame(index, event.currentTarget)}
            className={cn(
              "relative rounded-sm bg-[#fffaf0] p-2 pb-8 shadow-[0_10px_18px_rgba(71,45,22,0.24)] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/60",
              index % 4 === 0 && "-rotate-3",
              index % 4 === 1 && "rotate-2",
              index % 4 === 2 && "rotate-1",
              index % 4 === 3 && "-rotate-2",
            )}
          >
            <span className="absolute -top-2 left-1/2 h-5 w-16 -translate-x-1/2 rotate-2 bg-[#e6c887]/80 shadow-sm" />
            <img
              src={item.imageUrl}
              alt={item.alt}
              className="aspect-square w-full rounded-sm object-cover"
            />
            <span className="absolute inset-x-2 bottom-2 text-center font-serif text-[0.74rem] italic leading-tight text-[#856347]">
              {item.caption}
            </span>
            <span className="absolute -bottom-1 -right-1 text-sm">
              {index % 2 === 0 ? "🌸" : "✨"}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function FullFrameViewer({
  item,
  onClose,
  onPrevious,
  onNext,
  canPrevious,
  canNext,
}: {
  item: GalleryItem;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  canPrevious: boolean;
  canNext: boolean;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }

      if (event.key === "ArrowLeft" && canPrevious) {
        onPrevious();
      }

      if (event.key === "ArrowRight" && canNext) {
        onNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canNext, canPrevious, onClose, onNext, onPrevious]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Full frame: ${item.caption}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md"
      data-journey-no-swipe
    >
      <div className="relative w-full max-w-4xl rounded-lg border border-[#b98536]/45 bg-[#080407] p-4 text-center shadow-[0_28px_90px_rgba(0,0,0,0.75)]">
        <button
          ref={closeRef}
          type="button"
          aria-label="Close full frame"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/16 bg-black/72 text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/55"
        >
          <X aria-hidden className="h-5 w-5" />
        </button>
        <img
          src={item.imageUrl}
          alt={item.alt}
          className="mx-auto max-h-[72vh] w-full rounded-md object-contain"
        />
        <p className="mt-4 text-lg font-black text-[#ffe680]">{item.caption}</p>
        <div className="mt-4 flex justify-center gap-3">
          <RoundControl
            label="Previous full frame"
            disabled={!canPrevious}
            onClick={onPrevious}
          >
            <ArrowLeft aria-hidden className="h-4 w-4" />
          </RoundControl>
          <RoundControl label="Close full frame" onClick={onClose}>
            <Maximize2 aria-hidden className="h-4 w-4" />
          </RoundControl>
          <RoundControl label="Next full frame" disabled={!canNext} onClick={onNext}>
            <ArrowRight aria-hidden className="h-4 w-4" />
          </RoundControl>
        </div>
      </div>
    </div>
  );
}

function RoundControl({
  label,
  children,
  disabled,
  onClick,
}: {
  label: string;
  children: ReactNode;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#b98536]/60 bg-[#09060b]/72 text-[#ffe680] transition hover:border-[#ffd85a] hover:bg-[#160914] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/45 disabled:opacity-35"
    >
      {children}
    </button>
  );
}
