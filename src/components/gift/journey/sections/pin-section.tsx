"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Delete, LockKeyhole, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import { StageFrame } from "@/components/gift/journey/journey-visuals";
import type { PinLockState } from "@/lib/gifts/design/opening-visual-states";
import { verifyGiftPinAction } from "@/lib/gifts/pin-actions";
import type { PinGiftSection } from "@/types/gift";

const keypad = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

/** Small live clock readout, purely decorative — mirrors the approved reference art. */
function useLiveClock() {
  const [label, setLabel] = useState("");

  useEffect(() => {
    function update() {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setLabel(`${hours}:${minutes}`);
    }

    update();
    const timer = window.setInterval(update, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  return label;
}

function KeypadButton({
  digit,
  disabled,
  onPress,
  ariaLabel,
  children,
}: {
  digit?: string;
  disabled?: boolean;
  onPress: () => void;
  ariaLabel: string;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.9, y: 1 }}
      transition={{ duration: 0.12, ease: "easeOut" }}
      className="relative flex h-14 items-center justify-center rounded-2xl border border-[#caa15a]/30 bg-[linear-gradient(180deg,rgba(38,20,30,0.72),rgba(10,6,10,0.78))] font-heading text-2xl font-bold text-[#f4e3c1] shadow-[0_10px_22px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,245,232,0.08)] transition-colors duration-150 hover:border-[var(--gold-light)]/70 hover:bg-[linear-gradient(180deg,rgba(58,24,38,0.82),rgba(16,9,16,0.86))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-light)]/70 disabled:opacity-35 sm:h-16 sm:text-3xl"
      onClick={onPress}
    >
      {children}
      {digit ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-150 active:opacity-100"
        />
      ) : null}
    </motion.button>
  );
}

