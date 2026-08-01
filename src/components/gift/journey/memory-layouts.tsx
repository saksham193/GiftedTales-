"use client";

/* eslint-disable @next/next/no-img-element -- Builder previews can render blob: object URLs that next/image does not support. */

import type { KeyboardEvent, ReactNode, TouchEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Gift, Heart, Maximize2, Pause, Play, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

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
        "flex h-full w-full flex-col items-center text-center text-[var(--gold-pale)]",
        previewMode ? "justify-center" : "justify-start",
      )}
    >
      <h2
        className={cn(
          "font-heading font-bold leading-tight drop-shadow-[0_0_18px_rgba(216,166,78,0.32)]",
          previewMode ? "text-[1.9rem]" : "text-4xl sm:text-5xl",
        )}
      >
        {title}
      </h2>
      <Heart aria-hidden className="mt-2 h-8 w-8 fill-[var(--rose)] text-[var(--rose)]" />
      {description ? (
        <p
          className={cn(
            "mt-3 font-bold leading-6 text-[var(--muted-rose)]",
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
          onComplete={onComplete}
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
          "inline-flex items-center rounded-full border border-[var(--glass-border)] bg-[var(--glass)] font-black text-[var(--gold-pale)] shadow-[0_0_24px_rgba(216,166,78,0.12)] transition hover:border-[var(--gold-light)] hover:bg-[var(--plum-deep)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gold-light)]/55",
          previewMode ? "mt-5 px-8 py-3 text-base" : "mt-7 px-9 py-3 text-lg",
        )}
      >
        {buttonLabel}
        <Gift aria-hidden className="ml-2 h-4 w-4" />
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
  onComplete,
}: {
  items: GalleryItem[];
  hint?: string;
  reducedMotion: boolean;
  previewMode: boolean;
  onOpenFrame: (index: number, trigger: HTMLElement | null) => void;
  onComplete?: () => void;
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

  useEffect(() => {
    if (items.length > 0 && activeIndex === items.length - 1) {
      onComplete?.();
    }
  }, [activeIndex, items.length, onComplete]);

  if (!started) {
    return (
      <div
        className={cn(
          "flex w-full flex-1 flex-col items-center justify-center",
          previewMode ? "mt-5" : "mt-8 min-h-[22rem]",
        )}
        data-journey-no-swipe
      >
        <motion.div
          className="relative flex items-center justify-center"
          animate={reducedMotion ? undefined : { y: [0, -5, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <span
            aria-hidden
            className="absolute h-28 w-28 rounded-full bg-[#f4b942]/16 blur-2xl"
          />
          <CinemaCameraIcon size={previewMode ? 80 : 104} playing={false} reducedMotion={reducedMotion} />
        </motion.div>
        <button
          type="button"
          onClick={() => {
            setStarted(true);
            setPlaying(true);
          }}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#b98536]/70 bg-[#2d150e]/70 px-5 py-2.5 text-xs font-black text-[#ffe680] shadow-[0_0_20px_rgba(244,185,66,0.16)] transition hover:border-[#ffd85a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/45"
        >
          <Play aria-hidden className="h-3.5 w-3.5" />
          Start our movie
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
      <ProjectorRig playing={playing} reducedMotion={reducedMotion} compact={previewMode} />

      {activeItem ? (
        <button
          type="button"
          aria-label={`View full frame: ${activeItem.caption}`}
          className="relative mx-auto -mt-2 block w-full max-w-[27rem] overflow-hidden rounded-md border-[0.45rem] border-[#120d0d] bg-black p-2 shadow-[0_18px_42px_rgba(0,0,0,0.42),0_0_36px_rgba(244,185,66,0.14)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/55"
          onClick={(event) => onOpenFrame(activeIndex, event.currentTarget)}
          onDoubleClick={(event) => onOpenFrame(activeIndex, event.currentTarget)}
        >
          <span className="absolute right-4 top-3 z-20 rounded bg-black/70 px-2 py-1 text-[0.58rem] font-black text-[#ffe680]">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </span>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#160914]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={activeItem.id}
                src={activeItem.imageUrl}
                alt={activeItem.alt}
                className="absolute inset-0 h-full w-full object-cover"
                // Film feed: outgoing frame pulls up and out, a black
                // shutter gap flashes, then the next frame slides in from
                // below and eases to a stop — never an instant cut.
                initial={
                  reducedMotion
                    ? { opacity: 1 }
                    : { y: "38%", opacity: 0 }
                }
                animate={{
                  y: 0,
                  opacity: 1,
                  ...(reducedMotion
                    ? {}
                    : { filter: ["brightness(1)", "brightness(1.04) saturate(1.03)", "brightness(0.99)", "brightness(1)"] }),
                }}
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { y: "-30%", opacity: 0, transition: { duration: 0.16, ease: "easeIn" } }
                }
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        y: { duration: 0.42, ease: [0.16, 1, 0.3, 1], delay: 0.16 },
                        opacity: { duration: 0.22, delay: 0.16 },
                        filter: { duration: 3.6, repeat: Infinity, ease: "easeInOut" },
                      }
                }
              />
            </AnimatePresence>
            {/* the shutter gap: a quick black flash between outgoing and
                incoming frames */}
            {!reducedMotion ? (
              <motion.span
                key={`shutter-${activeItem.id}`}
                aria-hidden
                className="pointer-events-none absolute inset-0 z-10 bg-black"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 0.2, times: [0, 0.5, 1], delay: 0.1 }}
              />
            ) : null}
          </div>
          <span className="mt-2 block text-center text-sm font-black leading-tight text-white">
            {activeItem.caption}
          </span>
        </button>
      ) : null}

      <div className="mt-3 flex justify-center">
        <button
          type="button"
          onClick={(event) => onOpenFrame(activeIndex, event.currentTarget)}
          className="rounded-full border border-[#b98536]/70 bg-[#2d150e]/70 px-5 py-2 text-xs font-black text-[#ffe680] transition hover:border-[#ffd85a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/45"
        >
          View full frame
        </button>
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

      <div className="mt-4 flex items-center justify-center gap-3">
        <RoundControl
          label="Previous cinema frame"
          disabled={activeIndex === 0}
          onClick={() => go(-1)}
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
        </RoundControl>
        <RoundControl
          label={playing ? "Pause projector" : "Play projector"}
          onClick={() => setPlaying((current) => !current)}
        >
          {playing ? <Pause aria-hidden className="h-4 w-4" /> : <Play aria-hidden className="h-4 w-4" />}
        </RoundControl>
        <RoundControl
          label="Next cinema frame"
          disabled={activeIndex >= items.length - 1}
          onClick={() => go(1)}
        >
          <ArrowRight aria-hidden className="h-4 w-4" />
        </RoundControl>
      </div>

      <p className="mx-auto mt-3 max-w-sm text-center text-[0.66rem] font-bold leading-4 text-[#c99755]">
        {hint ??
          "Swipe the screen or drag the filmstrip, double-tap a frame to enlarge."}
      </p>
    </div>
  );
}

