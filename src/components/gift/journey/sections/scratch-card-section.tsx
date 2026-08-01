"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

const REVEAL_THRESHOLD = 55;

function ScratchCanvas({
  onProgress,
  onFullyCleared,
  clearSignal,
}: {
  onProgress: (percent: number) => void;
  onFullyCleared: boolean;
  clearSignal: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const readyRef = useRef(false);

  const paintCover = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;

    if (!canvas || !container) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = container.clientWidth;
    const height = container.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";

    const image = new window.Image();
    image.src = "/gift-assets/scratch/scratch-approved.webp";
    image.onload = () => {
      const canvasRatio = width / height;
      const imageRatio = image.width / image.height;
      let drawWidth = width;
      let drawHeight = height;
      let offsetX = 0;
      let offsetY = 0;

      if (imageRatio > canvasRatio) {
        drawHeight = height;
        drawWidth = height * imageRatio;
        offsetX = (width - drawWidth) / 2;
      } else {
        drawWidth = width;
        drawHeight = width / imageRatio;
        offsetY = (height - drawHeight) / 2;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
      readyRef.current = true;
    };
  }, []);

  useEffect(() => {
    paintCover();
    const container = containerRef.current;

    if (!container || typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(() => paintCover());
    observer.observe(container);
    return () => observer.disconnect();
  }, [paintCover]);

  useEffect(() => {
    if (clearSignal > 0) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      onProgress(100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearSignal]);

  const measureProgress = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx || !readyRef.current) {
      return;
    }

    const sampleSize = 32;
    const sampled = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let transparent = 0;
    const step = Math.max(1, Math.floor(sampled.data.length / 4 / (sampleSize * sampleSize)));

    let count = 0;
    for (let index = 3; index < sampled.data.length; index += 4 * step) {
      count += 1;
      if (sampled.data[index] < 32) {
        transparent += 1;
      }
    }

    const percent = count > 0 ? Math.round((transparent / count) * 100) : 0;
    onProgress(percent);
  }, [onProgress]);

  function scratchAt(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const radius = Math.max(rect.width, rect.height) * 0.065;

    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (lastPointRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.lineWidth = radius * 2;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    lastPointRef.current = { x, y };
  }

  return (
    <div ref={containerRef} className="absolute inset-0">
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full touch-none ${onFullyCleared ? "pointer-events-none" : "cursor-pointer"}`}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          isDrawingRef.current = true;
          lastPointRef.current = null;
          scratchAt(event.clientX, event.clientY);
          measureProgress();
        }}
        onPointerMove={(event) => {
          if (!isDrawingRef.current) {
            return;
          }
          scratchAt(event.clientX, event.clientY);
        }}
        onPointerUp={() => {
          isDrawingRef.current = false;
          lastPointRef.current = null;
          measureProgress();
        }}
        onPointerCancel={() => {
          isDrawingRef.current = false;
          lastPointRef.current = null;
        }}
      />
    </div>
  );
}

export function ScratchCardSection({
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<ScratchCardGiftSection>) {
  const [progress, setProgress] = useState(reducedMotion ? 100 : 0);
  const [clearSignal, setClearSignal] = useState(0);
  const revealed = progress >= REVEAL_THRESHOLD;

  useEffect(() => {
    if (revealed) {
      onComplete();
    }
  }, [onComplete, revealed]);

  return (
    <StageFrame atmosphere="scratch" reducedMotion={reducedMotion} aria-labelledby={`${section.id}-title`}>
      <StageTitle id={`${section.id}-title`} className="sm:text-5xl">
        {section.content.title}
      </StageTitle>
      <StageKicker className="mt-3">
        {section.content.subtitle ?? "Scratch the card to reveal your surprise!"}
      </StageKicker>

      <div
        className="relative mt-7 aspect-[4/3] w-[min(88vw,26rem)] overflow-hidden rounded-2xl border border-[#d59a43]/45 bg-[var(--wine-dark)] shadow-[0_0_36px_rgba(216,166,78,0.18),0_28px_72px_rgba(0,0,0,0.48)]"
        data-journey-no-swipe
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_40%_20%,rgba(255,245,232,0.24),transparent_34%),linear-gradient(135deg,var(--wine-dark),var(--rose-dark)_46%,var(--plum-deep))] p-5 text-center">
          {section.content.imageUrl ? (
            <div
              aria-hidden
              className="absolute inset-0 bg-cover bg-center opacity-42"
              style={{ backgroundImage: `url(${section.content.imageUrl})` }}
            />
          ) : null}
          <div className="relative rounded-2xl border border-[var(--glass-border)] bg-black/34 px-4 py-3 backdrop-blur-sm">
            <h2 className="font-heading text-3xl font-bold text-[var(--gold-pale)]">
              {section.content.hiddenTitle}
            </h2>
            <p className="mt-3 max-w-xs text-sm font-bold leading-6 text-[var(--ivory)]">
              {section.content.hiddenMessage}
            </p>
          </div>
        </div>

        {!revealed || !reducedMotion ? (
          <motion.div
            animate={{ opacity: revealed ? 0 : 1 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
            style={{ pointerEvents: revealed ? "none" : "auto" }}
          >
            <ScratchCanvas
              onProgress={setProgress}
              onFullyCleared={revealed}
              clearSignal={clearSignal}
            />
          </motion.div>
        ) : null}
      </div>

      <div className="mt-5 h-1.5 w-[min(58vw,16rem)] overflow-hidden rounded-full bg-white/10">
        <motion.span
          className="block h-full rounded-full bg-[linear-gradient(90deg,#f4b942,#ffd85a)] shadow-[0_0_12px_rgba(216,166,78,0.5)]"
          animate={{ width: `${Math.min(progress, 100)}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>

      {revealed ? (
        <GoldButton type="button" className="mt-6" onClick={onContinue}>
          {section.content.buttonLabel ?? "Unlock the surprise"}
        </GoldButton>
      ) : (
        <GoldButton type="button" className="mt-6" onClick={() => setClearSignal((current) => current + 1)}>
          <Sparkles aria-hidden className="mr-2 h-4 w-4" />
          {section.content.revealLabel ?? "Reveal it"}
        </GoldButton>
      )}
    </StageFrame>
  );
}
