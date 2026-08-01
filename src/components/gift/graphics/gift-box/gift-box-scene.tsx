"use client";

import { PerspectiveCamera } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

import { GiftBoxModel } from "@/components/gift/graphics/gift-box/gift-box-model";
import { getGiftBoxMaterialPalette } from "@/components/gift/graphics/gift-box/gift-box-materials";
import { getGiftBoxQualitySettings } from "@/components/gift/graphics/gift-box/gift-box-quality";
import type { GiftBoxRenderProps } from "@/components/gift/graphics/gift-box/gift-box-types";

export function GiftBoxScene(props: GiftBoxRenderProps) {
  const { invalidate } = useThree();
  const palette = getGiftBoxMaterialPalette(props.themeId);
  const qualitySettings = getGiftBoxQualitySettings(props.quality);

  useEffect(() => {
    invalidate();
  }, [
    invalidate,
    props.inspectionRotation.x,
    props.inspectionRotation.y,
    props.quality,
    props.reducedMotion,
    props.state,
    props.themeId,
  ]);

  return (
    <>
      <PerspectiveCamera
        makeDefault
        fov={props.quality === "low" ? 38 : 35}
        position={[0, 0.58, 6.2]}
      />
      <ambientLight color="#fff1d3" intensity={0.72} />
      <hemisphereLight args={[palette.warmLight, palette.boxDark, 1.15]} />
      <directionalLight
        castShadow
        color="#fff0c2"
        intensity={2.35}
        position={[-3.2, 4.2, 4.8]}
        shadow-mapSize-width={qualitySettings.shadowMapSize}
        shadow-mapSize-height={qualitySettings.shadowMapSize}
        shadow-camera-far={12}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <pointLight
        color={palette.heartGlow}
        intensity={1.2}
        position={[2.3, 2.2, 3.1]}
        distance={7}
      />
      <GiftBoxModel palette={palette} qualitySettings={qualitySettings} {...props} />
    </>
  );
}
