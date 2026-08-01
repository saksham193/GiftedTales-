"use client";

import { motion } from "motion/react";

import type { CakeFlavor } from "@/lib/gifts/design/cake-flavors";
import { cn } from "@/lib/utils";

const sparklePositions = [
  ["18%", "38%"],
  ["82%", "34%"],
  ["30%", "58%"],
  ["70%", "60%"],
  ["50%", "30%"],
] as const;

export type CandleFlamePhase = "lit" | "extinguishing" | "smoking" | "blown";

function Flame({
  index,
  phase,
  inputLevel,
  reducedMotion,
}: {
  index: number;
  phase: CandleFlamePhase;
  inputLevel: number;
  reducedMotion: boolean;
}) {
  // Phase B: the extinguish — flame collapses from yellow through a brief
  // orange ember before going dark, instead of cutting instantly.
  if (phase === "extinguishing") {
    return (
      <motion.span
        aria-hidden
        className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-[55%_45%_52%_48%]"
        style={{ width: 9, height: 15 }}
        initial={{
          opacity: 1,
          scaleY: 1,
          background:
            "radial-gradient(circle at 45% 35%, #fff7c6 0, #ffd45f 38%, #ff8a24 74%, rgba(249,115,22,0) 100%)",
        }}
        animate={
          reducedMotion
            ? { opacity: 0 }
            : {
                opacity: [1, 0.9, 0],
                scaleY: [1, 0.7, 0.15],
                scaleX: [1, 0.6, 0.2],
                y: [0, 2, 5],
              }
        }
        transition={{ duration: reducedMotion ? 0.15 : 0.42, ease: "easeIn" }}
      />
    );
  }

  // Phase C: a delicate wisp of smoke curling up from the wick, fading
  // out — only after this clears does confetti get a chance to fire.
  if (phase === "smoking" || phase === "blown") {
    if (phase === "blown") {
      return null;
    }

    return (
      <motion.span
        aria-hidden
        className="absolute -top-4 left-1/2 h-9 w-2 -translate-x-1/2 rounded-full bg-gradient-to-t from-white/50 via-white/25 to-transparent blur-[1.5px]"
        initial={{ opacity: 0, y: 0, scaleY: 0.5, x: 0 }}
        animate={{
          opacity: [0, 0.6, 0],
          y: -26,
          scaleY: [0.5, 1.6, 1.9],
          x: [0, index % 2 === 0 ? 4 : -4, index % 2 === 0 ? -2 : 2],
        }}
        transition={{ duration: 1, delay: index * 0.06, ease: "easeOut" }}
      />
    );
  }

  return (
    <motion.span
      aria-hidden
      className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-[55%_45%_52%_48%] bg-[radial-gradient(circle_at_45%_35%,#fff7c6_0,#ffd45f_38%,#ff8a24_74%,rgba(249,115,22,0)_100%)] shadow-[0_0_14px_rgba(255,184,55,0.85)]"
      style={{ width: 9, height: 15 }}
      animate={
        reducedMotion
          ? undefined
          : {
              // subtle continuous flicker: random-feeling scale/opacity jitter
              opacity: [0.85, 1, 0.78, 0.95, 0.82],
              scaleY: [0.9 + inputLevel * 0.1, 1.16 + inputLevel * 0.3, 0.88, 1.05, 0.94],
              x: [-1, 1.3, -0.6, 0.8, -1],
            }
      }
      transition={{ duration: 1 + index * 0.08, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function CandleDigit({
  digit,
  flavor,
  phase,
  inputLevel,
  reducedMotion,
  compact,
}: {
  digit: string;
  flavor: CakeFlavor;
  phase: CandleFlamePhase;
  inputLevel: number;
  reducedMotion: boolean;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "relative flex items-center justify-center rounded-md font-black shadow-[0_2px_4px_rgba(0,0,0,0.25)]",
        compact ? "h-7 w-5 text-xs" : "h-10 w-7 text-lg sm:h-12 sm:w-8 sm:text-xl",
      )}
      style={{ backgroundColor: flavor.accent, color: flavor.text }}
    >
      <Flame index={digit.charCodeAt(0)} phase={phase} inputLevel={inputLevel} reducedMotion={reducedMotion} />
      {digit}
    </span>
  );
}

export function AnimatedCake({
  flavor,
  ageDigits,
  phase,
  inputLevel = 0,
  reducedMotion,
  compact = false,
  wobbleKey = 0,
  className,
}: {
  flavor: CakeFlavor;
  ageDigits: string[];
  phase: CandleFlamePhase;
  inputLevel?: number;
  reducedMotion: boolean;
  compact?: boolean;
  /** Bump this on every tap to retrigger the jelly wobble animation. */
  wobbleKey?: number;
  className?: string;
}) {
  const showSprinkles = flavor.id === "rainbow" || flavor.id === "classic-pink";
  const lit = phase === "lit";

  return (
    <motion.div
      className={cn("relative mx-auto select-none", className)}
      key={wobbleKey}
      // A soft jelly compress-and-spring-back for tactile feedback,
      // instead of a static block reacting only to opacity/scale text.
      initial={reducedMotion || wobbleKey === 0 ? false : { scaleY: 0.94, scaleX: 1.04, y: 6 }}
      animate={{ scaleY: 1, scaleX: 1, y: 0 }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 340, damping: 11, mass: 0.6 }
      }
      style={{ transformOrigin: "bottom center" }}
    >
      {/* Ambient warm glow behind the cake */}
      <motion.span
        aria-hidden
        className="absolute left-1/2 top-[28%] h-[60%] w-[70%] -translate-x-1/2 rounded-full blur-2xl"
        style={{ backgroundColor: `${flavor.frosting}33` }}
        animate={
          reducedMotion
            ? undefined
            : { opacity: lit ? [0.5, 0.75, 0.5] : [0.3, 0.42, 0.3] }
        }
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Plate shadow */}
      <span
        aria-hidden
        className="absolute inset-x-[6%] bottom-[3%] h-[7%] rounded-[50%] bg-black/35 blur-[2px]"
      />
      {/* Plate */}
      <span className="absolute inset-x-[10%] bottom-[5%] h-[6%] rounded-full bg-[linear-gradient(180deg,#f4f0e8,#cfc7b8)] shadow-[0_2px_6px_rgba(0,0,0,0.3)]" />

      {/* Bottom tier */}
      <span
        className="absolute inset-x-[16%] bottom-[10%] h-[30%] rounded-[0.6rem] shadow-[inset_0_-10px_16px_rgba(0,0,0,0.22),inset_0_3px_0_rgba(255,255,255,0.22)]"
        style={{
          background: `linear-gradient(180deg, ${flavor.base}, color-mix(in srgb, ${flavor.base} 70%, black))`,
        }}
      >
        {/* piping dots */}
        <span className="absolute inset-x-3 bottom-[22%] flex justify-between">
          {[0, 1, 2, 3, 4].map((dot) => (
            <span
              key={dot}
              className="h-1.5 w-1.5 rounded-full opacity-80"
              style={{ backgroundColor: flavor.accent }}
            />
          ))}
        </span>
      </span>

      {/* Middle tier with drip frosting */}
      <span
        className="absolute inset-x-[26%] bottom-[36%] h-[22%] rounded-t-[0.5rem]"
        style={{
          background: `linear-gradient(180deg, ${flavor.frosting}, color-mix(in srgb, ${flavor.frosting} 82%, ${flavor.base}))`,
        }}
      >
        {/* drip blobs along the bottom edge */}
        <span
          aria-hidden
          className="absolute inset-x-0 -bottom-2 flex justify-around"
        >
          {[0, 1, 2, 3].map((drip) => (
            <span
              key={drip}
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: flavor.frosting }}
            />
          ))}
        </span>
        {showSprinkles
          ? sparklePositions.map(([left, top], index) => (
              <span
                key={`${left}-${top}`}
                aria-hidden
                className="absolute h-1 w-1.5 rounded-full"
                style={{
                  left,
                  top,
                  backgroundColor: ["#ff5b99", "#7dd3fc", "#ffd85a", "#a78bfa"][index % 4],
                  transform: `rotate(${index * 37}deg)`,
                }}
              />
            ))
          : null}
      </span>

      {/* Top tier */}
      <span
        className="absolute inset-x-[35%] bottom-[54%] h-[16%] rounded-t-md"
        style={{
          background: `linear-gradient(180deg, ${flavor.frosting}, color-mix(in srgb, ${flavor.frosting} 88%, ${flavor.base}))`,
        }}
      />

      {/* Candles */}
      <span className="absolute left-1/2 bottom-[68%] flex -translate-x-1/2 items-end gap-1.5">
        <span
          aria-hidden
          className="h-7 w-2 rounded-sm bg-[repeating-linear-gradient(45deg,#fff_0,#fff_4px,#ff5c9d_4px,#ff5c9d_8px)]"
        />
        {ageDigits.map((digit, index) => (
          <CandleDigit
            key={`${digit}-${index}`}
            digit={digit}
            flavor={flavor}
            phase={phase}
            inputLevel={inputLevel}
            reducedMotion={reducedMotion}
            compact={compact}
          />
        ))}
        <span
          aria-hidden
          className="h-7 w-2 rounded-sm bg-[repeating-linear-gradient(45deg,#fff_0,#fff_4px,#ff5c9d_4px,#ff5c9d_8px)]"
        />
      </span>
    </motion.div>
  );
}
