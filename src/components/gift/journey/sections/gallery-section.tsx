"use client";

import Image from "next/image";
import type React from "react";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Button } from "@/components/ui/button";
import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import { cn } from "@/lib/utils";
import type { GalleryGiftSection } from "@/types/gift";

export function GallerySection({
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<GalleryGiftSection>) {
  const items = section.content.items;
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(
    null,
  );

  const activeItem = items[activeIndex];
  const isFinalItem = items.length === 0 || activeIndex === items.length - 1;

  useEffect(() => {
    if (isFinalItem) {
      onComplete();
    }
  }, [isFinalItem, onComplete]);

  function goToItem(nextIndex: number) {
    const clamped = Math.min(
      Math.max(nextIndex, 0),
      Math.max(items.length - 1, 0),
    );
    setDirection(clamped >= activeIndex ? 1 : -1);
    setActiveIndex(clamped);
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLElement>) {
    if (!touchStart || items.length <= 1) {
      return;
    }

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    setTouchStart(null);

    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.3) {
      return;
    }

    if (deltaX < 0) {
      goToItem(activeIndex + 1);
    } else {
      goToItem(activeIndex - 1);
    }
  }

  return (
    <StageFrame aria-labelledby={`${section.id}-title`}>
      <StageKicker>Memory gallery</StageKicker>
      <StageTitle id={`${section.id}-title`} className="mt-3 sm:text-5xl">
        {section.content.title}
      </StageTitle>
      {section.content.description ? (
        <p className="mx-auto mt-3 max-w-xl font-semibold leading-7 text-[#c99755]">
          {section.content.description}
        </p>
      ) : null}

      <div
        className="relative mx-auto mt-7 w-full max-w-sm sm:max-w-md"
        data-journey-no-swipe
        onTouchStart={(event) => {
          const touch = event.touches[0];
          setTouchStart({ x: touch.clientX, y: touch.clientY });
        }}
        onTouchEnd={handleTouchEnd}
      >
        {activeItem ? (
          <div className="relative mx-auto h-[24rem] w-full sm:h-[28rem]">
            <div
              aria-hidden
              className="absolute left-1/2 top-8 h-[19rem] w-[17rem] -translate-x-1/2 rotate-6 rounded-sm bg-[#f7dfec] shadow-[0_28px_55px_rgba(0,0,0,0.36)] sm:h-[22rem] sm:w-[20rem]"
            />
            <div
              aria-hidden
              className="absolute left-1/2 top-6 h-[19rem] w-[17rem] -translate-x-[46%] rotate-2 rounded-sm bg-[#fff7ed] shadow-[0_28px_55px_rgba(0,0,0,0.34)] sm:h-[22rem] sm:w-[20rem]"
            />
            <AnimatePresence custom={direction} mode="wait">
              <motion.figure
                key={activeItem.id}
                className="absolute left-1/2 top-0 w-[17rem] -translate-x-1/2 rotate-[-3deg] rounded-sm bg-[#fffaf0] p-3 pb-16 text-[#5d372b] shadow-[0_28px_80px_rgba(0,0,0,0.45)] sm:w-[20rem] sm:p-4 sm:pb-20"
                custom={direction}
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, x: direction * 38, y: 8, rotate: -1 }
                }
                animate={{ opacity: 1, x: 0, y: 0, rotate: -3 }}
                exit={
                  reducedMotion
                    ? undefined
                    : { opacity: 0, x: direction * -38, y: 8, rotate: -5 }
                }
                transition={{ duration: 0.34, ease: "easeOut" }}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#150810]">
                  <Image
                    src={activeItem.imageUrl}
                    alt={activeItem.alt}
                    fill
                    sizes="(max-width: 640px) 272px, 320px"
                    className="object-cover"
                    priority={activeIndex === 0}
                  />
                </div>
                <figcaption className="absolute inset-x-4 bottom-5 text-center font-serif text-lg italic leading-snug text-[#76553e]">
                  {activeItem.caption}
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#b98536]/40 bg-[#09060b]/75 p-8 text-[#d8b87a]">
            This gallery is waiting for memories.
          </div>
        )}

        <div className="mt-3 flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label="Previous memory"
            disabled={activeIndex === 0}
            onClick={() => goToItem(activeIndex - 1)}
            className="h-11 w-11 rounded-full border-[#b98536]/60 bg-[#09060b]/72 text-[#ffe680] hover:border-[#ffd85a] hover:bg-[#160914] disabled:opacity-35"
          >
            <ArrowLeft aria-hidden />
          </Button>
          <div
            className="flex min-h-10 items-center gap-2 rounded-full px-3"
            aria-label="Memory position"
          >
            {items.map((item, index) => (
              <button
                type="button"
                key={item.id}
                aria-label={`Show memory ${index + 1}`}
                className={cn(
                  "h-2.5 w-2.5 rounded-full bg-[#7e5530] transition duration-200 hover:bg-[#f4b942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/80",
                  index === activeIndex &&
                    "bg-[#ffd85a] shadow-[0_0_16px_rgba(255,216,90,0.55)]",
                )}
                onClick={() => goToItem(index)}
              />
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label="Next memory"
            disabled={activeIndex >= items.length - 1}
            onClick={() => goToItem(activeIndex + 1)}
            className="h-11 w-11 rounded-full border-[#b98536]/60 bg-[#09060b]/72 text-[#ffe680] hover:border-[#ffd85a] hover:bg-[#160914] disabled:opacity-35"
          >
            <ArrowRight aria-hidden />
          </Button>
        </div>
      </div>

      <p className="mt-3 text-xs font-bold text-[#a9783f]">
        {section.content.hint ?? "Swipe, tap, or use the arrows"}
      </p>

      {isFinalItem ? (
        <GoldButton type="button" className="mt-7" onClick={onContinue}>
          {section.content.buttonLabel ?? "Next surprise"}
        </GoldButton>
      ) : null}
    </StageFrame>
  );
}
