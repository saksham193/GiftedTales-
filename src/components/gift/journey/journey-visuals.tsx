"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { ArrowLeft, Music2, VolumeX } from "lucide-react";

import { AmbientParticles } from "@/components/gift/design/ambient-particles";
import { PremiumButton } from "@/components/gift/design/premium-button";
import { SceneKicker, SceneTitle } from "@/components/gift/design/scene-heading";
import type { SceneAtmosphere } from "@/lib/gifts/design/scene-atmospheres";
import { cn } from "@/lib/utils";

type OscillatorBundle = {
  context: AudioContext;
  gain: GainNode;
  oscillators: OscillatorNode[];
};

type AudioWindow = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

export function StageFrame({
  children,
  className,
  atmosphere,
  reducedMotion = false,
  ...props
}: ComponentProps<"section"> & {
  children: ReactNode;
  atmosphere?: SceneAtmosphere;
  reducedMotion?: boolean;
}) {
  return (
    <section
      {...props}
      className={cn(
        "gift-stage-frame relative isolate mx-auto flex w-full max-w-[88rem] flex-col items-center justify-center overflow-hidden rounded-[1.65rem] border border-[#d99645]/55 bg-[radial-gradient(circle_at_50%_38%,rgba(255,224,162,0.11),transparent_24%),radial-gradient(circle_at_50%_88%,rgba(217,79,130,0.16),transparent_36%),linear-gradient(180deg,rgba(10,6,12,0.86),rgba(19,7,14,0.91)_52%,rgba(48,10,24,0.88))] px-4 py-9 text-center font-sans shadow-[0_28px_90px_rgba(0,0,0,0.44),0_0_0_1px_rgba(255,236,188,0.04),inset_0_1px_0_rgba(255,245,232,0.11),inset_0_0_70px_rgba(255,133,177,0.045)] backdrop-blur-[2px] sm:rounded-[2rem] sm:px-8 sm:py-12 lg:px-12",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_18%_22%,rgba(240,200,117,0.14),transparent_18%),radial-gradient(circle_at_84%_18%,rgba(245,139,178,0.13),transparent_18%),radial-gradient(circle_at_78%_78%,rgba(216,166,78,0.1),transparent_20%)]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[1px] z-0 rounded-[inherit] border border-white/[0.045]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] bg-[linear-gradient(120deg,rgba(255,245,232,0.12),transparent_24%,transparent_74%,rgba(255,105,168,0.08))]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-5 top-0 z-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,224,162,0.68),rgba(255,111,168,0.42),transparent)]"
      />
      {atmosphere ? (
        <AmbientParticles atmosphere={atmosphere} reducedMotion={reducedMotion} />
      ) : null}
      <div className="relative z-10 flex w-full flex-col items-center">
        {children}
      </div>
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
  return <SceneKicker className={className}>{children}</SceneKicker>;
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
    <SceneTitle
      id={id}
      className={className}
    >
      {children}
    </SceneTitle>
  );
}

export function GoldButton({
  className,
  children,
  ...props
}: ComponentProps<typeof PremiumButton>) {
  return (
    <PremiumButton {...props} className={className}>
      {children}
    </PremiumButton>
  );
}

export function HomeButton() {
  return (
    <Link
      href="/"
      aria-label="Return to Gifted Tales home"
      className="fixed left-[max(0.75rem,env(safe-area-inset-left))] top-[max(0.75rem,env(safe-area-inset-top))] z-30 inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-4 font-sans text-sm font-bold text-[var(--ivory)] shadow-[0_0_24px_rgba(216,166,78,0.12)] backdrop-blur-md transition hover:border-[var(--gold-light)] hover:text-[var(--gold-pale)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-light)]/80"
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
  const [hasStarted, setHasStarted] = useState(false);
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
        setHasStarted(true);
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
    setHasStarted(true);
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

  const controlLabel = isUnavailable
    ? "Music unavailable"
    : isPlaying
      ? "Pause background music"
      : hasStarted
        ? "Play background music"
        : "Start background music";

  return (
    <button
      type="button"
      aria-label={controlLabel}
      aria-pressed={isPlaying}
      title={controlLabel}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full border border-[#b98536]/70 bg-[#09060b]/82 text-[var(--gold-pale)] shadow-[0_0_26px_rgba(216,166,78,0.2),0_16px_42px_rgba(0,0,0,0.34)] backdrop-blur-md transition hover:border-[var(--gold-light)] hover:text-[var(--ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-light)]/80"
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
