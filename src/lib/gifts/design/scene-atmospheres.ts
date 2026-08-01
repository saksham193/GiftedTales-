import type { GiftSection } from "@/types/gift";

export type SceneAtmosphere =
  | "gift"
  | "unlock"
  | "parchment"
  | "cake"
  | "memories"
  | "cinema"
  | "game"
  | "scratch"
  | "reveal"
  | "letter"
  | "finale";

export function getSectionAtmosphere(section?: GiftSection): SceneAtmosphere {
  if (!section) {
    return "gift";
  }

  if (section.type === "gallery" && section.content.layout === "cinema") {
    return "cinema";
  }

  if (section.type === "gallery") {
    return "memories";
  }

  const atmosphereByType: Partial<Record<GiftSection["type"], SceneAtmosphere>> = {
    opening: "parchment",
    curtain: "gift",
    pin: "unlock",
    "gift-box": "gift",
    balloons: "game",
    cake: "cake",
    puzzle: "game",
    "scratch-card": "scratch",
    "surprise-reveal": "reveal",
    letter: "letter",
    finale: "finale",
  };

  return atmosphereByType[section.type] ?? "gift";
}
