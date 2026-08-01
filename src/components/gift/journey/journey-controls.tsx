import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

import { PremiumButton } from "@/components/gift/design/premium-button";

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
      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass)] p-2 shadow-[0_18px_55px_rgba(0,0,0,0.22)] backdrop-blur-xl"
      aria-label="Journey controls"
    >
      <PremiumButton
        type="button"
        variant="outline"
        onClick={onPrevious}
        disabled={!canGoBack}
        className="px-4"
      >
        <ArrowLeft aria-hidden className="mr-2 h-4 w-4" />
        Previous
      </PremiumButton>

      {isFinalStage ? (
        <PremiumButton
          type="button"
          variant="secondary"
          onClick={onRestart}
          className="px-5"
        >
          <RotateCcw aria-hidden className="mr-2 h-4 w-4" />
          Replay
        </PremiumButton>
      ) : showContinue ? (
        <PremiumButton
          type="button"
          onClick={onNext}
          disabled={!canGoForward}
          className="px-5"
        >
          Continue
          <ArrowRight aria-hidden className="ml-2 h-4 w-4" />
        </PremiumButton>
      ) : (
        <span aria-hidden />
      )}
    </nav>
  );
}
