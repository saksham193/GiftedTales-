"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Gift, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { GiftConfig } from "@/types/gift";

interface GiftExperienceProps {
  gift: GiftConfig;
}

export function GiftExperience({ gift }: GiftExperienceProps) {
  const [isOpened, setIsOpened] = useState(false);

  const enabledSections = useMemo(
    () =>
      gift.sections
        .filter((section) => section.enabled)
        .sort((first, second) => first.order - second.order),
    [gift.sections],
  );

  return (
    <main
      className="relative flex min-h-svh items-center justify-center overflow-hidden px-5 py-10 text-center"
      style={{
        color: gift.theme.text,
        background: `
          radial-gradient(circle at top, ${gift.theme.primary}33, transparent 42%),
          radial-gradient(circle at bottom right, ${gift.theme.secondary}22, transparent 38%),
          ${gift.theme.background}
        `,
      }}
    >
      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 18 }).map((_, index) => (
          <motion.span
            key={index}
            className="absolute h-1.5 w-1.5 rounded-full bg-white/70"
            initial={{
              x: `${(index * 23) % 100}vw`,
              y: `${(index * 37) % 100}vh`,
              opacity: 0.2,
            }}
            animate={{
              y: [null, "-12vh"],
              opacity: [0.2, 0.9, 0.2],
              scale: [1, 1.7, 1],
            }}
            transition={{
              duration: 3 + (index % 4),
              repeat: Infinity,
              delay: index * 0.12,
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {!isOpened ? (
          <motion.section
            key="closed"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative z-10 flex w-full max-w-md flex-col items-center"
          >
            <motion.div
              animate={{
                y: [0, -10, 0],
                rotate: [-2, 2, -2],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="mb-8 flex h-28 w-28 items-center justify-center rounded-3xl border border-white/20 bg-white/10 shadow-2xl backdrop-blur"
            >
              <Gift className="h-14 w-14" />
            </motion.div>

            <p className="mb-3 text-sm font-medium uppercase tracking-[0.3em] text-white/70">
              Someone made this for you
            </p>

            <h1 className="text-balance text-4xl font-semibold sm:text-5xl">
              A surprise awaits{" "}
              <span style={{ color: gift.theme.secondary }}>
                {gift.recipient.nickname ?? gift.recipient.name}
              </span>
            </h1>

            <p className="mt-5 max-w-sm text-pretty leading-7 text-white/70">
              {gift.introMessage}
            </p>

            <Button
              size="lg"
              onClick={() => setIsOpened(true)}
              className="mt-8 rounded-full px-8"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              {gift.sections.find((section) => section.type === "opening")
                ?.content.ctaLabel ?? "Open your surprise"}
            </Button>
          </motion.section>
        ) : (
          <motion.section
            key="opened"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative z-10 w-full max-w-xl rounded-3xl border border-white/15 bg-white/10 p-7 shadow-2xl backdrop-blur-xl sm:p-10"
          >
            <Sparkles className="mx-auto mb-5 h-10 w-10" />

            <p className="text-sm uppercase tracking-[0.3em] text-white/60">
              Happy birthday
            </p>

            <h2 className="mt-3 text-4xl font-semibold sm:text-6xl">
              {gift.recipient.name}
            </h2>

            <p className="mx-auto mt-5 max-w-md leading-7 text-white/75">
              This is the foundation of your personalized gift experience.
              Every stage below will later become an interactive memory.
            </p>

            <div className="mt-8 grid gap-3 text-left sm:grid-cols-2">
              {enabledSections.map((section) => (
                <div
                  key={section.id}
                  className="rounded-2xl border border-white/10 bg-black/10 p-4"
                >
                  <p className="text-xs uppercase tracking-wider text-white/50">
                    Stage {section.order}
                  </p>
                  <p className="mt-1 font-medium">{section.title}</p>
                </div>
              ))}
            </div>

            <Button
              variant="secondary"
              className="mt-8 rounded-full"
              onClick={() => setIsOpened(false)}
            >
              Replay opening
            </Button>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
