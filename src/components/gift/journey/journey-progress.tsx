import { PremiumJourneyProgress } from "@/components/gift/design/journey-progress";
import type { GiftSection } from "@/types/gift";

interface JourneyProgressProps {
  sections: GiftSection[];
  currentIndex: number;
  completedSectionIds: string[];
}

export function JourneyProgress({
  sections,
  currentIndex,
  completedSectionIds,
}: JourneyProgressProps) {
  return (
    <PremiumJourneyProgress
      sections={sections}
      currentIndex={currentIndex}
      completedSectionIds={completedSectionIds}
    />
  );
}
