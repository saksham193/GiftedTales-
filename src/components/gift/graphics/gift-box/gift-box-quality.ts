import type { GiftBoxRenderQuality } from "@/components/gift/graphics/gift-box/gift-box-types";

export interface GiftBoxQualitySettings {
  dpr: [number, number];
  curveSegments: number;
  sphereSegments: number;
  sparkleCount: number;
  antialias: boolean;
  shadowMapSize: number;
}

export const giftBoxQualityOptions = [
  { value: "fallback", label: "CSS fallback" },
  { value: "low", label: "3D low" },
  { value: "medium", label: "3D medium" },
  { value: "high", label: "3D high" },
] as const satisfies readonly {
  value: GiftBoxRenderQuality;
  label: string;
}[];

const settings = {
  low: {
    dpr: [1, 1.15],
    curveSegments: 5,
    sphereSegments: 12,
    sparkleCount: 10,
    antialias: false,
    shadowMapSize: 512,
  },
  medium: {
    dpr: [1, 1.45],
    curveSegments: 8,
    sphereSegments: 18,
    sparkleCount: 16,
    antialias: true,
    shadowMapSize: 768,
  },
  high: {
    dpr: [1, 1.75],
    curveSegments: 12,
    sphereSegments: 24,
    sparkleCount: 22,
    antialias: true,
    shadowMapSize: 1024,
  },
} satisfies Record<Exclude<GiftBoxRenderQuality, "fallback">, GiftBoxQualitySettings>;

export function normalizeGiftBoxQuality(
  value?: GiftBoxRenderQuality,
): GiftBoxRenderQuality {
  if (value === "fallback" || value === "low" || value === "high") {
    return value;
  }

  return "medium";
}

export function getGiftBoxQualitySettings(
  quality: Exclude<GiftBoxRenderQuality, "fallback">,
) {
  return settings[quality];
}
