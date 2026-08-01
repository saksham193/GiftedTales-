"use client";

import { useEffect, useMemo, useState } from "react";
import { Heart, MailOpen, RotateCcw } from "lucide-react";
import { motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { LetterGiftSection } from "@/types/gift";

export function LetterSection({
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<LetterGiftSection>) {
  const [isOpen, setIsOpen] = useState(reducedMotion);
  const [visibleParagraphs, setVisibleParagraphs] = useState(
    reducedMotion ? section.content.paragraphs.length : 0,
  );

  const paragraphs = useMemo(
    () => section.content.paragraphs,
    [section.content.paragraphs],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    onComplete();

    if (visibleParagraphs >= paragraphs.length) {
      return;
    }

    const timer = window.setTimeout(() => {
      setVisibleParagraphs((current) => Math.min(current + 1, paragraphs.length));
    }, 620);

    return () => window.clearTimeout(timer);
  }, [isOpen, onComplete, paragraphs.length, visibleParagraphs]);

  function showFullLetter() {
    setVisibleParagraphs(paragraphs.length);
  }

  return (
    <StageFrame atmosphere="letter" reducedMotion={reducedMotion} aria-labelledby={`${section.id}-title`}>
      <StageKicker>For your eyes</StageKicker>
      <StageTitle id={`${section.id}-title`} className="mt-3 sm:text-5xl">
        {section.content.title}
      </StageTitle>

      {!isOpen ? (
        <motion.div
          className="relative mx-auto mt-8 w-full max-w-sm"
          animate={reducedMotion ? undefined : { y: [0, -7, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <button
            type="button"
            data-journey-no-swipe
            className="group relative block h-48 w-full overflow-hidden rounded-xl bg-[var(--parchment)] text-left shadow-[0_28px_70px_rgba(0,0,0,0.45)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gold-light)]/70"
            onClick={() => setIsOpen(true)}
          >
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-28 bg-[#fff8e8] [clip-path:polygon(0_0,100%_0,50%_100%)]"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-28 bg-[#d8a35b] [clip-path:polygon(0_100%,100%_100%,50%_0)]"
            />
            <span
              aria-hidden
              className="absolute left-1/2 top-[4.7rem] flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#ff5ca2] to-[#b31661] text-white shadow-[0_10px_25px_rgba(0,0,0,0.28)]"
            >
              <Heart aria-hidden className="h-6 w-6 fill-current" />
            </span>
            <span className="sr-only">
              {section.content.envelopeLabel ?? "Open the letter"}
            </span>
          </button>
          <p className="mt-4 text-sm font-bold text-[var(--muted-rose)]">
            Tap to open the note
          </p>
          <GoldButton
            type="button"
            className="mt-5"
            onClick={() => setIsOpen(true)}
          >
            <MailOpen aria-hidden className="mr-2 h-4 w-4" />
            {section.content.envelopeLabel ?? "Open the letter"}
          </GoldButton>
        </motion.div>
      ) : (
        <motion.div
          className="relative mx-auto mt-7 max-h-[58svh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--glass-border)] bg-[linear-gradient(135deg,var(--parchment-light),var(--parchment))] p-6 text-left text-[#4b251d] shadow-[0_28px_80px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.35)] sm:p-8"
          initial={reducedMotion ? false : { opacity: 0, y: 18, rotateX: -3 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.38, ease: "easeOut" }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(#f8de9b_1px,transparent_1px)] [background-size:100%_2rem]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,216,90,0.1),transparent_30%)]"
          />
          <div className="relative font-serif">
            {section.content.salutation ? (
              <p className="text-2xl italic text-[#5a2a22]">
                {section.content.salutation}
              </p>
            ) : null}
            <div className="mt-5 space-y-5 text-[1.02rem] leading-8">
              {paragraphs
                .slice(0, reducedMotion ? paragraphs.length : visibleParagraphs)
                .map((paragraph) => (
                  <motion.p
                    key={paragraph}
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28 }}
                  >
                    {paragraph}
                  </motion.p>
                ))}
            </div>
            <p className="mt-7 text-xl italic text-[#5a2a22]">
              {section.content.signature}
            </p>
          </div>
        </motion.div>
      )}

      {isOpen ? (
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {!reducedMotion && visibleParagraphs < paragraphs.length ? (
            <GoldButton type="button" variant="outline" onClick={showFullLetter}>
              <RotateCcw aria-hidden className="mr-2 h-4 w-4" />
              {section.content.showFullLetterLabel ?? "Show full letter"}
            </GoldButton>
          ) : null}
          <GoldButton type="button" onClick={onContinue}>
            Continue
          </GoldButton>
        </div>
      ) : null}
    </StageFrame>
  );
}
