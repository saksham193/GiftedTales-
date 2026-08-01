"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Gift, Heart, Shuffle, Sparkles } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import type { MemoryMatchPair } from "@/types/gift";

const defaultPairs: MemoryMatchPair[] = [
  { id: "spark", label: "Spark", symbol: "spark" },
  { id: "heart", label: "Heart", symbol: "heart" },
  { id: "gift", label: "Gift", symbol: "gift" },
];

interface MemoryMatchCard {
  id: string;
  pairId: string;
  label: string;
  symbol: string;
}

interface MemoryMatchGameProps {
  title?: string;
  subtitle?: string;
  pairs?: MemoryMatchPair[];
  shuffleLabel?: string;
  buttonLabel?: string;
  reducedMotion: boolean;
  previewMode?: boolean;
  autoCompletePreview?: boolean;
  onComplete?: () => void;
  onContinue?: () => void;
}

function normalizePairs(pairs?: MemoryMatchPair[]) {
  const source = pairs && pairs.length >= 3 ? pairs.slice(0, 3) : defaultPairs;

  return source.map((pair, index) => ({
    ...pair,
    id: pair.id || `pair-${index + 1}`,
    label: pair.label || `Pair ${index + 1}`,
    symbol: pair.symbol || defaultPairs[index]?.symbol || "spark",
  }));
}

function MemoryCardSymbol({ symbol, label }: { symbol: string; label: string }) {
  const normalized = symbol.toLowerCase();

  if (normalized.includes("heart")) {
    return <Heart aria-hidden className="h-9 w-9 fill-current" />;
  }

  if (normalized.includes("gift")) {
    return <Gift aria-hidden className="h-9 w-9" />;
  }

  if (normalized.includes("spark") || normalized.includes("star")) {
    return <Sparkles aria-hidden className="h-9 w-9" />;
  }

  return (
    <span aria-hidden className="font-heading text-3xl font-bold">
      {label.slice(0, 1).toUpperCase()}
    </span>
  );
}

function createDeck(pairs?: MemoryMatchPair[]): MemoryMatchCard[] {
  return normalizePairs(pairs).flatMap((pair) => [
    {
      id: `${pair.id}-a`,
      pairId: pair.id,
      label: pair.label,
      symbol: pair.symbol,
    },
    {
      id: `${pair.id}-b`,
      pairId: pair.id,
      label: pair.label,
      symbol: pair.symbol,
    },
  ]);
}

function shuffleDeck(deck: MemoryMatchCard[]) {
  const next = [...deck];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [next[index], next[target]] = [next[target], next[index]];
  }

  return next;
}

