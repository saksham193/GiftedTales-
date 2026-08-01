import type { GiftThemeId } from "@/lib/gifts/design/theme-types";

export interface GiftBoxMaterialPalette {
  box: string;
  boxSide: string;
  boxDark: string;
  lid: string;
  ribbon: string;
  ribbonDark: string;
  ribbonLight: string;
  inner: string;
  heart: string;
  heartGlow: string;
  card: string;
  cardEdge: string;
  warmLight: string;
  particle: string;
}

const classic = {
  box: "#b51d4c",
  boxSide: "#7a0b2e",
  boxDark: "#3e0618",
  lid: "#d63771",
  ribbon: "#d9a14b",
  ribbonDark: "#8a5117",
  ribbonLight: "#fff0ad",
  inner: "#30020f",
  heart: "#ff4f91",
  heartGlow: "#ffd65a",
  card: "#f6d7a9",
  cardEdge: "#c78a4c",
  warmLight: "#ffd05b",
  particle: "#fff0a2",
} satisfies GiftBoxMaterialPalette;

const palettes = {
  classic,
  galaxy: {
    ...classic,
    box: "#452175",
    boxSide: "#251046",
    lid: "#6735a5",
    ribbon: "#d69a63",
    heart: "#ff4fd8",
    heartGlow: "#bfa6ff",
  },
  emerald: {
    ...classic,
    box: "#0f6b56",
    boxSide: "#083a31",
    lid: "#159779",
    ribbon: "#e3bc62",
    heart: "#ff6fa7",
    heartGlow: "#79ffe5",
  },
  frost: {
    ...classic,
    box: "#366b95",
    boxSide: "#14334f",
    lid: "#6ba9d5",
    ribbon: "#e9d8a6",
    ribbonDark: "#8b7b52",
    heart: "#9adfff",
    heartGlow: "#e0f2fe",
  },
  midnight: {
    ...classic,
    box: "#5a1f76",
    boxSide: "#280d3d",
    lid: "#7c38a4",
    heart: "#bd7cff",
    heartGlow: "#fef08a",
  },
  party: {
    ...classic,
    box: "#cb2675",
    boxSide: "#6e103b",
    lid: "#f0559a",
    ribbon: "#f0b84f",
    heart: "#ff5fa2",
  },
  "floating-hearts": {
    ...classic,
    box: "#a81532",
    boxSide: "#540917",
    lid: "#dc3155",
    ribbon: "#d99864",
    heart: "#fb7185",
  },
  "neon-hearts": {
    ...classic,
    box: "#171b52",
    boxSide: "#080b2b",
    lid: "#26317d",
    ribbon: "#35d7ee",
    ribbonDark: "#0d667a",
    ribbonLight: "#e2fbff",
    heart: "#ff3fb4",
    heartGlow: "#67e8f9",
  },
  "sparkle-hearts": {
    ...classic,
    box: "#84183b",
    boxSide: "#3d091d",
    lid: "#bc315c",
    ribbon: "#e9bd74",
    heart: "#fb7185",
  },
  "two-hearts": {
    ...classic,
    box: "#921630",
    boxSide: "#3f0816",
    lid: "#c92a52",
    ribbon: "#e2aa51",
    heart: "#f472b6",
    heartGlow: "#ffd6e8",
  },
} satisfies Record<GiftThemeId, GiftBoxMaterialPalette>;

export function getGiftBoxMaterialPalette(themeId?: GiftThemeId) {
  return palettes[themeId ?? "classic"] ?? classic;
}
