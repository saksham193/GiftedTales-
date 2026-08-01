"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Maximize2, Minimize2, RotateCcw } from "lucide-react";

import { PremiumIconButton } from "@/components/gift/design/premium-icon-button";

export function UtilityControls({
  canGoBack,
  onPrevious,
  onRestart,
}: {
  canGoBack: boolean;
  onPrevious: () => void;
  onRestart: () => void;
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }

    handleFullscreenChange();
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  async function toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }

    await document.documentElement.requestFullscreen();
  }

  return (
    <div className="pointer-events-none fixed bottom-[max(4.4rem,env(safe-area-inset-bottom))] left-[max(0.9rem,env(safe-area-inset-left))] z-30 hidden flex-col gap-2 sm:flex">
      <PremiumIconButton
        aria-label="Back to previous stage"
        disabled={!canGoBack}
        onClick={onPrevious}
        className="pointer-events-auto"
        title="Back to previous"
      >
        <ArrowLeft aria-hidden className="h-4 w-4" />
      </PremiumIconButton>
      <PremiumIconButton
        aria-label="Restart journey"
        onClick={onRestart}
        className="pointer-events-auto"
        title="Restart journey"
      >
        <RotateCcw aria-hidden className="h-4 w-4" />
      </PremiumIconButton>
      <PremiumIconButton
        aria-label={isFullscreen ? "Exit fullscreen mode" : "Enter fullscreen mode"}
        aria-pressed={isFullscreen}
        onClick={() => void toggleFullscreen()}
        className="pointer-events-auto"
        title={isFullscreen ? "Exit fullscreen mode" : "Enter fullscreen mode"}
      >
        {isFullscreen ? (
          <Minimize2 aria-hidden className="h-4 w-4" />
        ) : (
          <Maximize2 aria-hidden className="h-4 w-4" />
        )}
      </PremiumIconButton>
    </div>
  );
}
