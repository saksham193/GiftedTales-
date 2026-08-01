"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Mic, RotateCcw, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { AnimatedCake, type CandleFlamePhase } from "@/components/gift/graphics/animated-cake";
import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import { GoldButton, StageFrame } from "@/components/gift/journey/journey-visuals";
import { getCakeFlavor } from "@/lib/gifts/design/cake-flavors";
import type { CakeGiftSection } from "@/types/gift";

function formatNumber(value: number | null) {
  return value === null ? "--" : new Intl.NumberFormat("en-US").format(value);
}

function getAgeStats(birthDate: string, now: Date | null) {
  if (!now) {
    return { years: null, days: null, hours: null, minutes: null };
  }

  const birth = new Date(`${birthDate}T00:00:00`);

  if (Number.isNaN(birth.getTime())) {
    return { years: null, days: null, hours: null, minutes: null };
  }

  const diffMs = Math.max(now.getTime() - birth.getTime(), 0);
  const days = Math.floor(diffMs / 86_400_000);
  let years = now.getFullYear() - birth.getFullYear();
  const birthdayThisYear = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());

  if (now < birthdayThisYear) {
    years -= 1;
  }

  return {
    years: Math.max(years, 0),
    days,
    hours: Math.floor(diffMs / 3_600_000),
    minutes: Math.floor(diffMs / 60_000),
  };
}

function getCakeDisplayTitle(title: string, displayName: string) {
  return title.replace("{name}", displayName);
}

const confettiPalette = ["#ff9ec4", "#ffd85a", "#ff6f9c", "#c9a3ff", "#8ff3d6", "#ffb15c"];
const confettiPieces = Array.from({ length: 26 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  delay: (index % 13) * 0.09,
  duration: 2.4 + (index % 5) * 0.28,
  rotate: index % 2 === 0 ? 340 : -340,
  color: confettiPalette[index % confettiPalette.length],
  size: 6 + (index % 4) * 2,
}));

