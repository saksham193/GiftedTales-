"use client";

import { Canvas } from "@react-three/fiber";
import {
  ACESFilmicToneMapping,
  PCFSoftShadowMap,
  SRGBColorSpace,
} from "three";

import { GiftBoxScene } from "@/components/gift/graphics/gift-box/gift-box-scene";
import { getGiftBoxQualitySettings } from "@/components/gift/graphics/gift-box/gift-box-quality";
import type { GiftBoxRenderProps } from "@/components/gift/graphics/gift-box/gift-box-types";

export function GiftBoxCanvas({
  state,
  themeId,
  quality,
  reducedMotion,
  inspectionRotation,
  onReady,
}: GiftBoxRenderProps & {
  onReady?: () => void;
}) {
  const qualitySettings = getGiftBoxQualitySettings(quality);

  return (
    <Canvas
      className="absolute inset-0"
      dpr={qualitySettings.dpr}
      frameloop="demand"
      shadows
      gl={{
        alpha: true,
        antialias: qualitySettings.antialias,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      }}
      onCreated={({ gl, invalidate }) => {
        gl.setClearColor(0x000000, 0);
        gl.outputColorSpace = SRGBColorSpace;
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.shadowMap.enabled = true;
        gl.shadowMap.type = PCFSoftShadowMap;
        onReady?.();
        invalidate();
      }}
    >
      <GiftBoxScene
        state={state}
        themeId={themeId}
        quality={quality}
        reducedMotion={reducedMotion}
        inspectionRotation={inspectionRotation}
      />
    </Canvas>
  );
}