export function CinemaCameraIcon({
  size = 88,
  playing = false,
  reducedMotion = false,
  className,
}: {
  size?: number;
  playing?: boolean;
  reducedMotion?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
    >
      <defs>
        <linearGradient id="cinema-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a2a20" />
          <stop offset="55%" stopColor="#211512" />
          <stop offset="100%" stopColor="#140b0a" />
        </linearGradient>
        <linearGradient id="cinema-reel-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4d998" />
          <stop offset="50%" stopColor="#b9853f" />
          <stop offset="100%" stopColor="#7a5321" />
        </linearGradient>
        <radialGradient id="cinema-lens" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fff6d6" />
          <stop offset="45%" stopColor="#f4b942" />
          <stop offset="100%" stopColor="#7a4a12" />
        </radialGradient>
      </defs>

      {/* legs */}
      <path d="M40 100 L30 116 M60 104 L60 118 M80 100 L90 116" stroke="#5c4327" strokeWidth="3" strokeLinecap="round" />

      {/* body */}
      <rect x="24" y="58" width="72" height="38" rx="8" fill="url(#cinema-body)" stroke="#b9853f" strokeWidth="1.5" />
      <rect x="30" y="64" width="26" height="10" rx="2" fill="#0d0908" opacity="0.55" />

      {/* lens barrel */}
      <rect x="86" y="66" width="20" height="22" rx="4" fill="#241713" stroke="#b9853f" strokeWidth="1.2" />
      <circle cx="106" cy="77" r="9" fill="url(#cinema-lens)" stroke="#7a4a12" strokeWidth="1" />
      <circle cx="103" cy="74" r="2.4" fill="#fff8e2" opacity="0.85" />

      {/* reel 1 */}
      <g transform="translate(44,42)">
        <motion.g
          animate={playing && !reducedMotion ? { rotate: 360 } : undefined}
          transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
        >
          <circle r="17" fill="url(#cinema-reel-metal)" stroke="#5c4327" strokeWidth="1.5" />
          <circle r="5" fill="#241713" />
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <circle
              key={angle}
              cx={Math.cos((angle * Math.PI) / 180) * 10}
              cy={Math.sin((angle * Math.PI) / 180) * 10}
              r="3.4"
              fill="#241713"
            />
          ))}
        </motion.g>
      </g>

      {/* reel 2 */}
      <g transform="translate(78,42)">
        <motion.g
          animate={playing && !reducedMotion ? { rotate: -360 } : undefined}
          transition={{ duration: 2.7, repeat: Infinity, ease: "linear" }}
        >
          <circle r="14" fill="url(#cinema-reel-metal)" stroke="#5c4327" strokeWidth="1.5" />
          <circle r="4.2" fill="#241713" />
          {[0, 72, 144, 216, 288].map((angle) => (
            <circle
              key={angle}
              cx={Math.cos((angle * Math.PI) / 180) * 8.2}
              cy={Math.sin((angle * Math.PI) / 180) * 8.2}
              r="2.8"
              fill="#241713"
            />
          ))}
        </motion.g>
      </g>

      {/* film strip connecting the reels */}
      <rect x="52" y="38" width="26" height="7" rx="2" fill="#1a110f" stroke="#7a5321" strokeWidth="0.8" />

      {/* rec light */}
      <motion.circle
        cx="30"
        cy="62"
        r="2.6"
        fill="#ff5c5c"
        animate={playing && !reducedMotion ? { opacity: [1, 0.25, 1] } : undefined}
        transition={{ duration: 1.1, repeat: Infinity }}
      />
    </svg>
  );
}

