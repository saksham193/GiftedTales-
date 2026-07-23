import type { GiftSectionComponentProps } from "@/components/gift/journey/journey-types";
import {
  GoldButton,
  StageFrame,
  StageKicker,
  StageTitle,
} from "@/components/gift/journey/journey-visuals";
import type { UnsupportedGiftSection } from "@/types/gift";

export function UnsupportedSection({
  section,
  onComplete,
  onContinue,
}: GiftSectionComponentProps<UnsupportedGiftSection>) {
  return (
    <StageFrame aria-labelledby={`${section.id}-title`}>
      <StageKicker>Coming soon</StageKicker>
      <StageTitle id={`${section.id}-title`} className="mt-4 sm:text-5xl">
        {section.title}
      </StageTitle>
      <p className="mx-auto mt-4 max-w-md font-semibold leading-7 text-[#d8b87a]">
        {section.content.message ??
          "This part of the journey is not available yet."}
      </p>
      <GoldButton
        type="button"
        className="mt-8"
        onClick={() => {
          onComplete();
          onContinue();
        }}
      >
        Continue
      </GoldButton>
    </StageFrame>
  );
}
