import type { ComponentType } from "react";

import { BalloonsSection } from "@/components/gift/journey/sections/balloons-section";
import { CakeSection } from "@/components/gift/journey/sections/cake-section";
import { CurtainSection } from "@/components/gift/journey/sections/curtain-section";
import { FinaleSection } from "@/components/gift/journey/sections/finale-section";
import { GallerySection } from "@/components/gift/journey/sections/gallery-section";
import { GiftBoxSection } from "@/components/gift/journey/sections/gift-box-section";
import { LetterSection } from "@/components/gift/journey/sections/letter-section";
import { OpeningSection } from "@/components/gift/journey/sections/opening-section";
import { PinSection } from "@/components/gift/journey/sections/pin-section";
import { PuzzleSection } from "@/components/gift/journey/sections/puzzle-section";
import { ScratchCardSection } from "@/components/gift/journey/sections/scratch-card-section";
import { SurpriseRevealSection } from "@/components/gift/journey/sections/surprise-reveal-section";
import { UnsupportedSection } from "@/components/gift/journey/unsupported-section";
import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import type {
  BalloonsGiftSection,
  CakeGiftSection,
  CurtainGiftSection,
  FinaleGiftSection,
  GalleryGiftSection,
  GiftBoxGiftSection,
  GiftSection,
  ImplementedGiftSectionType,
  LetterGiftSection,
  OpeningGiftSection,
  PinGiftSection,
  PuzzleGiftSection,
  ScratchCardGiftSection,
  SurpriseRevealGiftSection,
  UnsupportedGiftSection,
} from "@/types/gift";

const sectionRegistry = {
  opening: OpeningSection,
  curtain: CurtainSection,
  pin: PinSection,
  "gift-box": GiftBoxSection,
  balloons: BalloonsSection,
  cake: CakeSection,
  gallery: GallerySection,
  puzzle: PuzzleSection,
  "scratch-card": ScratchCardSection,
  "surprise-reveal": SurpriseRevealSection,
  letter: LetterSection,
  finale: FinaleSection,
} satisfies {
  opening: ComponentType<GiftSectionComponentProps<OpeningGiftSection>>;
  curtain: ComponentType<GiftSectionComponentProps<CurtainGiftSection>>;
  pin: ComponentType<GiftSectionComponentProps<PinGiftSection>>;
  "gift-box": ComponentType<GiftSectionComponentProps<GiftBoxGiftSection>>;
  balloons: ComponentType<GiftSectionComponentProps<BalloonsGiftSection>>;
  cake: ComponentType<GiftSectionComponentProps<CakeGiftSection>>;
  gallery: ComponentType<GiftSectionComponentProps<GalleryGiftSection>>;
  puzzle: ComponentType<GiftSectionComponentProps<PuzzleGiftSection>>;
  "scratch-card": ComponentType<
    GiftSectionComponentProps<ScratchCardGiftSection>
  >;
  "surprise-reveal": ComponentType<
    GiftSectionComponentProps<SurpriseRevealGiftSection>
  >;
  letter: ComponentType<GiftSectionComponentProps<LetterGiftSection>>;
  finale: ComponentType<GiftSectionComponentProps<FinaleGiftSection>>;
};

function isRegisteredType(type: string): type is ImplementedGiftSectionType {
  return type in sectionRegistry;
}

export function renderGiftSection(
  section: GiftSection,
  props: Omit<GiftSectionComponentProps<GiftSection>, "section">,
) {
  if (!isRegisteredType(section.type)) {
    return (
      <UnsupportedSection
        {...props}
        section={section as UnsupportedGiftSection}
      />
    );
  }

  const Component = sectionRegistry[section.type];

  return <Component {...props} section={section as never} />;
}
