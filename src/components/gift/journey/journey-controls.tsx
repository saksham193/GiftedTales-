import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface JourneyControlsProps {
  canGoBack: boolean;
  canGoForward: boolean;
  isFinalStage: boolean;
  showContinue: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onRestart: () => void;
}

export function JourneyControls({
  canGoBack,
  canGoForward,
  isFinalStage,
  showContinue,
  onPrevious,
  onNext,
  onRestart,
}: JourneyControlsProps) {
  return (
    <nav
      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/16 p-2 shadow-[0_18px_55px_rgba(0,0,0,0.2)] backdrop-blur-xl"
      aria-label="Journey controls"
    >
      <Button
        type="button"
        variant="outline"
        onClick={onPrevious}
        disabled={!canGoBack}
        className="min-h-12 rounded-full border-white/18 bg-white/[0.09] px-4 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition duration-200 hover:border-white/35 hover:bg-white/18 disabled:opacity-35"
      >
        <ArrowLeft aria-hidden className="mr-2 h-4 w-4" />
        Previous
      </Button>

      {isFinalStage ? (
        <Button
          type="button"
          variant="secondary"
          onClick={onRestart}
          className="min-h-12 rounded-full bg-white px-5 text-[#24142f] shadow-[0_12px_36px_rgba(255,255,255,0.18)] transition duration-200 hover:bg-[#fff7ed]"
        >
          <RotateCcw aria-hidden className="mr-2 h-4 w-4" />
          Replay
        </Button>
      ) : showContinue ? (
        <Button
          type="button"
          onClick={onNext}
          disabled={!canGoForward}
          className="min-h-12 rounded-full bg-gradient-to-r from-[var(--gift-secondary)] via-[#fff7ed] to-[var(--gift-primary)] px-5 text-[#24142f] shadow-[0_12px_38px_rgba(255,255,255,0.18)] transition duration-200 hover:brightness-105 disabled:opacity-40"
        >
          Continue
          <ArrowRight aria-hidden className="ml-2 h-4 w-4" />
        </Button>
      ) : (
        <span aria-hidden />
      )}
    </nav>
  );
}