export function PinSceneView({
  title,
  subtitle,
  hint,
  entered,
  pinLength,
  state,
  successMessage,
  demoPin,
  reducedMotion,
  titleId,
  onDigit,
  onDelete,
  onSubmit,
}: {
  title: string;
  subtitle: string;
  hint?: string;
  entered: string;
  pinLength: number;
  state: PinLockState;
  successMessage?: string;
  demoPin?: string;
  reducedMotion: boolean;
  titleId?: string;
  onDigit?: (digit: string) => void;
  onDelete?: () => void;
  onSubmit?: () => void;
}) {
  const dots = useMemo(() => Array.from({ length: pinLength }), [pinLength]);
  const isBusy = state === "verifying";
  const isUnlocked = state === "unlocked";
  const isIncorrect = state === "incorrect";
  const clock = useLiveClock();

  const dotToneClass = isUnlocked
    ? "border-[#7fe8c9] bg-[linear-gradient(180deg,#8ff3d6,#1f8a68)] shadow-[0_0_16px_rgba(83,232,183,0.65)]"
    : "border-[#ffd895] bg-[linear-gradient(180deg,#ff98b8,#bc315f)] shadow-[0_0_16px_rgba(255,116,161,0.55)]";

  return (
    <StageFrame
      atmosphere="unlock"
      reducedMotion={reducedMotion}
      className="py-8 sm:py-10"
      aria-labelledby={titleId}
    >
      <motion.div
        className="relative mx-auto w-[min(90vw,23rem)]"
        animate={isIncorrect && !reducedMotion ? { x: [0, -9, 9, -6, 6, 0] } : undefined}
        transition={{ duration: 0.34 }}
        data-journey-no-swipe
        onKeyDown={(event) => {
          if (event.key === "Enter" && entered.length === pinLength) {
            event.preventDefault();
            onSubmit?.();
          }
        }}
      >
        <span
          aria-hidden
          className="absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d8a64e]/14 blur-3xl"
        />

        <motion.div
          layout
          className="relative overflow-hidden rounded-[1.9rem] border border-[#c6913f]/45 bg-[linear-gradient(165deg,rgba(35,15,24,0.92),rgba(9,5,10,0.95)_58%,rgba(28,8,17,0.94))] px-6 py-8 text-center shadow-[0_30px_70px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,245,232,0.08)] sm:px-8 sm:py-9"
          animate={
            isUnlocked && !reducedMotion
              ? { boxShadow: "0 0 0 1px rgba(127,232,201,0.4), 0 30px 80px rgba(31,138,104,0.35)" }
              : undefined
          }
          transition={{ duration: 0.5 }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,224,162,0.55),transparent)]"
          />

          {clock ? (
            <p
              aria-hidden
              className="font-heading text-[clamp(2.4rem,9vw,3.1rem)] font-bold leading-none text-[#fbeedb] drop-shadow-[0_0_20px_rgba(255,224,162,0.2)]"
            >
              {clock}
            </p>
          ) : null}

          <h1
            id={titleId}
            className="mt-2 text-pretty font-sans text-sm font-bold tracking-wide text-[var(--gold-pale)]/85"
          >
            {title}
          </h1>

          <div className="mt-6 flex justify-center">
            <motion.span
              className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#d8a64e]/50 bg-[linear-gradient(180deg,rgba(59,29,15,0.6),rgba(20,10,8,0.7))] text-[var(--gold-light)] shadow-[inset_0_1px_0_rgba(255,245,232,0.14)]"
              animate={
                isUnlocked && !reducedMotion
                  ? { scale: [1, 1.16, 1], rotate: [0, -6, 0] }
                  : isBusy && !reducedMotion
                    ? { opacity: [1, 0.6, 1] }
                    : undefined
              }
              transition={{ duration: isUnlocked ? 0.5 : 1.1, repeat: isBusy ? Infinity : 0 }}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isUnlocked ? (
                  <motion.span
                    key="unlocked"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-[#7fe8c9] drop-shadow-[0_0_16px_rgba(127,232,201,0.6)]"
                  >
                    <ShieldCheck aria-hidden className="h-7 w-7" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="locked"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <LockKeyhole aria-hidden className="h-7 w-7" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.span>
          </div>

          <p className="mt-4 min-h-6 text-pretty font-sans text-[0.95rem] font-bold text-[#f6c9dd]">
            {isUnlocked ? successMessage ?? "Welcome! Opening..." : hint ?? subtitle}
          </p>

          {demoPin && !isUnlocked ? (
            <p className="mx-auto mt-3 inline-flex rounded-full border border-[#b98536]/70 bg-black/20 px-4 py-1.5 text-xs font-black tracking-wide text-[#fff1c2]">
              Demo PIN: {demoPin}
            </p>
          ) : null}

          <div className="mt-6 flex justify-center gap-4" aria-label="PIN entry">
            {dots.map((_, index) => (
              <motion.span
                key={index}
                className={`h-4 w-4 rounded-full border transition-colors duration-200 ${
                  index < entered.length || isUnlocked
                    ? dotToneClass
                    : "border-[#db5d8b]/70 bg-[#7b2344]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                }`}
                animate={
                  index < entered.length && !reducedMotion && !isUnlocked
                    ? { scale: [0.75, 1.18, 1] }
                    : isUnlocked && !reducedMotion
                      ? { scale: [1, 1.22, 1] }
                      : undefined
                }
                transition={{ duration: 0.24, delay: isUnlocked ? index * 0.06 : 0 }}
              />
            ))}
          </div>

          {!isUnlocked ? (
            <>
              <p className="mt-3 min-h-5 text-xs font-bold text-[#ff9cc3]" aria-live="polite">
                {isIncorrect
                  ? "That code did not unlock it. Try again."
                  : isBusy
                    ? "Checking..."
                    : ""}
              </p>

              <div className="mx-auto mt-5 grid w-full grid-cols-3 gap-2.5 sm:gap-3">
                {keypad.slice(0, 9).map((digit) => (
                  <KeypadButton
                    key={digit}
                    digit={digit}
                    disabled={isBusy}
                    ariaLabel={`Enter digit ${digit}`}
                    onPress={() => onDigit?.(digit)}
                  >
                    {digit}
                  </KeypadButton>
                ))}
                <span aria-hidden />
                <KeypadButton
                  digit="0"
                  disabled={isBusy}
                  ariaLabel="Enter digit 0"
                  onPress={() => onDigit?.("0")}
                >
                  0
                </KeypadButton>
                <KeypadButton disabled={isBusy} ariaLabel="Delete last digit" onPress={() => onDelete?.()}>
                  <Delete aria-hidden className="h-5 w-5" />
                </KeypadButton>
              </div>
            </>
          ) : null}
        </motion.div>
      </motion.div>
    </StageFrame>
  );
}

