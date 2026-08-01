import { midnightRoseTheme } from "@/lib/gifts/design/midnight-rose-theme";
import type {
  GiftThemeDefinition,
  GiftThemeId,
  GiftVisualTheme,
  LegacyVisualThemeId,
} from "@/lib/gifts/design/theme-types";

export const giftThemeIds = [
  "classic",
  "galaxy",
  "emerald",
  "frost",
  "midnight",
  "party",
  "floating-hearts",
  "neon-hearts",
  "sparkle-hearts",
  "two-hearts",
] as const satisfies readonly GiftThemeId[];

export const defaultGiftThemeId = "classic" satisfies GiftThemeId;

function themeAssets(id: GiftThemeId) {
  return {
    mobile: `/themes/${id}/mobile.webp`,
    desktop: `/themes/${id}/desktop.webp`,
    thumbnail: `/themes/${id}/thumbnail.webp`,
  };
}

export const giftThemes = {
  classic: {
    id: "classic",
    name: "Classic",
    title: "Classic",
    icon: "RO",
    description:
      "A timeless Midnight Rose world of warm gold lights and deep romantic blooms.",
    fallbackGradient:
      "radial-gradient(circle at 50% 108%, rgba(91, 14, 18, 0.86), transparent 48%), linear-gradient(180deg, #050308 0%, #08030c 55%, #190407 100%)",
    accent: "#ff5fa2",
    glow: "#ffd85a",
    assets: themeAssets("classic"),
    background: {
      desktopMode: "cover",
      mobilePosition: "50% 54%",
      desktopPosition: "50% 58%",
      previewPosition: "50% 52%",
    },
    animation: {
      profile: "classic-glow",
      density: "medium",
      intensity: 0.72,
    },
    overlay: {
      tint: "#2e0716",
      tintOpacity: 0.22,
      centerShade: 0.22,
      edgeShade: 0.5,
      bottomShade: 0.36,
    },
    palette: {
      primary: "#ff5fa2",
      secondary: "#ffd85a",
      accent: "#f4b942",
      text: "#fff3bf",
      muted: "#d9b6a7",
      surface: "rgba(18, 8, 16, 0.72)",
      surfaceBorder: "rgba(255, 216, 90, 0.32)",
    },
  },
  galaxy: {
    id: "galaxy",
    name: "Galaxy",
    title: "Galaxy",
    icon: "GX",
    description: "A dreamy violet cosmos filled with nebula light and distant stars.",
    fallbackGradient:
      "radial-gradient(circle at 20% 12%, rgba(91, 90, 255, 0.36), transparent 30%), radial-gradient(circle at 70% 100%, rgba(88, 28, 135, 0.72), transparent 42%), #050310",
    accent: "#a78bfa",
    glow: "#d8c7ff",
    assets: themeAssets("galaxy"),
    background: {
      desktopMode: "cover",
      mobilePosition: "50% 48%",
      desktopPosition: "50% 52%",
      previewPosition: "50% 48%",
    },
    animation: {
      profile: "galaxy-stars",
      density: "medium",
      intensity: 0.78,
    },
    overlay: {
      tint: "#130838",
      tintOpacity: 0.24,
      centerShade: 0.18,
      edgeShade: 0.48,
      bottomShade: 0.3,
    },
    palette: {
      primary: "#a78bfa",
      secondary: "#d8c7ff",
      accent: "#f0e8ff",
      text: "#f7f1ff",
      muted: "#c9b6ff",
      surface: "rgba(11, 8, 32, 0.72)",
      surfaceBorder: "rgba(183, 167, 255, 0.32)",
    },
  },
  emerald: {
    id: "emerald",
    name: "Emerald",
    title: "Emerald",
    icon: "EM",
    description: "A calm enchanted lake illuminated by crystals and fireflies.",
    fallbackGradient:
      "radial-gradient(circle at 50% 100%, rgba(20, 83, 45, 0.8), transparent 48%), linear-gradient(180deg, #030a0a 0%, #04120f 100%)",
    accent: "#34d399",
    glow: "#f7d774",
    assets: themeAssets("emerald"),
    background: {
      desktopMode: "cover",
      mobilePosition: "50% 62%",
      desktopPosition: "50% 68%",
      previewPosition: "50% 60%",
    },
    animation: {
      profile: "emerald-fireflies",
      density: "medium",
      intensity: 0.76,
    },
    overlay: {
      tint: "#021815",
      tintOpacity: 0.26,
      centerShade: 0.2,
      edgeShade: 0.54,
      bottomShade: 0.34,
    },
    palette: {
      primary: "#34d399",
      secondary: "#79ffe5",
      accent: "#f7d774",
      text: "#edfff8",
      muted: "#a9d9ca",
      surface: "rgba(3, 22, 19, 0.72)",
      surfaceBorder: "rgba(121, 255, 229, 0.28)",
    },
  },
  frost: {
    id: "frost",
    name: "Frost",
    title: "Frost",
    icon: "FR",
    description: "A moonlit crystal landscape with drifting snow and silver light.",
    fallbackGradient:
      "radial-gradient(circle at 50% 112%, rgba(14, 116, 144, 0.58), transparent 48%), linear-gradient(180deg, #030711 0%, #07101c 100%)",
    accent: "#7dd3fc",
    glow: "#e0f2fe",
    assets: themeAssets("frost"),
    background: {
      desktopMode: "cover",
      mobilePosition: "50% 58%",
      desktopPosition: "50% 66%",
      previewPosition: "50% 58%",
    },
    animation: {
      profile: "frost-snow",
      density: "medium",
      intensity: 0.66,
    },
    overlay: {
      tint: "#06162c",
      tintOpacity: 0.18,
      centerShade: 0.16,
      edgeShade: 0.44,
      bottomShade: 0.22,
    },
    palette: {
      primary: "#7dd3fc",
      secondary: "#e0f2fe",
      accent: "#f8fbff",
      text: "#f8fbff",
      muted: "#c1d8ea",
      surface: "rgba(5, 16, 31, 0.7)",
      surfaceBorder: "rgba(224, 242, 254, 0.3)",
    },
  },
  midnight: {
    id: "midnight",
    name: "Midnight",
    title: "Midnight",
    icon: "MN",
    description: "A quiet violet forest path glowing beneath a crescent moon.",
    fallbackGradient:
      "radial-gradient(circle at 50% 110%, rgba(60, 7, 83, 0.72), transparent 46%), linear-gradient(180deg, #030207 0%, #0b0614 100%)",
    accent: "#a78bfa",
    glow: "#fef08a",
    assets: themeAssets("midnight"),
    background: {
      desktopMode: "cover",
      mobilePosition: "50% 54%",
      desktopPosition: "50% 58%",
      previewPosition: "50% 52%",
    },
    animation: {
      profile: "midnight-fireflies",
      density: "medium",
      intensity: 0.72,
    },
    overlay: {
      tint: "#10031e",
      tintOpacity: 0.3,
      centerShade: 0.18,
      edgeShade: 0.56,
      bottomShade: 0.34,
    },
    palette: {
      primary: "#a78bfa",
      secondary: "#fef08a",
      accent: "#e9d5ff",
      text: "#fbf0ff",
      muted: "#c4a5d8",
      surface: "rgba(13, 6, 24, 0.72)",
      surfaceBorder: "rgba(254, 240, 138, 0.28)",
    },
  },
  party: {
    id: "party",
    name: "Party",
    title: "Party",
    icon: "PT",
    description: "A vibrant rose-and-gold celebration filled with ribbons and sparkle.",
    fallbackGradient:
      "radial-gradient(circle at 70% 100%, rgba(236, 72, 153, 0.5), transparent 42%), linear-gradient(180deg, #07030d 0%, #17061d 100%)",
    accent: "#ec4899",
    glow: "#facc15",
    assets: themeAssets("party"),
    background: {
      desktopMode: "cover",
      mobilePosition: "50% 58%",
      desktopPosition: "50% 62%",
      previewPosition: "50% 58%",
    },
    animation: {
      profile: "party-confetti",
      density: "medium",
      intensity: 0.68,
    },
    overlay: {
      tint: "#2a061b",
      tintOpacity: 0.22,
      centerShade: 0.3,
      edgeShade: 0.48,
      bottomShade: 0.36,
    },
    palette: {
      primary: "#ec4899",
      secondary: "#facc15",
      accent: "#ff9ac0",
      text: "#fff2d9",
      muted: "#f4bdd0",
      surface: "rgba(24, 5, 21, 0.72)",
      surfaceBorder: "rgba(250, 204, 21, 0.3)",
    },
  },
  "floating-hearts": {
    id: "floating-hearts",
    name: "Floating Hearts",
    title: "Floating Hearts",
    icon: "FH",
    description: "A romantic rose garden where glowing hearts drift into the night.",
    fallbackGradient:
      "radial-gradient(circle at 50% 105%, rgba(127, 29, 29, 0.74), transparent 48%), linear-gradient(180deg, #08030a 0%, #1b0610 100%)",
    accent: "#fb7185",
    glow: "#fecdd3",
    assets: themeAssets("floating-hearts"),
    background: {
      desktopMode: "cover",
      mobilePosition: "50% 54%",
      desktopPosition: "50% 58%",
      previewPosition: "50% 54%",
    },
    animation: {
      profile: "floating-hearts",
      density: "low",
      intensity: 0.62,
    },
    overlay: {
      tint: "#30050f",
      tintOpacity: 0.24,
      centerShade: 0.28,
      edgeShade: 0.52,
      bottomShade: 0.32,
    },
    palette: {
      primary: "#fb7185",
      secondary: "#fecdd3",
      accent: "#ff9aab",
      text: "#fff1f3",
      muted: "#ffc3cc",
      surface: "rgba(28, 5, 14, 0.72)",
      surfaceBorder: "rgba(251, 113, 133, 0.34)",
    },
  },
  "neon-hearts": {
    id: "neon-hearts",
    name: "Neon Hearts",
    title: "Neon Hearts",
    icon: "NH",
    description: "An electric pink-and-cyan dreamscape with luminous hearts.",
    fallbackGradient:
      "radial-gradient(circle at 50% 100%, rgba(219, 39, 119, 0.42), transparent 42%), linear-gradient(180deg, #03020a 0%, #11021a 100%)",
    accent: "#f0abfc",
    glow: "#67e8f9",
    assets: themeAssets("neon-hearts"),
    background: {
      desktopMode: "cover",
      mobilePosition: "50% 56%",
      desktopPosition: "50% 58%",
      previewPosition: "50% 56%",
    },
    animation: {
      profile: "neon-hearts",
      density: "low",
      intensity: 0.58,
    },
    overlay: {
      tint: "#05051d",
      tintOpacity: 0.22,
      centerShade: 0.34,
      edgeShade: 0.54,
      bottomShade: 0.32,
    },
    palette: {
      primary: "#f0abfc",
      secondary: "#67e8f9",
      accent: "#ff3fb4",
      text: "#f7f3ff",
      muted: "#b8d9ff",
      surface: "rgba(4, 8, 28, 0.74)",
      surfaceBorder: "rgba(103, 232, 249, 0.32)",
    },
  },
  "sparkle-hearts": {
    id: "sparkle-hearts",
    name: "Sparkle Hearts",
    title: "Sparkle Hearts",
    icon: "SH",
    description: "A luxurious rose-gold world of glittering trails and glowing hearts.",
    fallbackGradient:
      "radial-gradient(circle at 20% 20%, rgba(251, 113, 133, 0.2), transparent 34%), radial-gradient(circle at 50% 105%, rgba(120, 53, 15, 0.55), transparent 48%), #050309",
    accent: "#fb7185",
    glow: "#fde68a",
    assets: themeAssets("sparkle-hearts"),
    background: {
      desktopMode: "cover",
      mobilePosition: "50% 62%",
      desktopPosition: "50% 66%",
      previewPosition: "50% 60%",
    },
    animation: {
      profile: "sparkle-trails",
      density: "medium",
      intensity: 0.7,
    },
    overlay: {
      tint: "#370611",
      tintOpacity: 0.2,
      centerShade: 0.3,
      edgeShade: 0.48,
      bottomShade: 0.36,
    },
    palette: {
      primary: "#fb7185",
      secondary: "#fde68a",
      accent: "#f59e0b",
      text: "#fff4d8",
      muted: "#f2c5aa",
      surface: "rgba(30, 7, 14, 0.72)",
      surfaceBorder: "rgba(253, 230, 138, 0.32)",
    },
  },
  "two-hearts": {
    id: "two-hearts",
    name: "Two Hearts",
    title: "Two Hearts",
    icon: "2H",
    description: "Two hearts glowing together inside a soft romantic nebula.",
    fallbackGradient:
      "radial-gradient(circle at 50% 100%, rgba(136, 19, 55, 0.62), transparent 46%), linear-gradient(180deg, #060208 0%, #19040c 100%)",
    accent: "#f472b6",
    glow: "#ffd6e8",
    assets: themeAssets("two-hearts"),
    background: {
      desktopMode: "cover",
      mobilePosition: "50% 48%",
      desktopPosition: "50% 50%",
      previewPosition: "50% 48%",
    },
    animation: {
      profile: "paired-hearts",
      density: "low",
      intensity: 0.54,
    },
    overlay: {
      tint: "#2e0613",
      tintOpacity: 0.24,
      centerShade: 0.26,
      edgeShade: 0.5,
      bottomShade: 0.32,
    },
    palette: {
      primary: "#f472b6",
      secondary: "#ffd6e8",
      accent: "#ff8fbd",
      text: "#fff1f7",
      muted: "#f2bbd1",
      surface: "rgba(25, 4, 12, 0.72)",
      surfaceBorder: "rgba(244, 114, 182, 0.34)",
    },
  },
} satisfies Record<GiftThemeId, GiftThemeDefinition>;

export const giftThemeOptions = giftThemeIds.map((id) => giftThemes[id]);

const visualThemes = {
  "midnight-rose": midnightRoseTheme,
} satisfies Record<LegacyVisualThemeId, GiftVisualTheme>;

export function normalizeGiftThemeId(value: unknown): GiftThemeId {
  return typeof value === "string" && value in giftThemes
    ? (value as GiftThemeId)
    : defaultGiftThemeId;
}

export function getGiftTheme(value?: unknown): GiftThemeDefinition {
  return giftThemes[normalizeGiftThemeId(value)];
}

export function getGiftVisualTheme(id: LegacyVisualThemeId = "midnight-rose") {
  return visualThemes[id];
}

export { visualThemes };
