import type {
  BalloonWish,
  GiftBoxGiftSection,
  GiftSection,
  OpeningGiftSection,
} from "@/types/gift";

export type JourneyStageKey =
  | "gift-box"
  | "pin"
  | "opening"
  | "cake"
  | "gallery"
  | "game"
  | "balloons"
  | "scratch-card"
  | "surprise-reveal"
  | "letter"
  | "finale";

const stageOrder: JourneyStageKey[] = [
  "gift-box",
  "pin",
  "opening",
  "cake",
  "gallery",
  "game",
  "balloons",
  "scratch-card",
  "surprise-reveal",
  "letter",
  "finale",
];

function stageKeyForSection(section: GiftSection): JourneyStageKey | null {
  if (section.type === "puzzle") {
    return "game";
  }

  if (section.type === "balloons") {
    return "balloons";
  }

  if (
    section.type === "gift-box" ||
    section.type === "pin" ||
    section.type === "opening" ||
    section.type === "cake" ||
    section.type === "gallery" ||
    section.type === "scratch-card" ||
    section.type === "surprise-reveal" ||
    section.type === "letter" ||
    section.type === "finale"
  ) {
    return section.type;
  }

  return null;
}

function isStructuralOpening(section: GiftSection): section is OpeningGiftSection {
  return section.type === "opening";
}

function isEmotionalOpening(section: OpeningGiftSection) {
  const title = `${section.title} ${section.content.title}`.toLowerCase();

  return (
    !title.includes("mood") &&
    !title.includes("theme") &&
    (title.includes("welcome") ||
      title.includes("something special") ||
      title.includes("tell you"))
  );
}

function getBalloonsWishes(sections: GiftSection[]): BalloonWish[] | undefined {
  const balloons = sections.find((section) => section.type === "balloons");
  return balloons?.type === "balloons" ? balloons.content.wishes : undefined;
}

function withGiftBoxWishes(
  section: GiftBoxGiftSection,
  wishes: BalloonWish[] | undefined,
): GiftBoxGiftSection {
  if (section.content.wishes?.length || !wishes?.length) {
    return section;
  }

  return {
    ...section,
    content: {
      ...section.content,
      wishes,
    },
  };
}

export function normalizeJourneySections(input: {
  sections: GiftSection[];
  pinRequired: boolean;
  slug?: string;
}) {
  const enabled = input.sections
    .filter((section) => section.enabled)
    .sort((first, second) => first.order - second.order);
  const wishes = getBalloonsWishes(input.sections);
  const byStage = new Map<JourneyStageKey, GiftSection>();
  const openings = enabled.filter(isStructuralOpening);
  const preferredOpening =
    openings.find(isEmotionalOpening) ??
    openings.find((section) => !section.title.toLowerCase().includes("mood")) ??
    openings[0];

  enabled.forEach((section) => {
    const stageKey = stageKeyForSection(section);

    if (!stageKey || byStage.has(stageKey)) {
      return;
    }

    if (stageKey === "pin") {
      const legacyDemoPin =
        input.slug === "demo-birthday" && section.type === "pin"
          ? section.content.legacyDemoPin
          : undefined;

      if (!input.pinRequired && !legacyDemoPin) {
        return;
      }
    }

    if (stageKey === "opening" && section.id !== preferredOpening?.id) {
      return;
    }

    byStage.set(
      stageKey,
      section.type === "gift-box" ? withGiftBoxWishes(section, wishes) : section,
    );
  });

  if (process.env.NODE_ENV !== "production" && openings.length > 1) {
    console.warn("Duplicate structural opening sections were normalized.");
  }

  return stageOrder
    .map((stageKey) => byStage.get(stageKey))
    .filter((section): section is GiftSection => Boolean(section))
    .map((section, index) => ({
      ...section,
      order: index + 1,
    }));
}
