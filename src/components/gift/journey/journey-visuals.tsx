"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { ArrowLeft, Music2, VolumeX } from "lucide-react";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const fireflies = [
  ["4%", "22%", "0.95", "1.8rem", "0s"],
  ["8%", "64%", "0.82", "1.35rem", "0.4s"],
  ["13%", "14%", "0.5", "1.1rem", "1.1s"],
  ["18%", "84%", "0.75", "1.9rem", "0.7s"],
  ["26%", "33%", "0.5", "1.25rem", "1.5s"],
  ["31%", "9%", "0.88", "1.65rem", "0.2s"],
  ["39%", "73%", "0.72", "1.45rem", "1.8s"],
  ["48%", "17%", "0.62", "1.2rem", "0.9s"],
  ["54%", "58%", "0.66", "1.4rem", "1.4s"],
  ["61%", "82%", "0.92", "1.75rem", "0.5s"],
  ["68%", "28%", "0.52", "1.15rem", "1.7s"],
  ["73%", "63%", "0.72", "1.5rem", "0.8s"],
  ["80%", "12%", "0.76", "1.7rem", "1.2s"],
  ["84%", "50%", "0.54", "1.2rem", "0.3s"],
  ["91%", "35%", "0.84", "1.55rem", "1.6s"],
  ["96%", "79%", "0.8", "1.8rem", "0.6s"],
] as const;

type OscillatorBundle = {
  context: AudioContext;
  gain: GainNode;
  oscillators: OscillatorNode[];
};

type AudioWindow = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

