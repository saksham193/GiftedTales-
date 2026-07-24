"use client";

import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import { MemoryLayoutExperience } from "@/components/gift/journey/memory-layouts";
import { StageFrame } from "@/components/gift/journey/journey-visuals";
import { cn } from "@/lib/utils";
import type { GalleryGiftSection } from "@/types/gift";

export function GallerySection({
  section,
  reducedMotion,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<GalleryGiftSection>) {
  return (
    <StageFrame aria-labelledby={`${section.id}-title`}>
      <div
        id={`${section.id}-title`}
        className={cn(
          "mx-auto w-full",
          section.content.layout === "cinema" ? "max-w-3xl" : "max-w-lg",
        )}
      >
        <MemoryLayoutExperience
          title={section.content.title}
          description={section.content.description}
          hint={section.content.hint}
          buttonLabel={section.content.buttonLabel}
          items={section.content.items}
          layout={section.content.layout}
          reducedMotion={reducedMotion}
          onComplete={onComplete}
          onContinue={onContinue}
        />
      </div>
    </StageFrame>
  );
}
