"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Delete, LockKeyhole } from "lucide-react";
import { motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  StageFrame,
  StageKicker,
} from "@/components/gift/journey/journey-visuals";
import { verifyGiftPinAction } from "@/lib/gifts/pin-actions";
import type { PinGiftSection } from "@/types/gift";

const keypad = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

export function PinSection({
  gift,
  section,
  mode,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<PinGiftSection>) {
  const [entered, setEntered] = useState("");
  const [status, setStatus] = useState<
    "idle" | "checking" | "error" | "success"
  >("idle");
  const [clock, setClock] = useState("22:24");
  const unlockTimerRef = useRef<number | null>(null);
  const errorTimerRef = useRef<number | null>(null);
  const verifyingRef = useRef(false);
  const retryLockedRef = useRef(false);
  const pinLength = section.content.pinLength ?? gift.security?.pinLength ?? 4;

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Intl.DateTimeFormat(undefined, {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date()),
      );
    };

    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(
    () => () => {
      if (unlockTimerRef.current) {
        window.clearTimeout(unlockTimerRef.current);
      }

      if (errorTimerRef.current) {
        window.clearTimeout(errorTimerRef.current);
      }
    },
    [],
  );

  const dots = useMemo(
    () => Array.from({ length: pinLength }),
    [pinLength],
  );

  async function verifyEnteredPin(pin: string) {
    if (verifyingRef.current || status === "success") {
      return;
    }

    verifyingRef.current = true;
    setStatus("checking");

    const isLegacyDemoSuccess =
      gift.slug === "demo-birthday" &&
      Boolean(section.content.legacyDemoPin) &&
      pin === section.content.legacyDemoPin;
    const result = isLegacyDemoSuccess
      ? { ok: true }
      : await verifyGiftPinAction({
          giftId: gift.id,
          pin,
          context: mode.type === "draft-preview" ? "draft-preview" : "public",
        });

    verifyingRef.current = false;

    if (result.ok) {
      setStatus("success");
      onComplete();
      unlockTimerRef.current = window.setTimeout(
        onContinue,
        reducedMotion ? 120 : 580,
      );
      return;
    }

    retryLockedRef.current = true;
    setStatus("error");
    errorTimerRef.current = window.setTimeout(() => {
      retryLockedRef.current = false;
      setEntered("");
      setStatus("idle");
    }, 620);
  }

  function addDigit(digit: string) {
    if (status === "success" || status === "checking" || retryLockedRef.current) {
      return;
    }

    const next = entered.length >= pinLength ? entered : `${entered}${digit}`;

    setEntered(next);

    if (next.length !== pinLength) {
      setStatus("idle");
      return;
    }

    void verifyEnteredPin(next);
  }

  function deleteDigit() {
    if (status === "success" || status === "checking") {
      return;
    }

    setEntered((current) => current.slice(0, -1));
    setStatus("idle");
  }

  return (
    <StageFrame aria-labelledby={`${section.id}-title`}>
      <motion.div
        className="w-full max-w-sm rounded-[2rem] border border-[#6f2847]/80 bg-[#12060f]/88 px-7 py-8 shadow-[0_28px_80px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.06)]"
        animate={status === "error" && !reducedMotion ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
        transition={{ duration: 0.34 }}
        data-journey-no-swipe
        onKeyDown={(event) => {
          if (event.key === "Enter" && entered.length === pinLength) {
            event.preventDefault();
            void verifyEnteredPin(entered);
          }
        }}
      >
        <p className="text-6xl font-black leading-none text-white drop-shadow-[0_0_24px_rgba(255,255,255,0.14)]">
          {clock}
        </p>
        <StageKicker className="mt-3">{section.title}</StageKicker>
        <LockKeyhole
          aria-hidden
          className="mx-auto mt-8 h-11 w-11 text-[#ffd85a] drop-shadow-[0_0_18px_rgba(255,216,90,0.35)]"
        />
        <h1
          id={`${section.id}-title`}
          className="mt-5 text-base font-black text-[#e0b574]"
        >
          {section.content.title}
        </h1>
        {section.content.subtitle ? (
          <p className="mt-2 text-sm font-bold text-[#a9783f]">
            {section.content.subtitle}
          </p>
        ) : null}
        {section.content.showDemoPin && section.content.legacyDemoPin ? (
          <p className="mx-auto mt-4 inline-flex rounded-full border border-[#b98536]/70 px-4 py-2 text-sm font-black text-[#fff1c2]">
            Demo PIN: {section.content.legacyDemoPin}
          </p>
        ) : null}
        <div className="mt-5 flex justify-center gap-4" aria-label="PIN entry">
          {dots.map((_, index) => (
            <span
              key={index}
              className={`h-4 w-4 rounded-full border ${
                index < entered.length
                  ? "border-[#ffd85a] bg-[#ffd85a] shadow-[0_0_14px_rgba(255,216,90,0.6)]"
                  : "border-[#a24a74]"
              }`}
            />
          ))}
        </div>
        <p className="mt-4 min-h-6 text-sm font-bold text-[#ff9cc3]" aria-live="polite">
          {status === "error"
            ? "That code did not unlock it. Try again."
            : status === "checking"
              ? "Checking..."
            : status === "success"
              ? section.content.successMessage ?? "Unlocked."
              : ""}
        </p>
        <div className="mt-3 grid grid-cols-3 gap-4">
          {keypad.slice(0, 9).map((digit) => (
            <button
              key={digit}
              type="button"
              aria-label={`Enter digit ${digit}`}
              disabled={status === "checking"}
              className="h-16 rounded-full border border-white/10 bg-white/[0.08] text-2xl font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/80"
              onClick={() => addDigit(digit)}
            >
              {digit}
            </button>
          ))}
          <span aria-hidden />
          <button
            type="button"
            aria-label="Enter digit 0"
            disabled={status === "checking"}
            className="h-16 rounded-full border border-white/10 bg-white/[0.08] text-2xl font-black text-white transition hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/80"
            onClick={() => addDigit("0")}
          >
            0
          </button>
          <button
            type="button"
            aria-label="Delete last digit"
            disabled={status === "checking"}
            className="flex h-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.08] text-white transition hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/80"
            onClick={deleteDigit}
          >
            <Delete aria-hidden className="h-6 w-6" />
          </button>
        </div>
      </motion.div>
    </StageFrame>
  );
}
