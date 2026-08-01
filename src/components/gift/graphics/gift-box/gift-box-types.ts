import type { GiftBoxObjectState } from "@/lib/gifts/design/opening-visual-states";
import type { GiftThemeId } from "@/lib/gifts/design/theme-types";

export type GiftBoxRenderQuality = "fallback" | "low" | "medium" | "high";

export interface GiftBoxInspectionRotation {
  x: number;
  y: number;
}

export interface GiftBoxRenderProps {
  state: GiftBoxObjectState;
  themeId?: GiftThemeId;
  quality: Exclude<GiftBoxRenderQuality, "fallback">;
  reducedMotion: boolean;
  inspectionRotation: GiftBoxInspectionRotation;
}