export function FireflyField({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {fireflies.map(([left, top, opacity, size, delay], index) => (
        <motion.span
          key={`${left}-${top}`}
          className="absolute rounded-full bg-[#ffe666] shadow-[0_0_18px_6px_rgba(255,216,90,0.28)]"
          style={{ left, top, opacity, width: size, height: size }}
          animate={
            reducedMotion
              ? undefined
              : {
                  opacity: [Number(opacity) * 0.45, Number(opacity), Number(opacity) * 0.55],
                  y: [0, index % 2 === 0 ? -12 : 10, 0],
                  scale: [0.72, 1, 0.78],
                }
          }
          transition={{
            duration: 4.2 + (index % 5) * 0.6,
            delay: Number.parseFloat(delay),
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff7a8]" />
        </motion.span>
      ))}
    </div>
  );
}

export function StageFrame({
  children,
  className,
  ...props
}: ComponentProps<"section"> & {
  children: ReactNode;
}) {
  return (
    <section
      {...props}
      className={cn(
        "mx-auto flex min-h-[calc(100svh-8rem)] w-full max-w-5xl flex-col items-center justify-center px-4 py-16 text-center sm:min-h-[calc(100svh-7rem)]",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function StageKicker({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-sm font-bold leading-6 text-[#d0a15e] drop-shadow-[0_0_18px_rgba(255,216,90,0.28)]",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function StageTitle({
  children,
  id,
  className,
}: {
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <h1
      id={id}
      className={cn(
        "text-balance text-4xl font-black leading-tight text-[#ffd85a] drop-shadow-[0_0_26px_rgba(255,216,90,0.32)] sm:text-5xl lg:text-6xl",
        className,
      )}
    >
      {children}
    </h1>
  );
}

export function GoldButton({
  className,
  children,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      {...props}
      className={cn(
        "min-h-12 rounded-full border border-[#b98536]/70 bg-[#09060b]/78 px-8 text-base font-extrabold text-[#ffe680] shadow-[0_0_26px_rgba(244,185,66,0.14),inset_0_1px_0_rgba(255,255,255,0.11)] transition duration-200 hover:border-[#ffd85a] hover:bg-[#160914] hover:text-[#fff2a8] focus-visible:ring-[#ffd85a]/80 disabled:opacity-45",
        className,
      )}
    >
      {children}
    </Button>
  );
}

export function HomeButton() {
  return (
    <Link
      href="/"
      aria-label="Return to GiftStory home"
      className="fixed left-[max(0.75rem,env(safe-area-inset-left))] top-[max(0.75rem,env(safe-area-inset-top))] z-30 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#b98536]/70 bg-[#09060b]/76 px-4 text-sm font-bold text-[#fff1c2] shadow-[0_0_24px_rgba(244,185,66,0.12)] backdrop-blur-md transition hover:border-[#ffd85a] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/80"
    >
      <ArrowLeft aria-hidden className="h-4 w-4" />
      Home
    </Link>
  );
}

const builtInSoundtracks = {
  dooron: [196, 246.94, 329.63],
  "soft-warm": [174.61, 220, 261.63],
  "gentle-upbeat": [261.63, 329.63, 392],
} as const;

function createAmbientAudio(audioId?: string): OscillatorBundle | null {
  const AudioContextCtor =
    window.AudioContext ?? (window as AudioWindow).webkitAudioContext;

  if (!AudioContextCtor) {
    return null;
  }

  const context = new AudioContextCtor();
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.035, context.currentTime);
  gain.connect(context.destination);

  const frequencies =
    builtInSoundtracks[audioId as keyof typeof builtInSoundtracks] ??
    builtInSoundtracks.dooron;
  const oscillators = frequencies.map((frequency, index) => {
    const oscillator = context.createOscillator();
    oscillator.type = index === 1 ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    oscillator.connect(gain);
    oscillator.start();
    return oscillator;
  });

  return { context, gain, oscillators };
}

export function MusicControl({
  audio,
}: {
  audio?: {
    audioId?: string;
    customAudioUrl?: string;
  };
}) {
  const bundleRef = useRef<OscillatorBundle | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const customAudioUrl =
    audio?.audioId === "custom" ? audio.customAudioUrl : undefined;
  const audioId = audio?.audioId;

  useEffect(() => {
    return () => {
      bundleRef.current?.oscillators.forEach((oscillator) => oscillator.stop());
      void bundleRef.current?.context.close();
      bundleRef.current = null;
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    function handleDuck(event: Event) {
      const duck =
        event instanceof CustomEvent &&
        typeof event.detail?.duck === "boolean" &&
        event.detail.duck;
      const targetVolume = duck ? 0.18 : 0.55;

      if (audioRef.current) {
        audioRef.current.volume = targetVolume;
      }

      if (bundleRef.current) {
        bundleRef.current.gain.gain.setTargetAtTime(
          duck ? 0.012 : 0.035,
          bundleRef.current.context.currentTime,
          0.08,
        );
      }
    }

    window.addEventListener("giftstory:music-duck", handleDuck);
    return () => window.removeEventListener("giftstory:music-duck", handleDuck);
  }, []);

  const stopAudio = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;

    if (bundleRef.current) {
      bundleRef.current.gain.gain.setTargetAtTime(
        0,
        bundleRef.current.context.currentTime,
        0.04,
      );
      window.setTimeout(() => {
        bundleRef.current?.oscillators.forEach((oscillator) => oscillator.stop());
        void bundleRef.current?.context.close();
        bundleRef.current = null;
      }, 120);
    }

    setIsPlaying(false);
    try {
      window.sessionStorage.setItem("giftstory:music-muted", "true");
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const startAudio = useCallback(async () => {
    if (isPlaying) {
      return;
    }

    if (customAudioUrl) {
      const element = new Audio(customAudioUrl);
      element.loop = true;
      element.volume = 0.55;
      audioRef.current = element;

      try {
        await element.play();
        setIsPlaying(true);
        setIsUnavailable(false);
      } catch {
        audioRef.current = null;
        setIsUnavailable(true);
        return;
      }

      try {
        window.sessionStorage.setItem("giftstory:music-muted", "false");
      } catch {
        // Ignore storage failures.
      }

      return;
    }

    const bundle = createAmbientAudio(audioId);

    if (!bundle) {
      setIsUnavailable(true);
      return;
    }

    bundleRef.current = bundle;

    if (bundle.context.state === "suspended") {
      await bundle.context.resume();
    }

    setIsPlaying(true);
    try {
      window.sessionStorage.setItem("giftstory:music-muted", "false");
    } catch {
      // Ignore storage failures.
    }
  }, [audioId, customAudioUrl, isPlaying]);

  useEffect(() => {
    let muted = false;

    try {
      muted = window.sessionStorage.getItem("giftstory:music-muted") === "true";
    } catch {
      muted = false;
    }

    if (muted || isPlaying) {
      return;
    }

    const startOnce = () => {
      void startAudio();
      window.removeEventListener("pointerdown", startOnce);
      window.removeEventListener("keydown", startOnce);
    };

    window.addEventListener("pointerdown", startOnce, { once: true });
    window.addEventListener("keydown", startOnce, { once: true });

    return () => {
      window.removeEventListener("pointerdown", startOnce);
      window.removeEventListener("keydown", startOnce);
    };
  }, [isPlaying, startAudio]);

  return (
    <button
      type="button"
      aria-label={
        isUnavailable
          ? "Music is unavailable"
          : isPlaying
            ? "Mute ambient music"
            : "Play soundtrack"
      }
      aria-pressed={isPlaying}
      className="fixed bottom-[max(0.9rem,env(safe-area-inset-bottom))] right-[max(0.9rem,env(safe-area-inset-right))] z-30 flex h-12 w-12 items-center justify-center rounded-full border border-[#b98536]/70 bg-[#09060b]/78 text-[#bca4ff] shadow-[0_0_24px_rgba(244,185,66,0.16)] backdrop-blur-md transition hover:border-[#ffd85a] hover:text-[#ffe680] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/80"
      onClick={() => {
        if (isPlaying) {
          stopAudio();
        } else {
          void startAudio();
        }
      }}
    >
      {isPlaying ? (
        <VolumeX aria-hidden className="h-5 w-5" />
      ) : (
        <Music2 aria-hidden className="h-5 w-5" />
      )}
    </button>
  );
}
