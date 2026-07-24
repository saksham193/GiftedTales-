"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { ScratchCardGiftSection } from "@/types/gift";

export function ScratchCardSection({
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<ScratchCardGiftSection>) {
  const [progress, setProgress] = useState(reducedMotion ? 100 : 0);
  const [isScratching, setIsScratching] = useState(false);
  const revealed = progress >= 100;

  useEffect(() => {
    if (revealed) {
      onComplete();
    }
  }, [onComplete, revealed]);

  function scratch(amount = 9) {
    setProgress((current) => Math.min(current + amount, 100));
  }

  return (
    <StageFrame aria-labelledby={`${section.id}-title`}>
      <StageTitle id={`${section.id}-title`} className="sm:text-5xl">
        {section.content.title}
      </StageTitle>
      <StageKicker className="mt-3">
        {section.content.subtitle ?? "Scratch the golden card to reveal it."}
      </StageKicker>

      <div
        className="relative mt-7 aspect-[1.56/1] w-[min(82vw,24rem)] overflow-hidden rounded-2xl border border-[#b98536]/60 bg-[#151020] shadow-[0_0_32px_rgba(109,213,255,0.22),0_28px_72px_rgba(0,0,0,0.45)]"
        data-journey-no-swipe
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setIsScratching(true);
          scratch(18);
        }}
        onPointerMove={() => {
          if (isScratching) {
            scratch();
          }
        }}
        onPointerUp={() => setIsScratching(false)}
        onPointerCancel={() => setIsScratching(false)}
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_40%_20%,rgba(255,255,255,0.24),transparent_34%),linear-gradient(135deg,#14235e,#463ba0_42%,#102338)] p-5 text-center">
          {section.content.imageUrl ? (
            <div
              aria-hidden
              className="absolute inset-0 bg-cover bg-center opacity-42"
              style={{ backgroundImage: `url(${section.content.imageUrl})` }}
            />
          ) : null}
          <div className="relative rounded-2xl bg-black/34 px-4 py-3 backdrop-blur-sm">
            <h2 className="text-3xl font-black text-white">
              {section.content.hiddenTitle}
            </h2>
            <p className="mt-3 max-w-xs text-sm font-bold leading-6 text-[#dbeafe]">
              {section.content.hiddenMessage}
            </p>
          </div>
        </div>
        <motion.div
          aria-hidden={revealed}
          className="absolute inset-0 flex flex-col items-center justify-center bg-[repeating-linear-gradient(60deg,rgba(255,255,255,0.12)_0,rgba(255,255,255,0.12)_8px,transparent_8px,transparent_28px),linear-gradient(135deg,#f6c34f,#ea2fa6_52%,#5ea8ff)] p-5 text-center text-white"
          style={{ opacity: Math.max(0, 1 - progress / 100) }}
        >
          <p className="text-2xl font-black drop-shadow">
            {section.content.coverTitle ?? "Scratch here"}
          </p>
          <p className="mt-2 text-sm font-bold">
            {section.content.coverHint ?? "Drag across the card"}
          </p>
        </motion.div>
      </div>
      <div className="mt-5 h-1.5 w-[min(58vw,16rem)] rounded-full bg-white/10">
        <span
          className="block h-full rounded-full bg-[#b98536]"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>

      {revealed ? (
        <GoldButton type="button" className="mt-6" onClick={onContinue}>
          {section.content.buttonLabel ?? "Unlock the surprise"}
        </GoldButton>
      ) : (
        <GoldButton type="button" className="mt-6" onClick={() => scratch(100)}>
          <Sparkles aria-hidden className="mr-2 h-4 w-4" />
          {section.content.revealLabel ?? "Reveal it"}
        </GoldButton>
      )}
    </StageFrame>
  );
}
