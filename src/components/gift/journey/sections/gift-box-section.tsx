"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { Heart } from "lucide-react";
import { motion, useSpring } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { GiftBoxGiftSection } from "@/types/gift";

const revealSparkles = [
  ["18%", "18%", "0.22rem", 0.08],
  ["31%", "7%", "0.34rem", 0.2],
  ["48%", "14%", "0.18rem", 0.34],
  ["64%", "6%", "0.26rem", 0.14],
  ["79%", "22%", "0.2rem", 0.28],
  ["24%", "45%", "0.16rem", 0.42],
  ["72%", "48%", "0.18rem", 0.36],
] as const;

const ribbonGlints = [
  ["29%", "26%", "0.08s"],
  ["52%", "15%", "0.22s"],
  ["69%", "33%", "0.34s"],
] as const;

export function GiftBoxSection({
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<GiftBoxGiftSection>) {
  const [isOpen, setIsOpen] = useState(reducedMotion);
  const rotateX = useSpring(0, { stiffness: 180, damping: 18, mass: 0.45 });
  const rotateY = useSpring(0, { stiffness: 180, damping: 18, mass: 0.45 });
  const lift = useSpring(0, { stiffness: 180, damping: 18, mass: 0.45 });
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const pointerMovedRef = useRef(false);
  const revealWishes = useMemo(
    () =>
      (section.content.wishes ?? [])
        .map((wish) => wish.message.trim())
        .filter(Boolean)
        .slice(0, 3),
    [section.content.wishes],
  );
  const primaryWish = revealWishes[0] ?? "Made with love, just for you";

  useEffect(() => {
    if (isOpen) {
      onComplete();
    }
  }, [isOpen, onComplete]);

  function resetTilt() {
    rotateX.set(0);
    rotateY.set(0);
    lift.set(0);
    pointerStartRef.current = null;
    pointerMovedRef.current = false;
  }

  function settleTilt() {
    rotateX.set(0);
    rotateY.set(0);
    lift.set(0);
    pointerStartRef.current = null;
  }

  function updateTilt(event: PointerEvent<HTMLButtonElement>) {
    if (reducedMotion || isOpen) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    const clamp = (value: number) => Math.max(-13, Math.min(13, value));

    rotateX.set(clamp(y * -22));
    rotateY.set(clamp(x * 22));
    lift.set(-5);

    if (pointerStartRef.current) {
      const moved =
        Math.abs(event.clientX - pointerStartRef.current.x) +
        Math.abs(event.clientY - pointerStartRef.current.y);
      pointerMovedRef.current = pointerMovedRef.current || moved > 10;
    }
  }

  function openGift() {
    if (isOpen || pointerMovedRef.current) {
      pointerMovedRef.current = false;
      return;
    }

    resetTilt();
    setIsOpen(true);
  }

  return (
    <StageFrame
      className="min-h-[calc(100svh-7rem)] py-12 sm:py-14"
      aria-labelledby={`${section.id}-title`}
    >
      <StageKicker>Something special, just for you</StageKicker>
      <StageTitle
        id={`${section.id}-title`}
        className="mt-3 max-w-3xl text-[clamp(2.2rem,8vw,4rem)] sm:text-5xl"
      >
        {section.content.title}
      </StageTitle>
      {!isOpen ? (
        <p className="mx-auto mt-4 max-w-md text-pretty font-bold leading-7 text-[#c99755]">
          {section.content.instruction ?? "Tap the gift box to open it."}
        </p>
      ) : null}

      <motion.button
        type="button"
        className="group relative mx-auto mt-5 block h-[19rem] w-[min(82vw,22rem)] touch-none rounded-[2rem] [perspective:900px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/70 disabled:cursor-default sm:mt-7 sm:h-[21rem]"
        aria-label="Open the surprise gift"
        aria-pressed={isOpen}
        onClick={openGift}
        disabled={isOpen}
        data-journey-no-swipe
        onPointerDown={(event) => {
          if (reducedMotion || isOpen) {
            return;
          }

          pointerStartRef.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={updateTilt}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
          settleTilt();
        }}
        onPointerLeave={resetTilt}
        whileHover={reducedMotion || isOpen ? undefined : { y: -5, scale: 1.015 }}
        whileTap={reducedMotion || isOpen ? undefined : { scale: 0.985 }}
        animate={
          isOpen && !reducedMotion
            ? { y: [0, -7, 0], scale: [1, 1.018, 1] }
            : undefined
        }
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        style={{
          rotateX,
          rotateY,
          y: lift,
          transformStyle: "preserve-3d",
        }}
      >
        <span
          aria-hidden
          className="absolute left-1/2 top-[6.1rem] h-44 w-44 -translate-x-1/2 rounded-full bg-[#ffd85a]/0 blur-3xl transition duration-700 group-aria-pressed:bg-[#ffd85a]/45"
        />
        <motion.span
          aria-hidden
          className="absolute left-1/2 top-[5.8rem] z-10 h-32 w-56 -translate-x-1/2 rounded-full bg-[#ffd85a]/28 blur-3xl"
          animate={
            isOpen
              ? { opacity: reducedMotion ? 0.42 : [0.2, 0.68, 0.46], scale: reducedMotion ? 1 : [0.8, 1.38, 1.08] }
              : { opacity: 0.12, scale: 0.76 }
          }
          transition={{ duration: reducedMotion ? 0 : 1.05, ease: "easeOut" }}
        />
        <span
          aria-hidden
          className="absolute bottom-5 left-1/2 h-10 w-[74%] -translate-x-1/2 rounded-full bg-black/45 blur-xl"
        />

        <motion.span
          aria-hidden
          className="absolute left-1/2 top-[4.6rem] z-40 h-[4.6rem] w-[80%] -translate-x-1/2 origin-bottom rounded-[1.05rem] border border-white/18 bg-gradient-to-b from-[#ff9fc7] via-[#ec3d8d] to-[#a60d53] shadow-[0_22px_42px_rgba(0,0,0,0.42),0_0_26px_rgba(255,79,145,0.22),inset_0_3px_0_rgba(255,255,255,0.34),inset_0_-12px_18px_rgba(83,5,42,0.28)]"
          animate={
            isOpen
              ? { rotate: -18, y: -66, x: -18, scale: 1.02 }
              : { rotate: 0, y: 0, x: 0, scale: 1 }
          }
          transition={{
            type: "spring",
            stiffness: reducedMotion ? 1000 : 118,
            damping: reducedMotion ? 100 : 13,
            mass: 0.72,
          }}
        >
          <span className="absolute inset-x-3 top-2 h-px bg-white/52" />
          <span className="absolute inset-x-4 bottom-2 h-2 rounded-full bg-[#6e0837]/18 blur-sm" />
          <span className="absolute left-1/2 top-0 h-full w-[18%] -translate-x-1/2 rounded-sm bg-gradient-to-b from-[#fff7bf] via-[#e8b93e] to-[#a96d18] shadow-[inset_5px_0_8px_rgba(255,255,255,0.28),inset_-5px_0_10px_rgba(70,38,0,0.22)]" />
          <span className="absolute left-0 top-[42%] h-[20%] w-full bg-gradient-to-r from-transparent via-white/22 to-transparent" />
        </motion.span>

        <span
          aria-hidden
          className="absolute left-1/2 top-[8.15rem] z-20 h-[7.8rem] w-[70%] -translate-x-1/2 rounded-b-[1.7rem] border border-white/12 bg-gradient-to-br from-[#ff6dac] via-[#d7287d] to-[#810b42] shadow-[0_27px_58px_rgba(0,0,0,0.54),0_0_30px_rgba(255,79,145,0.18),inset_0_2px_0_rgba(255,255,255,0.24),inset_0_-18px_25px_rgba(55,2,27,0.3)]"
        >
          <span className="absolute -top-3 left-1/2 h-6 w-[108%] -translate-x-1/2 rounded-[0.95rem] border border-white/14 bg-gradient-to-b from-[#ff8abd] to-[#b31661] shadow-[0_10px_18px_rgba(0,0,0,0.24),inset_0_2px_0_rgba(255,255,255,0.26)]" />
          <span className="absolute left-1/2 top-0 h-full w-[20%] -translate-x-1/2 bg-gradient-to-b from-[#fff7bf] via-[#e8b93e] to-[#a96d18] shadow-[inset_6px_0_10px_rgba(255,255,255,0.22),inset_-6px_0_12px_rgba(65,36,0,0.26)]" />
          <span className="absolute left-0 top-[33%] h-[25%] w-full bg-gradient-to-r from-transparent via-white/18 to-transparent" />
          <span className="absolute inset-x-5 bottom-4 flex justify-between">
            {[0, 1, 2, 3].map((dot) => (
              <span key={dot} className="h-2 w-2 rounded-full bg-white/65" />
            ))}
          </span>
        </span>

        <motion.span
          aria-hidden
          className="absolute left-[33%] top-[3.2rem] z-50 h-[4.1rem] w-[5.8rem] -translate-x-1/2 -rotate-12 rounded-[62%_38%_52%_48%] border border-white/20 bg-gradient-to-br from-[#fff8c8] via-[#edc34b] to-[#b97818] shadow-[0_14px_32px_rgba(0,0,0,0.3),inset_0_3px_0_rgba(255,255,255,0.34)]"
          animate={
            isOpen
              ? { rotate: -25, y: -64, x: -20, scale: 0.98 }
              : { rotate: -12, y: 0, x: 0, scale: 1 }
          }
          transition={{
            type: "spring",
            stiffness: reducedMotion ? 1000 : 122,
            damping: reducedMotion ? 100 : 14,
          }}
        />
        <motion.span
          aria-hidden
          className="absolute right-[33%] top-[3.18rem] z-50 h-[4.1rem] w-[5.8rem] translate-x-1/2 rotate-12 rounded-[38%_62%_48%_52%] border border-white/20 bg-gradient-to-bl from-[#fff8c8] via-[#edc34b] to-[#b97818] shadow-[0_14px_32px_rgba(0,0,0,0.3),inset_0_3px_0_rgba(255,255,255,0.34)]"
          animate={
            isOpen
              ? { rotate: 25, y: -64, x: 20, scale: 0.98 }
              : { rotate: 12, y: 0, x: 0, scale: 1 }
          }
          transition={{
            type: "spring",
            stiffness: reducedMotion ? 1000 : 122,
            damping: reducedMotion ? 100 : 14,
          }}
        />
        <motion.span
          aria-hidden
          className="absolute left-1/2 top-[4.25rem] z-[55] h-12 w-12 -translate-x-1/2 rounded-full border border-white/18 bg-gradient-to-br from-[#fff9cf] via-[#edc34b] to-[#a96d18] shadow-[0_14px_28px_rgba(0,0,0,0.34),0_0_26px_rgba(255,216,90,0.22),inset_0_3px_0_rgba(255,255,255,0.34)]"
          animate={
            isOpen
              ? { y: -62, scale: reducedMotion ? 1 : [1, 1.08, 0.98] }
              : { y: 0, scale: 1 }
          }
          transition={{ duration: reducedMotion ? 0 : 0.62, ease: "easeOut" }}
        />

        {!isOpen
          ? ribbonGlints.map(([left, top, delay]) => (
              <motion.span
                key={`${left}-${top}`}
                aria-hidden
                className="absolute z-[60] h-1.5 w-8 rounded-full bg-white/65 blur-[1px]"
                style={{ left, top }}
                animate={
                  reducedMotion
                    ? undefined
                    : { opacity: [0, 0.7, 0], x: [-6, 12, 22] }
                }
                transition={{
                  duration: 2.8,
                  delay: Number.parseFloat(delay),
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))
          : null}

        {revealSparkles.map(([left, top, size, delay]) => (
          <motion.span
            key={`${left}-${top}`}
            aria-hidden
            className="absolute z-[70] rounded-full bg-[#fff4a8] shadow-[0_0_18px_rgba(255,216,90,0.9)]"
            style={{ left, top, width: size, height: size }}
            initial={false}
            animate={
              isOpen && !reducedMotion
                ? {
                    opacity: [0, 1, 0],
                    y: [26, -18, -46],
                    scale: [0.45, 1.55, 0.75],
                  }
                : { opacity: 0 }
            }
            transition={{ duration: 1.28, delay, ease: "easeOut" }}
          />
        ))}

        {isOpen ? (
          <motion.span
            aria-hidden
            className="absolute inset-0 z-[75] flex items-center justify-center text-[#ff6aa8]"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.72, y: 38 }}
            animate={{ opacity: 1, scale: 1, y: -18 }}
            transition={{ duration: reducedMotion ? 0 : 0.45, delay: reducedMotion ? 0 : 0.22 }}
          >
            <span className="absolute h-32 w-32 rounded-full bg-[#ffd85a]/28 blur-2xl" />
            <Heart className="relative h-16 w-16 fill-current drop-shadow-[0_0_22px_rgba(255,105,168,0.8)]" />
          </motion.span>
        ) : null}
      </motion.button>

      {isOpen ? (
        <motion.div
          className="mx-auto mt-2 w-full max-w-xl rounded-2xl border border-[#8b5a29]/70 bg-[#18070c]/74 px-5 py-5 shadow-[0_20px_56px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-sm sm:px-7"
          initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: reducedMotion ? 0 : 0.45, ease: "easeOut" }}
        >
          <h3 className="text-2xl font-black text-[#ffd85a] drop-shadow-[0_0_18px_rgba(255,216,90,0.22)]">
            {section.content.revealTitle ?? "For someone special"}
          </h3>
          <p className="mx-auto mt-3 max-w-md text-pretty font-semibold leading-7 text-[#d8b87a]">
            {primaryWish}
          </p>
          {revealWishes.length > 1 ? (
            <div className="mt-4 flex flex-col gap-2" aria-label="Revealed wishes">
              {revealWishes.slice(1).map((wish, index) => (
                <motion.p
                  key={wish}
                  className="rounded-full border border-[#b98536]/45 bg-[#2a0b14]/72 px-4 py-2 text-sm font-bold text-[#ffe8a6]"
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18 + index * 0.12 }}
                >
                  {wish}
                </motion.p>
              ))}
            </div>
          ) : null}
          <p className="mx-auto mt-4 max-w-md text-pretty text-sm font-semibold leading-6 text-[#b98b4a]">
            {section.content.revealMessage}
          </p>
          <GoldButton type="button" className="mt-6" onClick={onContinue}>
            {section.content.buttonLabel ?? "Continue"}
          </GoldButton>
        </motion.div>
      ) : null}
    </StageFrame>
  );
}
