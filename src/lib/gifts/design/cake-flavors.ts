export type CakeFlavorId =
  | "classic-pink"
  | "chocolate"
  | "vanilla"
  | "rainbow"
  | "red-velvet";

export interface CakeFlavor {
  id: CakeFlavorId;
  title: string;
  description: string;
  /** Deep tier color (bottom of the cake). */
  base: string;
  /** Frosting drip / top tier color. */
  frosting: string;
  /** Plaque / candle-number text color. */
  text: string;
  /** Sprinkle + accent highlight color. */
  accent: string;
}

export const cakeFlavors: Record<CakeFlavorId, CakeFlavor> = {
  "classic-pink": {
    id: "classic-pink",
    title: "Classic Pink",
    description: "The original strawberry frosting look.",
    base: "#f062a1",
    frosting: "#ff86bd",
    text: "#c21768",
    accent: "#ffe3f0",
  },
  chocolate: {
    id: "chocolate",
    title: "Chocolate",
    description: "Rich cocoa ganache tiers.",
    base: "#5a2b18",
    frosting: "#7c3f22",
    text: "#f5d0a9",
    accent: "#d9a05b",
  },
  vanilla: {
    id: "vanilla",
    title: "Vanilla Cream",
    description: "Soft cream and white frosting.",
    base: "#f4c98b",
    frosting: "#fff0c9",
    text: "#d97706",
    accent: "#ffe9b8",
  },
  rainbow: {
    id: "rainbow",
    title: "Rainbow Funfetti",
    description: "Pastel tiers with colorful sprinkles.",
    base: "#ffc0df",
    frosting: "#ffd2f1",
    text: "#db2777",
    accent: "#7dd3fc",
  },
  "red-velvet": {
    id: "red-velvet",
    title: "Red Velvet",
    description: "Deep red tiers with cream frosting.",
    base: "#7f1024",
    frosting: "#9f1239",
    text: "#ffd4df",
    accent: "#ff9dae",
  },
};

export const cakeFlavorList = Object.values(cakeFlavors);

export function getCakeFlavor(id?: string | null): CakeFlavor {
  if (id && id in cakeFlavors) {
    return cakeFlavors[id as CakeFlavorId];
  }

  return cakeFlavors["classic-pink"];
}