export function MemoryMatchGame({
  title = "Memory Match",
  subtitle = "Find all the matching pairs",
  pairs,
  shuffleLabel = "Shuffle Again",
  buttonLabel = "One Last Surprise",
  reducedMotion,
  previewMode = false,
  autoCompletePreview = false,
  onComplete,
  onContinue,
}: MemoryMatchGameProps) {
  const baseDeck = useMemo(() => createDeck(pairs), [pairs]);
  const pairIds = useMemo(
    () => normalizePairs(pairs).map((pair) => pair.id),
    [pairs],
  );
  const [deck, setDeck] = useState(() => shuffleDeck(baseDeck));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>(
    autoCompletePreview ? pairIds : [],
  );
  const [moves, setMoves] = useState(autoCompletePreview ? 8 : 0);
  const [isResolving, setIsResolving] = useState(false);
  const completed = matchedPairIds.length === pairIds.length;
  const completedRef = useRef(false);

  useEffect(() => {
    if (completed && !completedRef.current) {
      completedRef.current = true;
      onComplete?.();
    }

    if (!completed) {
      completedRef.current = false;
    }
  }, [completed, onComplete]);

  function resetGame() {
    setDeck(shuffleDeck(baseDeck));
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMoves(0);
    setIsResolving(false);
  }

  function flipCard(card: MemoryMatchCard) {
    if (
      isResolving ||
      matchedPairIds.includes(card.pairId) ||
      flippedIds.includes(card.id) ||
      flippedIds.length >= 2
    ) {
      return;
    }

    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length !== 2) {
      return;
    }

    const [firstCard, secondCard] = nextFlipped
      .map((id) => deck.find((candidate) => candidate.id === id))
      .filter((candidate): candidate is MemoryMatchCard => Boolean(candidate));

    setMoves((current) => current + 1);

    if (firstCard.pairId === secondCard.pairId) {
      setMatchedPairIds((current) =>
        current.includes(firstCard.pairId)
          ? current
          : [...current, firstCard.pairId],
      );
      setFlippedIds([]);
      return;
    }

    setIsResolving(true);
    window.setTimeout(() => {
      setFlippedIds([]);
      setIsResolving(false);
    }, reducedMotion ? 360 : 760);
  }

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center text-center text-[#ffe66f]",
        previewMode ? "justify-center" : "justify-start",
      )}
      data-journey-no-swipe
    >
      <h2
        className={cn(
          "font-black leading-tight drop-shadow-[0_0_20px_rgba(255,216,90,0.55)]",
          previewMode ? "text-[1.85rem]" : "text-4xl sm:text-5xl",
        )}
      >
        {title}
      </h2>
      <Sparkles aria-hidden className="mt-2 h-8 w-8 text-[var(--rose-light)]" />
      <p className="mt-5 text-sm font-black leading-5 text-[#d7b26a]">
        {subtitle}
      </p>

      <div
        className={cn(
          "mt-6 grid grid-cols-3 gap-3",
          previewMode ? "w-full" : "w-[min(86vw,24rem)]",
        )}
      >
        {deck.map((card) => {
          const isMatched = matchedPairIds.includes(card.pairId);
          const isFlipped = isMatched || flippedIds.includes(card.id);

          return (
            <button
              key={card.id}
              type="button"
              aria-label={
                isMatched
                  ? `Matched ${card.label}`
                  : isFlipped
                    ? `${card.label} card face up`
                    : `Flip ${card.label} card`
              }
              aria-pressed={isFlipped}
              disabled={isResolving || isMatched}
              onClick={() => flipCard(card)}
              className={cn(
                "relative aspect-[0.72] rounded-lg border-2 text-3xl font-black shadow-[0_14px_28px_rgba(0,0,0,0.28)] transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gold-light)]/65",
                isFlipped
                  ? "border-[var(--gold-light)] bg-[#12080b] text-[var(--gold-pale)]"
                  : "border-[var(--glass-border)] bg-gradient-to-br from-[var(--rose)] to-[var(--rose-dark)] text-[var(--ivory)]",
                isMatched &&
                  "border-[var(--gold-light)] shadow-[0_0_0_2px_rgba(240,200,117,0.24),0_0_24px_rgba(216,166,78,0.22)]",
                !reducedMotion && "duration-200 hover:-translate-y-0.5",
              )}
            >
              <span className="sr-only">
                {isMatched ? "Matched. " : ""}
                {isFlipped ? card.label : "Hidden card"}
              </span>
              {isFlipped ? (
                <motion.span
                  aria-hidden
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex h-full items-center justify-center"
                >
                  <MemoryCardSymbol symbol={card.symbol} label={card.label} />
                </motion.span>
              ) : (
                <span aria-hidden className="flex h-full items-center justify-center">
                  <Gift className="h-8 w-8" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex w-full items-center justify-between gap-3">
        <p className="min-w-fit text-sm font-black text-[#d7b26a]">
          <span aria-live="polite">{moves}</span> moves
        </p>
        <button
          type="button"
          onClick={resetGame}
          className="inline-flex items-center rounded-full border border-[#b98536]/65 bg-[#2d150e]/72 px-4 py-2 text-xs font-black text-[#ffe680] transition hover:border-[#ffd85a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/45"
        >
          <Shuffle aria-hidden className="mr-2 h-3.5 w-3.5" />
          {shuffleLabel}
        </button>
      </div>

      <div className="mt-4 min-h-7" aria-live="polite">
        {completed ? (
          <p className="font-black text-[var(--gold-pale)]">
            All matched
          </p>
        ) : (
          <p className="text-xs font-bold text-[#b98536]">
            {matchedPairIds.length} / {pairIds.length} pairs matched
          </p>
        )}
      </div>

      {completed ? (
        <div className="relative mt-2 w-full">
          {!reducedMotion ? (
            <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-7">
              {["spark-1", "spark-2", "spark-3", "spark-4", "spark-5"].map((particle, index) => (
                <motion.span
                  key={`${particle}-${index}`}
                  className="absolute text-[var(--gold-pale)]"
                  style={{ left: `${12 + index * 18}%` }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: [0, 1, 0], y: [-4, -24, -36] }}
                  transition={{ duration: 1.8, delay: index * 0.12, repeat: Infinity }}
                >
                  <Sparkles aria-hidden className="h-4 w-4" />
                </motion.span>
              ))}
            </div>
          ) : null}
          <button
            type="button"
            onClick={onContinue}
            className="w-full rounded-[2rem] border border-[#b98536]/75 bg-[#2d100d]/88 px-7 py-4 text-lg font-black text-[#ffe66f] shadow-[0_0_30px_rgba(244,185,66,0.18)] transition hover:border-[#ffd85a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd85a]/55"
          >
            {buttonLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
