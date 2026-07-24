"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Mic, Sparkles } from "lucide-react";
import { motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { CakeGiftSection } from "@/types/gift";

const candleSlots = ["left-edge", "left-inner", "right-inner", "right-edge"];

const celebrationSparkles = [
  ["18%", "20%", "0.18rem", 0.04],
  ["30%", "10%", "0.28rem", 0.18],
  ["44%", "18%", "0.16rem", 0.34],
  ["62%", "9%", "0.24rem", 0.12],
  ["78%", "24%", "0.18rem", 0.28],
] as const;

function formatNumber(value: number | null) {
  return value === null ? "--" : new Intl.NumberFormat("en-US").format(value);
}

function getAgeStats(birthDate: string, now: Date | null) {
  if (!now) {
    return {
      years: null,
      days: null,
      hours: null,
      minutes: null,
    };
  }

  const birth = new Date(`${birthDate}T00:00:00`);

  if (Number.isNaN(birth.getTime())) {
    return {
      years: null,
      days: null,
      hours: null,
      minutes: null,
    };
  }

  const diffMs = Math.max(now.getTime() - birth.getTime(), 0);
  const days = Math.floor(diffMs / 86_400_000);
  let years = now.getFullYear() - birth.getFullYear();
  const birthdayThisYear = new Date(
    now.getFullYear(),
    birth.getMonth(),
    birth.getDate(),
  );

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

function CandleFlame({
  index,
  reducedMotion,
}: {
  index: number;
  reducedMotion: boolean;
}) {
  return (
    <motion.span
      aria-hidden
      className="absolute -top-6 left-1/2 h-7 w-4 -translate-x-1/2 rounded-[55%_45%_52%_48%] bg-[radial-gradient(circle_at_45%_35%,#fff6bf_0,#ffd45f_36%,#f97316_70%,rgba(249,115,22,0)_100%)] shadow-[0_0_18px_rgba(255,184,55,0.75),0_0_34px_rgba(255,216,90,0.28)]"
      animate={
        reducedMotion
          ? undefined
          : {
              opacity: [0.82, 1, 0.86],
              scale: [0.92, 1.12, 0.96],
              x: [-1, 1.5, -0.5],
            }
      }
      transition={{
        duration: 1.35 + index * 0.08,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  );
}

function SmokeWisp({ index }: { index: number }) {
  return (
    <motion.span
      aria-hidden
      className="absolute -top-9 left-1/2 h-9 w-3 rounded-full bg-white/22 blur-sm"
      initial={{ opacity: 0, y: 8, x: "-50%", scale: 0.7 }}
      animate={{ opacity: [0, 0.55, 0], y: -24, scale: 1.3 }}
      transition={{ duration: 1.2, delay: index * 0.08, ease: "easeOut" }}
    />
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
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [micState, setMicState] = useState<
    "idle" | "requesting" | "listening" | "denied" | "unsupported"
  >("idle");
  const [inputLevel, setInputLevel] = useState(0);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserFrameRef = useRef<number | null>(null);
  const displayName =
    section.content.recipientDisplayName ??
    gift.recipient.nickname ??
    gift.recipient.name;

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
    window.dispatchEvent(new CustomEvent("giftstory:music-duck", {
      detail: { duck: false },
    }));
  }, []);

  useEffect(() => {
    if (candlesBlown) {
      onComplete();
    }
  }, [candlesBlown, onComplete]);

  useEffect(() => () => stopListening({ resetLevel: false }), [stopListening]);

  function blowOutCandles() {
    stopListening();
    setCandlesBlown(true);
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
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      const AudioContextCtor =
        window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;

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
      window.dispatchEvent(new CustomEvent("giftstory:music-duck", {
        detail: { duck: true },
      }));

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

  const stats = useMemo(
    () => getAgeStats(section.content.birthDate, now),
    [now, section.content.birthDate],
  );
  const candleNumbers =
    section.content.candleNumbers ?? (stats.years === null ? "" : String(stats.years));
  const metricItems = [
    ["Years", stats.years],
    ["Days", stats.days],
    ["Hours", stats.hours],
    ["Minutes", stats.minutes],
  ] as const;

  return (
    <StageFrame
      className="min-h-[calc(100svh-7rem)] py-10 sm:py-12"
      aria-labelledby={`${section.id}-title`}
    >
      <StageTitle
        id={`${section.id}-title`}
        className="max-w-5xl text-[clamp(2.25rem,8vw,4.35rem)]"
      >
        {section.content.title.replace("{name}", displayName)}
      </StageTitle>
      <StageKicker className="mt-4 max-w-2xl">
        {section.content.subtitle ?? "The world has been better since you arrived."}
      </StageKicker>

      <div className="mt-6 grid w-full max-w-4xl grid-cols-2 gap-3 px-1 sm:gap-4 lg:grid-cols-4">
        {metricItems.map(([label, value]) => (
          <div
            key={label}
            className="min-w-0 rounded-2xl border border-[#7a4d24]/55 bg-[#09060b]/52 px-3 py-4 shadow-[0_14px_36px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.06)]"
          >
            <p className="min-w-0 whitespace-nowrap text-center text-[clamp(1.7rem,7vw,3rem)] font-black leading-none text-[#ffd85a] drop-shadow-[0_0_24px_rgba(255,216,90,0.32)]">
              {formatNumber(value)}
            </p>
            <p className="mt-2 text-center text-[0.68rem] font-black uppercase tracking-[0.24em] text-[#b98536]">
              {label}
            </p>
          </div>
        ))}
      </div>

      <motion.button
        type="button"
        data-journey-no-swipe
        aria-label="Blow out the birthday candles"
        aria-pressed={candlesBlown}
        className="group relative mx-auto mt-6 h-[20rem] w-[min(84vw,23rem)] touch-manipulation rounded-[2rem] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/70"
        onClick={blowOutCandles}
        whileHover={reducedMotion || candlesBlown ? undefined : { y: -3, scale: 1.01 }}
        whileTap={reducedMotion || candlesBlown ? undefined : { scale: 0.985 }}
        animate={
          candlesBlown && !reducedMotion
            ? { y: [0, -4, 0], scale: [1, 1.012, 1] }
            : undefined
        }
        transition={{ duration: 0.38, ease: "easeOut" }}
      >
        <span
          aria-hidden
          className="absolute left-1/2 top-[4.8rem] h-44 w-44 -translate-x-1/2 rounded-full bg-[#ffd85a]/18 blur-3xl"
        />
        <span
          aria-hidden
          className="absolute bottom-5 left-1/2 h-5 w-[82%] -translate-x-1/2 rounded-full bg-[#e8edf7] shadow-[0_8px_22px_rgba(0,0,0,0.28)]"
        />
        <span
          aria-hidden
          className="absolute bottom-4 left-1/2 h-4 w-[70%] -translate-x-1/2 rounded-full bg-black/34 blur-xl"
        />

        <span
          aria-hidden
          className="absolute bottom-[3.1rem] left-1/2 h-[5.3rem] w-[76%] -translate-x-1/2 rounded-[1.35rem] border border-white/14 bg-gradient-to-b from-[#ff9fc7] via-[#f169a8] to-[#d93783] shadow-[0_24px_48px_rgba(0,0,0,0.34),inset_0_2px_0_rgba(255,255,255,0.34),inset_0_-18px_24px_rgba(115,9,58,0.24)]"
        >
          <span className="absolute left-0 top-[42%] h-[26%] w-full bg-gradient-to-r from-white/5 via-white/26 to-white/5" />
          <span className="absolute inset-x-5 bottom-4 flex justify-between">
            {[0, 1, 2, 3].map((dot) => (
              <span key={dot} className="h-2 w-2 rounded-full bg-white/75" />
            ))}
          </span>
        </span>
        <span
          aria-hidden
          className="absolute bottom-[8rem] left-1/2 h-[3.2rem] w-[63%] -translate-x-1/2 rounded-t-[1.15rem] border border-white/14 bg-gradient-to-b from-[#ffd4e7] via-[#ff91be] to-[#f061a1] shadow-[0_14px_28px_rgba(0,0,0,0.22),inset_0_2px_0_rgba(255,255,255,0.45)]"
        />
        <span
          aria-hidden
          className="absolute bottom-[10.95rem] left-1/2 h-[3.6rem] w-[48%] -translate-x-1/2 rounded-t-[1.05rem] border border-white/14 bg-gradient-to-b from-[#fff0f6] via-[#ffadd0] to-[#ff7db4] shadow-[0_14px_30px_rgba(0,0,0,0.22),inset_0_2px_0_rgba(255,255,255,0.48)]"
        />
        <span
          aria-hidden
          className="absolute bottom-[10.76rem] left-1/2 h-4 w-[54%] -translate-x-1/2 rounded-full bg-[#ffbfd8] shadow-[inset_0_2px_0_rgba(255,255,255,0.4)]"
        />

        <span
          aria-hidden
          className="absolute bottom-[13.6rem] left-1/2 z-20 flex -translate-x-1/2 items-end justify-center gap-2"
        >
          {candleSlots.slice(0, 2).map((slot, index) => (
            <span
              key={slot}
              className="relative h-14 w-3 rounded-sm bg-[repeating-linear-gradient(45deg,#fff_0,#fff_5px,#ff5c9d_5px,#ff5c9d_9px)] shadow-[0_8px_12px_rgba(0,0,0,0.18)]"
            >
              {candlesBlown ? <SmokeWisp index={index} /> : <CandleFlame index={index} reducedMotion={reducedMotion} />}
            </span>
          ))}
          {candleNumbers.split("").slice(0, 3).map((digit, index) => (
            <span
              key={`${digit}-${index}`}
              className="relative flex h-16 w-10 items-center justify-center rounded-lg border border-white/18 bg-gradient-to-b from-[#ffe1ee] to-[#ff9fc7] text-2xl font-black text-[#b31661] shadow-[0_10px_20px_rgba(0,0,0,0.18),inset_0_2px_0_rgba(255,255,255,0.42)]"
            >
              {!candlesBlown ? (
                <CandleFlame
                  index={index + 2}
                  reducedMotion={reducedMotion}
                />
              ) : (
                <SmokeWisp index={index + 2} />
              )}
              {digit}
            </span>
          ))}
          {candleSlots.slice(2).map((slot, index) => (
            <span
              key={slot}
              className="relative h-14 w-3 rounded-sm bg-[repeating-linear-gradient(45deg,#fff_0,#fff_5px,#ff5c9d_5px,#ff5c9d_9px)] shadow-[0_8px_12px_rgba(0,0,0,0.18)]"
            >
              {candlesBlown ? (
                <SmokeWisp index={index + 5} />
              ) : (
                <CandleFlame
                  index={index + 5}
                  reducedMotion={reducedMotion}
                />
              )}
            </span>
          ))}
        </span>

        {candlesBlown
          ? celebrationSparkles.map(([left, top, size, delay]) => (
              <motion.span
                key={`${left}-${top}`}
                aria-hidden
                className="absolute z-30 rounded-full bg-[#fff4a8] shadow-[0_0_18px_rgba(255,216,90,0.85)]"
                style={{ left, top, width: size, height: size }}
                initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.4 }}
                animate={{ opacity: reducedMotion ? 0.85 : [0, 1, 0], y: reducedMotion ? 0 : -28, scale: reducedMotion ? 1 : [0.5, 1.35, 0.7] }}
                transition={{ duration: 1.25, delay, ease: "easeOut" }}
              />
            ))
          : null}
      </motion.button>

      <p
        className="mt-2 min-h-11 rounded-full border border-[#6f411d]/70 bg-[#09060b]/56 px-5 py-3 text-sm font-black text-[#c99755] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
        aria-live="polite"
      >
        {candlesBlown
          ? section.content.blownMessage ?? "Make a wish."
          : section.content.tapInstruction ?? "Tap the cake to blow out the candles."}
      </p>

      {!candlesBlown ? (
        <div className="mt-4 flex w-full max-w-sm flex-col items-center gap-3">
          <GoldButton
            type="button"
            onClick={() => void startListening()}
            disabled={micState === "requesting" || micState === "listening"}
          >
            <Mic aria-hidden className="mr-2 h-4 w-4" />
            {micState === "listening"
              ? "Listening..."
              : micState === "requesting"
                ? "Requesting microphone..."
                : "Blow with microphone"}
          </GoldButton>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-white/10"
            aria-hidden={micState !== "listening"}
          >
            <span
              className="block h-full rounded-full bg-[#ffd85a] shadow-[0_0_18px_rgba(255,216,90,0.6)] transition-[width]"
              style={{ width: `${Math.round(inputLevel * 100)}%` }}
            />
          </div>
          <p className="min-h-5 text-xs font-bold text-[#b98b4a]" aria-live="polite">
            {micState === "denied"
              ? "Microphone was blocked. Tap the cake instead."
              : micState === "unsupported"
                ? "Microphone is unavailable here. Tap the cake instead."
                : micState === "listening"
                  ? "Blow steadily toward your microphone."
                  : ""}
          </p>
        </div>
      ) : null}

      {candlesBlown ? (
        <GoldButton type="button" className="mt-5" onClick={onContinue}>
          <Sparkles aria-hidden className="mr-2 h-4 w-4" />
          {section.content.buttonLabel ?? "See the memories"}
        </GoldButton>
      ) : null}
    </StageFrame>
  );
}
