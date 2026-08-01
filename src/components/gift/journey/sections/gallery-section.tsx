"use client";

import Image from "next/image";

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
  const isCinema = section.content.layout === "cinema";

  return (
    <StageFrame
      atmosphere={isCinema ? "cinema" : "memories"}
      reducedMotion={reducedMotion}
      aria-labelledby={`${section.id}-title`}
    >
      {!isCinema ? (
        <Image
          aria-hidden
          src="/gift-assets/gallery/gallery-approved.webp"
          alt=""
          fill
          sizes="100vw"
          unoptimized
          className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] object-cover opacity-[0.16] blur-[1px]"
        />
      ) : null}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] bg-[radial-gradient(circle_at_50%_28%,rgba(10,5,10,0.2),rgba(6,3,7,0.72)_78%)]"
      />
      <div
        id={`${section.id}-title`}
        className={cn(
          "relative z-10 mx-auto w-full",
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
