"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import { GoldButton } from "@/components/gift/journey/journey-visuals";
import type { CurtainGiftSection } from "@/types/gift";

export function CurtainSection({
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<CurtainGiftSection>) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const timer = window.setTimeout(
      () => {
        onComplete();
        onContinue();
      },
      reducedMotion ? 120 : 760,
    );

    return () => window.clearTimeout(timer);
  }, [isOpen, onComplete, onContinue, reducedMotion]);

  return (
    <section
      className="relative flex min-h-svh items-center justify-center overflow-hidden text-center"
      aria-labelledby={`${section.id}-title`}
    >
      <div className="absolute inset-0 bg-[#350006]" aria-hidden />
      <motion.div
        aria-hidden
        className="absolute inset-y-0 left-0 w-1/2 border-r border-black/45 bg-[repeating-linear-gradient(90deg,#650009_0,#8f0010_12px,#b40016_25px,#650009_38px)] shadow-[inset_-40px_0_80px_rgba(0,0,0,0.42)]"
        animate={isOpen ? { x: "-92%" } : { x: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.72, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.div
        aria-hidden
        className="absolute inset-y-0 right-0 w-1/2 border-l border-black/45 bg-[repeating-linear-gradient(90deg,#650009_0,#9b0012_12px,#c9001b_25px,#650009_38px)] shadow-[inset_40px_0_80px_rgba(0,0,0,0.42)]"
        animate={isOpen ? { x: "92%" } : { x: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.72, ease: [0.16, 1, 0.3, 1] }}
      />
      <div className="relative z-10 px-4">
        <h1 id={`${section.id}-title`} className="sr-only">
          {section.content.title ?? section.title}
        </h1>
        <GoldButton
          type="button"
          className="border-white/24 bg-[#080306]/86 px-10 py-6 text-lg shadow-[0_0_40px_rgba(0,0,0,0.35)]"
          disabled={isOpen}
          onClick={() => setIsOpen(true)}
        >
          {section.content.buttonLabel ?? "Open"}
        </GoldButton>
      </div>
    </section>
  );
}