/** The bridging loading scene shown right after a correct PIN, before the next stage mounts. */
function PinLoadingBridge({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <StageFrame atmosphere="unlock" reducedMotion={reducedMotion} className="py-8 sm:py-10">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="flex items-center gap-2" aria-hidden>
          {[0, 1, 2].map((index) => (
            <motion.span
              key={index}
              className="h-2.5 w-2.5 rounded-full bg-[var(--gold-light)] shadow-[0_0_10px_rgba(216,166,78,0.6)]"
              animate={
                reducedMotion
                  ? undefined
                  : { y: [0, -7, 0], opacity: [0.5, 1, 0.5] }
              }
              transition={{
                duration: 0.9,
                repeat: Infinity,
                delay: index * 0.15,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
        <p className="font-sans text-sm font-bold tracking-wide text-[var(--gold-pale)]/85">
          Loading something special...
        </p>
      </motion.div>
    </StageFrame>
  );
}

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
  const [phase, setPhase] = useState<"form" | "loading">("form");
  const unlockTimerRef = useRef<number | null>(null);
  const loadingTimerRef = useRef<number | null>(null);
  const errorTimerRef = useRef<number | null>(null);
  const verifyingRef = useRef(false);
  const retryLockedRef = useRef(false);
  const pinLength = section.content.pinLength ?? gift.security?.pinLength ?? 4;
  const subtitle = section.content.subtitle ?? "Enter the secret code to continue";
  const hint = section.content.pinHint ?? gift.security?.pinHint;

  useEffect(
    () => () => {
      if (unlockTimerRef.current) {
        window.clearTimeout(unlockTimerRef.current);
      }

      if (loadingTimerRef.current) {
        window.clearTimeout(loadingTimerRef.current);
      }

      if (errorTimerRef.current) {
        window.clearTimeout(errorTimerRef.current);
      }
    },
    [],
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
      // Brief "unlocked" hold inside the card (matches the approved reference),
      // then swap to the loading bridge, then hand off to the next stage.
      unlockTimerRef.current = window.setTimeout(
        () => {
          setPhase("loading");
          loadingTimerRef.current = window.setTimeout(
            onContinue,
            reducedMotion ? 60 : 950,
          );
        },
        reducedMotion ? 40 : 650,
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

  if (phase === "loading") {
    return <PinLoadingBridge reducedMotion={reducedMotion} />;
  }

  return (
    <PinSceneView
      title={section.content.title}
      subtitle={subtitle}
      hint={hint}
      entered={entered}
      pinLength={pinLength}
      state={
        status === "success"
          ? "unlocked"
          : status === "checking"
            ? "verifying"
            : status === "error"
              ? "incorrect"
              : entered
                ? "typing"
                : "locked"
      }
      successMessage={section.content.successMessage}
      demoPin={
        section.content.showDemoPin ? section.content.legacyDemoPin : undefined
      }
      reducedMotion={reducedMotion}
      titleId={`${section.id}-title`}
      onDigit={addDigit}
      onDelete={deleteDigit}
      onSubmit={() => void verifyEnteredPin(entered)}
    />
  );
}