function LightBeam({ reducedMotion }: { reducedMotion: boolean }) {
  const dustMotes = [
    ["18%", "30%", 0],
    ["34%", "62%", 0.6],
    ["52%", "22%", 1.1],
    ["66%", "50%", 1.6],
    ["44%", "78%", 2.1],
  ] as const;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 left-[26%] right-0 overflow-hidden">
      {/* stacked fanning beams, widest at the screen end */}
      {[0.85, 0.55, 0.3].map((opacity, index) => (
        <motion.div
          key={index}
          className="absolute left-0 top-1/2 origin-left -translate-y-1/2"
          style={{
            width: "100%",
            height: `${18 + index * 26}%`,
            background:
              "linear-gradient(90deg, rgba(255,224,150,0.85), rgba(255,204,120,0.28) 55%, rgba(255,204,120,0) 100%)",
            clipPath: "polygon(0% 40%, 0% 60%, 100% 100%, 100% 0%)",
            opacity,
          }}
          animate={reducedMotion ? undefined : { opacity: [opacity, opacity * 0.65, opacity] }}
          transition={{ duration: 2.4 + index * 0.4, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      {!reducedMotion
        ? dustMotes.map(([left, top, delay]) => (
            <motion.span
              key={`${left}-${top}`}
              className="absolute h-1 w-1 rounded-full bg-[#fff3d0]/70"
              style={{ left, top }}
              animate={{ x: [0, 40, 80], opacity: [0, 0.8, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, delay, ease: "linear" }}
            />
          ))
        : null}
    </div>
  );
}

function ProjectorRig({
  playing,
  reducedMotion,
  compact,
}: {
  playing: boolean;
  reducedMotion: boolean;
  compact?: boolean;
}) {
  return (
    <div className={cn("relative mx-auto w-full", compact ? "h-24" : "h-32")}>
      <LightBeam reducedMotion={reducedMotion} />
      <div className="absolute left-0 top-1/2 -translate-y-1/2">
        <CinemaCameraIcon size={compact ? 64 : 84} playing={playing} reducedMotion={reducedMotion} />
      </div>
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
            <Sparkles
              aria-hidden
              className="absolute -bottom-1 -right-1 h-4 w-4 text-[var(--rose)]"
            />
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