function PartyPoppers({ reducedMotion }: { reducedMotion: boolean }) {
  if (reducedMotion) {
    return null;
  }

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]">
      {confettiPieces.map((piece) => (
        <motion.span
          key={piece.id}
          className="absolute top-0 block rounded-[2px]"
          style={{
            left: piece.left,
            width: piece.size,
            height: piece.size * 2.2,
            backgroundColor: piece.color,
          }}
          initial={{ y: "-10%", opacity: 0, rotate: 0 }}
          animate={{ y: "115%", opacity: [0, 1, 1, 0], rotate: piece.rotate }}
          transition={{ duration: piece.duration, delay: piece.delay, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}

export function CakeSceneView({
  title,
  subtitle,
  phase,
  wobbleKey,
  inputLevel,
  micState,
  tapInstruction,
  blownMessage,
  buttonLabel,
  statsLabel,
  years,
  days,
  hours,
  minutes,
  cakeId,
  ageDigits,
  reducedMotion,
  titleId,
  onCakeClick,
  onMicClick,
  onRelight,
  onContinue,
}: {
  title: string;
  subtitle?: string;
  phase: CandleFlamePhase;
  wobbleKey: number;
  inputLevel: number;
  micState: "idle" | "requesting" | "listening" | "denied" | "unsupported";
  tapInstruction?: string;
  blownMessage: string;
  buttonLabel?: string;
  statsLabel?: string;
  years: number | null;
  days: number | null;
  hours: number | null;
  minutes: number | null;
  cakeId?: string;
  ageDigits: string[];
  reducedMotion: boolean;
  titleId?: string;
  onCakeClick?: () => void;
  onMicClick?: () => void;
  onRelight?: () => void;
  onContinue?: () => void;
}) {
  const candlesBlown = phase === "blown";
  const isInteractive = phase === "lit";
  const flavor = getCakeFlavor(cakeId);
  const statChips =
    years !== null
      ? [
          [formatNumber(years), "Years"],
          [formatNumber(days), "Days"],
          [formatNumber(hours), "Hours"],
          [formatNumber(minutes), "Minutes"],
        ]
      : [];

  return (
    <StageFrame atmosphere="cake" reducedMotion={reducedMotion} className="py-6 sm:py-8" aria-labelledby={titleId}>
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-1.5 text-center">
        <h1
          id={titleId}
          className="text-balance font-heading text-[clamp(1.9rem,5.6vw,3.1rem)] font-bold leading-[1.05] text-[var(--gold-pale)] drop-shadow-[0_0_22px_rgba(216,166,78,0.28)]"
        >
          {title}
        </h1>
        {subtitle ? (
          <p className="text-pretty font-heading text-[clamp(1rem,2.2vw,1.4rem)] font-semibold text-[#ff9cc3]">
            {subtitle}
          </p>
        ) : null}
        {statsLabel ? <p className="sr-only">Birthday age: {statsLabel}.</p> : null}
        {statChips.length ? (
          <div aria-hidden className="mt-2 grid grid-cols-4 gap-2 sm:gap-4">
            {statChips.map(([value, label]) => (
              <div key={label} className="flex flex-col items-center">
                <span className="font-heading text-[clamp(1rem,3vw,1.6rem)] font-extrabold text-[var(--gold-light)] drop-shadow-[0_0_14px_rgba(216,166,78,0.35)]">
                  {value}
                </span>
                <span className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[var(--parchment-light)]/75 sm:text-xs">
                  {label}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <motion.button
        type="button"
        data-journey-no-swipe
        aria-label={candlesBlown ? "Birthday candles are blown out" : "Tap the cake to blow out the candles"}
        aria-pressed={candlesBlown}
        className="group relative mx-auto mt-6 flex aspect-[4/3] w-[min(94vw,32rem)] touch-manipulation items-center justify-center overflow-hidden rounded-[1.6rem] border border-[#d59a43]/35 bg-[radial-gradient(circle_at_50%_38%,rgba(80,20,45,0.5),rgba(10,4,10,0.86)_72%)] shadow-[0_30px_70px_rgba(0,0,0,0.48),0_0_40px_rgba(255,110,160,0.1)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gold-light)]/70 sm:mt-7"
        onClick={onCakeClick}
        whileHover={reducedMotion || !isInteractive ? undefined : { y: -3, scale: 1.007 }}
        whileTap={reducedMotion || !isInteractive ? undefined : { scale: 0.985 }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-[8%] bottom-[8%] h-4 rounded-[50%] bg-black/40 blur-md"
        />
        <AnimatedCake
          flavor={flavor}
          ageDigits={ageDigits}
          phase={phase}
          wobbleKey={wobbleKey}
          inputLevel={inputLevel}
          reducedMotion={reducedMotion}
          className="h-[86%] w-[74%]"
        />
        {/* Only after the smoke has cleared does the celebration fire —
            keeps the extinguish -> smoke -> confetti beats feeling real. */}
        <AnimatePresence>
          {candlesBlown ? <PartyPoppers key="poppers" reducedMotion={reducedMotion} /> : null}
        </AnimatePresence>
      </motion.button>

      {candlesBlown ? (
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="mx-auto mt-5 max-w-md text-pretty font-heading text-[clamp(1.05rem,2.4vw,1.5rem)] font-semibold text-[var(--parchment-light)]"
        >
          {blownMessage}
        </motion.p>
      ) : null}

      <div className="mx-auto mt-6 flex w-full max-w-md flex-col items-center gap-3">
        {!candlesBlown ? (
          <>
            <p className="text-pretty text-center font-heading text-[clamp(1rem,2.3vw,1.3rem)] font-bold text-[var(--gold-pale)]">
              {tapInstruction ?? "Tap the cake to blow the candles 🎂"}
            </p>
            <button
              type="button"
              data-journey-no-swipe
              onClick={onMicClick}
              disabled={micState === "requesting" || micState === "listening"}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#d59a43]/60 bg-[linear-gradient(180deg,rgba(39,15,24,0.9),rgba(10,6,10,0.92))] px-6 py-3 text-sm font-bold text-[var(--gold-pale)] shadow-[0_14px_34px_rgba(0,0,0,0.32),0_0_22px_rgba(216,166,78,0.16)] transition hover:border-[var(--gold-light)] disabled:opacity-60"
            >
              <Mic aria-hidden className="h-4 w-4" />
              {micState === "listening" ? "Listening for your breath..." : "Blow with your breath"}
            </button>
            {micState === "listening" ? (
              <div className="h-1.5 w-full max-w-[14rem] overflow-hidden rounded-full bg-white/10">
                <span
                  className="block h-full rounded-full bg-[var(--gold-light)] shadow-[0_0_14px_rgba(216,166,78,0.6)] transition-[width]"
                  style={{ width: `${Math.round(inputLevel * 100)}%` }}
                />
              </div>
            ) : null}
            <p className="text-xs font-bold text-[#b98b4a]" aria-live="polite">
              {micState === "denied"
                ? "Microphone was blocked — tap the cake instead."
                : micState === "unsupported"
                  ? "Microphone unavailable here — tap the cake instead."
                  : "Blow out the candles to continue ✨"}
            </p>
          </>
        ) : (
          <>
            <button
              type="button"
              data-journey-no-swipe
              onClick={onRelight}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#d59a43]/60 bg-[linear-gradient(180deg,rgba(39,15,24,0.9),rgba(10,6,10,0.92))] px-6 py-3 text-sm font-bold text-[var(--gold-pale)] shadow-[0_14px_34px_rgba(0,0,0,0.32),0_0_22px_rgba(216,166,78,0.16)] transition hover:border-[var(--gold-light)]"
            >
              <RotateCcw aria-hidden className="h-4 w-4" />
              Relight the candles
            </button>
            <p className="font-heading text-[clamp(1.05rem,2.4vw,1.4rem)] font-bold text-[var(--gold-pale)]">
              Make a wish… 🌠
            </p>
            <GoldButton type="button" className="gap-3 px-10 text-lg" onClick={onContinue}>
              {buttonLabel ?? "See Our Memories 🌸"}
              <Sparkles aria-hidden className="h-4 w-4" />
            </GoldButton>
          </>
        )}
      </div>
    </StageFrame>
  );
}

export function CakeSection({
  gift,
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<CakeGiftSection>) {
  const [now, setNow] = useState<Date | null>(null);
  const [phase, setPhase] = useState<CandleFlamePhase>("lit");
  const [wobbleKey, setWobbleKey] = useState(0);
  const [micState, setMicState] = useState<"idle" | "requesting" | "listening" | "denied" | "unsupported">("idle");
  const [inputLevel, setInputLevel] = useState(0);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserFrameRef = useRef<number | null>(null);
  const phaseTimersRef = useRef<number[]>([]);
  const displayName = section.content.recipientDisplayName ?? gift.recipient.nickname ?? gift.recipient.name;
  const candlesBlown = phase === "blown";

  useEffect(() => {
    const timer = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const stopListening = useCallback((options: { resetLevel?: boolean } = {}) => {
    if (analyserFrameRef.current) {
      window.cancelAnimationFrame(analyserFrameRef.current);
      analyserFrameRef.current = null;
    }

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (audioContextRef.current) {
      void audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (options.resetLevel !== false) {
      setInputLevel(0);
    }

    window.dispatchEvent(new CustomEvent("giftstory:music-duck", { detail: { duck: false } }));
  }, []);

  useEffect(() => {
    if (phase === "blown") {
      onComplete();
    }
  }, [phase, onComplete]);

  useEffect(
    () => () => {
      stopListening({ resetLevel: false });
      phaseTimersRef.current.forEach((id) => window.clearTimeout(id));
      phaseTimersRef.current = [];
    },
    [stopListening],
  );

  function blowOutCandles() {
    if (phase !== "lit") {
      return;
    }

    stopListening();
    setWobbleKey((key) => key + 1);

    if (reducedMotion) {
      setPhase("blown");
      return;
    }

    // Phase A: extinguish (flame collapses through orange, then dark)
    setPhase("extinguishing");
    const smokeTimer = window.setTimeout(() => {
      // Phase B: a delicate wisp of smoke curls up from each wick
      setPhase("smoking");
      const blownTimer = window.setTimeout(() => {
        // Phase C: only now does the celebration/confetti get to trigger
        setPhase("blown");
      }, 950);
      phaseTimersRef.current.push(blownTimer);
    }, 420);
    phaseTimersRef.current.push(smokeTimer);
  }

  function relightCandles() {
    phaseTimersRef.current.forEach((id) => window.clearTimeout(id));
    phaseTimersRef.current = [];
    setMicState("idle");
    setPhase("lit");
  }

  async function startListening() {
    if (candlesBlown || micState === "requesting" || micState === "listening") {
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicState("unsupported");
      return;
    }

    setMicState("requesting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      const AudioContextCtor =
        window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

      if (!AudioContextCtor) {
        stream.getTracks().forEach((track) => track.stop());
        setMicState("unsupported");
        return;
      }

      const audioContext = new AudioContextCtor();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      const samples = new Uint8Array(analyser.fftSize);
      let strongFrames = 0;

      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.58;
      source.connect(analyser);
      streamRef.current = stream;
      audioContextRef.current = audioContext;
      setMicState("listening");
      window.dispatchEvent(new CustomEvent("giftstory:music-duck", { detail: { duck: true } }));

      const tick = () => {
        analyser.getByteTimeDomainData(samples);

        let sum = 0;

        for (let index = 0; index < samples.length; index += 1) {
          const centered = (samples[index] - 128) / 128;
          sum += centered * centered;
        }

        const rms = Math.sqrt(sum / samples.length);
        const level = Math.min(1, rms * 4.6);
        setInputLevel(level);
        strongFrames = level > 0.62 ? strongFrames + 1 : Math.max(0, strongFrames - 1);

        if (strongFrames >= 5) {
          blowOutCandles();
          return;
        }

        analyserFrameRef.current = window.requestAnimationFrame(tick);
      };

      analyserFrameRef.current = window.requestAnimationFrame(tick);
    } catch {
      stopListening();
      setMicState("denied");
    }
  }

  const stats = useMemo(() => getAgeStats(section.content.birthDate, now), [now, section.content.birthDate]);
  const statsLabel =
    stats.years === null
      ? undefined
      : `${formatNumber(stats.years)} years, ${formatNumber(stats.days)} days, ${formatNumber(stats.hours)} hours, ${formatNumber(stats.minutes)} minutes`;
  const blownMessage = section.content.blownMessage ?? "Your wish is always special to me 💕";
  const heading = getCakeDisplayTitle(section.content.title, displayName);
  const subtitle = section.content.subtitle ?? "The World Has Been Better Since ❤️";
  const ageDigits = useMemo(() => {
    const explicit = section.content.candleNumbers?.trim();
    if (explicit) {
      return explicit.split("");
    }

    return stats.years !== null ? String(stats.years).split("") : ["2", "0"];
  }, [section.content.candleNumbers, stats.years]);

  return (
    <CakeSceneView
      title={heading}
      subtitle={subtitle}
      phase={phase}
      wobbleKey={wobbleKey}
      inputLevel={inputLevel}
      micState={micState}
      tapInstruction={section.content.tapInstruction}
      blownMessage={blownMessage}
      buttonLabel={section.content.buttonLabel}
      statsLabel={statsLabel}
      years={stats.years}
      days={stats.days}
      hours={stats.hours}
      minutes={stats.minutes}
      cakeId={section.content.cakeId}
      ageDigits={ageDigits}
      reducedMotion={reducedMotion}
      titleId={`${section.id}-title`}
      onCakeClick={blowOutCandles}
      onMicClick={() => void startListening()}
      onRelight={relightCandles}
      onContinue={onContinue}
    />
  );
}
