"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Shuffle, Sparkles } from "lucide-react";
import { motion } from "motion/react";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import { MemoryMatchGame } from "@/components/gift/journey/memory-match-game";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { PuzzleGiftSection, SlidingPuzzleSectionContent } from "@/types/gift";

const solvedTiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
const shuffledTiles = [1, 2, 3, 4, 0, 6, 7, 5, 8];

function isSolved(tiles: number[]) {
  return tiles.every((tile, index) => tile === solvedTiles[index]);
}

function isAdjacent(first: number, second: number) {
  const firstRow = Math.floor(first / 3);
  const firstCol = first % 3;
  const secondRow = Math.floor(second / 3);
  const secondCol = second % 3;

  return Math.abs(firstRow - secondRow) + Math.abs(firstCol - secondCol) === 1;
}

function tileStyle(tile: number, imageUrl: string): CSSProperties {
  const imageIndex = tile - 1;
  const row = Math.floor(imageIndex / 3);
  const col = imageIndex % 3;

  return {
    backgroundImage: `url(${imageUrl})`,
    backgroundPosition: `${col * 50}% ${row * 50}%`,
    backgroundSize: "300% 300%",
  };
}

export function PuzzleSection({
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<PuzzleGiftSection>) {
  if (section.content.gameType === "memory-match") {
    return (
      <StageFrame atmosphere="game" reducedMotion={reducedMotion} aria-labelledby={`${section.id}-title`}>
        <div id={`${section.id}-title`} className="mx-auto w-full max-w-sm">
          <MemoryMatchGame
            title={section.content.title}
            subtitle={section.content.subtitle}
            pairs={section.content.pairs}
            shuffleLabel={section.content.shuffleLabel}
            buttonLabel={section.content.buttonLabel}
            reducedMotion={reducedMotion}
            onComplete={onComplete}
            onContinue={onContinue}
          />
        </div>
      </StageFrame>
    );
  }

  return (
    <SlidingPuzzleSection
      content={section.content}
      titleId={`${section.id}-title`}
      reducedMotion={reducedMotion}
      onComplete={onComplete}
      onContinue={onContinue}
    />
  );
}

function SlidingPuzzleSection({
  content,
  titleId,
  reducedMotion,
  onComplete,
  onContinue,
}: {
  content: SlidingPuzzleSectionContent;
  titleId: string;
  reducedMotion: boolean;
} & Pick<
  GiftSectionComponentProps<PuzzleGiftSection>,
  "onComplete" | "onContinue"
>) {
  const [tiles, setTiles] = useState(shuffledTiles);
  const [moves, setMoves] = useState(0);
  const solved = isSolved(tiles);

  useEffect(() => {
    if (solved) {
      onComplete();
    }
  }, [onComplete, solved]);

  function moveTile(tileIndex: number) {
    const emptyIndex = tiles.indexOf(0);

    if (!isAdjacent(tileIndex, emptyIndex)) {
      return;
    }

    setTiles((current) => {
      const next = [...current];
      [next[tileIndex], next[emptyIndex]] = [next[emptyIndex], next[tileIndex]];
      return next;
    });
    setMoves((current) => current + 1);
  }

  function resetPuzzle() {
    setTiles(shuffledTiles);
    setMoves(0);
  }

  function solvePuzzle() {
    setTiles(solvedTiles);
    setMoves((current) => current + 1);
  }

  return (
    <StageFrame atmosphere="game" reducedMotion={reducedMotion} aria-labelledby={titleId}>
      <StageTitle id={titleId} className="sm:text-5xl">
        {content.title}
      </StageTitle>
      <StageKicker className="mt-3">
        {content.subtitle ?? "Solve the puzzle to see what's hidden!"}
      </StageKicker>

      <div className="mt-6 flex items-end justify-center gap-5">
        <div className="rounded-xl border border-[#6f411d]/80 bg-[#09060b]/72 px-7 py-5">
          <p className="text-4xl font-black text-[#ffd85a]">{moves}</p>
          <p className="mt-1 text-xs font-black uppercase tracking-[0.24em] text-[#b98536]">
            Moves
          </p>
        </div>
        <div className="rounded-xl px-3 py-2">
          <div
            aria-hidden
            className="h-16 w-16 rounded-xl border border-[#b98536]/60 bg-cover bg-center shadow-[0_12px_28px_rgba(0,0,0,0.28)]"
            style={{ backgroundImage: `url(${content.imageUrl})` }}
          />
          <p className="mt-2 text-xs font-black uppercase tracking-[0.24em] text-[#b98536]">
            Picture
          </p>
        </div>
      </div>

      <div className="relative mt-5">
        <div
          className="grid aspect-square w-[min(82vw,22rem)] grid-cols-3 gap-1.5 rounded-[1.1rem] border border-[#d59a43]/45 bg-[#0c0710]/70 p-1.5 shadow-[0_28px_70px_rgba(0,0,0,0.5)]"
          data-journey-no-swipe
        >
          {tiles.map((tile, index) =>
            tile === 0 ? (
              <span key={`empty-${index}`} className="rounded-[0.6rem] bg-black/40" />
            ) : (
              <motion.button
                layout
                key={tile}
                type="button"
                aria-label={`Move puzzle tile ${tile}`}
                className="rounded-[0.6rem] border border-black/40 bg-cover bg-no-repeat shadow-[0_6px_14px_rgba(0,0,0,0.35)] transition focus-visible:z-10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/75"
                style={tileStyle(tile, content.imageUrl)}
                whileHover={reducedMotion ? undefined : { scale: 1.035, y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                onClick={() => moveTile(index)}
              />
            ),
          )}
        </div>
        {solved ? (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[1.1rem]"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1, boxShadow: "0 0 0 2px rgba(255,216,90,0.7), 0 0 50px rgba(255,216,90,0.4)" }}
            transition={{ duration: 0.5 }}
          />
        ) : null}
      </div>

      <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <GoldButton type="button" onClick={resetPuzzle}>
          <Shuffle aria-hidden className="mr-2 h-4 w-4" />
          {content.shuffleLabel ?? "Shuffle again"}
        </GoldButton>
        <GoldButton type="button" onClick={solvePuzzle}>
          <Sparkles aria-hidden className="mr-2 h-4 w-4" />
          {content.solveLabel ?? "Solve it for me"}
        </GoldButton>
      </div>

      {solved ? (
        <GoldButton type="button" className="mt-5" onClick={onContinue}>
          {content.buttonLabel ?? "Continue"}
        </GoldButton>
      ) : null}
    </StageFrame>
  );
}
