export type GiftThemeId =
  | "classic"
  | "galaxy"
  | "emerald"
  | "frost"
  | "midnight"
  | "party"
  | "floating-hearts"
  | "neon-hearts"
  | "sparkle-hearts"
  | "two-hearts";

export type LegacyVisualThemeId = "midnight-rose";

export type ThemeAnimationProfile =
  | "classic-glow"
  | "galaxy-stars"
  | "emerald-fireflies"
  | "frost-snow"
  | "midnight-fireflies"
  | "party-confetti"
  | "floating-hearts"
  | "neon-hearts"
  | "sparkle-trails"
  | "paired-hearts";

export type ThemeBackgroundMode = "cover" | "composite";

export type ThemeMotionDensity = "low" | "medium" | "high";

export interface GiftThemeDefinition {
  id: GiftThemeId;
  name: string;
  title: string;
  icon: string;
  description: string;
  fallbackGradient: string;
  accent: string;
  glow: string;
  assets: {
    mobile: string;
    desktop: string;
    thumbnail: string;
  };
  background: {
    desktopMode: ThemeBackgroundMode;
    mobilePosition: string;
    desktopPosition: string;
    previewPosition: string;
    scale?: number;
  };
  animation: {
    profile: ThemeAnimationProfile;
    density: ThemeMotionDensity;
    intensity: number;
  };
  overlay: {
    tint: string;
    tintOpacity: number;
    centerShade: number;
    edgeShade: number;
    bottomShade: number;
  };
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    muted: string;
    surface: string;
    surfaceBorder: string;
  };
}

export interface MidnightRoseColorTokens {
  midnightBlack: string;
  midnightSoft: string;
  plumDeep: string;
  wineDark: string;
  wine: string;
  roseDark: string;
  rose: string;
  roseLight: string;
  roseGlow: string;
  goldDark: string;
  gold: string;
  goldLight: string;
  goldPale: string;
  ivory: string;
  parchment: string;
  parchmentLight: string;
  mutedRose: string;
  glass: string;
  glassBorder: string;
}

export interface GiftVisualTheme {
  id: LegacyVisualThemeId;
  name: string;
  tagline: string;
  colors: MidnightRoseColorTokens;
  cssVariables: Record<string, string>;
}
