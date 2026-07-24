"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  clearJourneySnapshot,
  getJourneyStorageKey,
  readJourneySnapshot,
  writeJourneySnapshot,
} from "@/components/gift/journey/journey-storage";
import type { GiftConfig, GiftSection } from "@/types/gift";

export interface GiftJourneyState {
  currentIndex: number;
  currentSectionId: string;
  completedSectionIds: string[];
  direction: 1 | -1;
  canGoBack: boolean;
  canGoForward: boolean;
  isCurrentComplete: boolean;
  isRestored: boolean;
  sections: GiftSection[];
}

export interface GiftJourneyActions {
  goNext: () => void;
  goPrevious: () => void;
  completeCurrent: () => void;
  restart: () => void;
}

function clampIndex(index: number, length: number) {
  return Math.min(Math.max(index, 0), Math.max(length - 1, 0));
}

export function useGiftJourney(
  gift: GiftConfig,
  options: { progressKey?: string } = {},
): [GiftJourneyState, GiftJourneyActions] {
  const progressKey = options.progressKey ?? getJourneyStorageKey(gift.id);
  const sections = useMemo(
    () =>
      gift.sections
        .filter((section) => section.enabled)
        .sort((first, second) => first.order - second.order),
    [gift.sections],
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedSectionIds, setCompletedSectionIds] = useState<string[]>([]);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isRestored, setIsRestored] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const snapshot = readJourneySnapshot(progressKey);
      const ids = new Set(sections.map((section) => section.id));

      if (snapshot) {
        const restoredCompleted = snapshot.completedSectionIds.filter((id) =>
          ids.has(id),
        );
        const restoredIndex = sections.findIndex(
          (section) => section.id === snapshot.currentSectionId,
        );

        setCompletedSectionIds(restoredCompleted);
        setCurrentIndex(restoredIndex >= 0 ? restoredIndex : 0);
      } else {
        setCompletedSectionIds([]);
        setCurrentIndex(0);
      }

      setIsRestored(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [progressKey, sections]);

  const currentSection = sections[currentIndex] ?? sections[0];
  const currentSectionId = currentSection?.id ?? "";
  const isCurrentComplete = completedSectionIds.includes(currentSectionId);

  useEffect(() => {
    if (!isRestored || !currentSectionId) {
      return;
    }

    writeJourneySnapshot(progressKey, {
      currentSectionId,
      completedSectionIds,
    });
  }, [completedSectionIds, currentSectionId, isRestored, progressKey]);

  const completeCurrent = useCallback(() => {
    if (!currentSectionId) {
      return;
    }

    setCompletedSectionIds((current) =>
      current.includes(currentSectionId) ? current : [...current, currentSectionId],
    );
  }, [currentSectionId]);

  const goNext = useCallback(() => {
    if (!currentSectionId) {
      return;
    }

    setCompletedSectionIds((current) =>
      current.includes(currentSectionId) ? current : [...current, currentSectionId],
    );
    setDirection(1);
    setCurrentIndex((current) => clampIndex(current + 1, sections.length));
  }, [currentSectionId, sections.length]);

  const goPrevious = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((current) => clampIndex(current - 1, sections.length));
  }, [sections.length]);

  const restart = useCallback(() => {
    clearJourneySnapshot(progressKey);
    setDirection(-1);
    setCompletedSectionIds([]);
    setCurrentIndex(0);
  }, [progressKey]);

  return [
    {
      currentIndex,
      currentSectionId,
      completedSectionIds,
      direction,
      canGoBack: currentIndex > 0,
      canGoForward: currentIndex < sections.length - 1 && isCurrentComplete,
      isCurrentComplete,
      isRestored,
      sections,
    },
    {
      goNext,
      goPrevious,
      completeCurrent,
      restart,
    },
  ];
}
