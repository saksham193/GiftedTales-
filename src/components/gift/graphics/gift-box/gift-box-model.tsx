"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  DoubleSide,
  ExtrudeGeometry,
  Shape,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
} from "three";

import type { GiftBoxMaterialPalette } from "@/components/gift/graphics/gift-box/gift-box-materials";
import type { GiftBoxQualitySettings } from "@/components/gift/graphics/gift-box/gift-box-quality";
import type { GiftBoxRenderProps } from "@/components/gift/graphics/gift-box/gift-box-types";

const sparklePositions = [
  [-1.42, 0.44, 0.82],
  [-1.04, 1.05, -0.55],
  [-0.54, 0.86, 1.28],
  [-0.18, 1.52, -0.22],
  [0.28, 0.62, 1.18],
  [0.72, 1.18, -0.62],
  [1.08, 0.72, 0.92],
  [1.42, 1.38, 0.1],
  [-1.58, -0.15, 1.1],
  [1.7, -0.06, 0.74],
  [-0.78, 1.86, 0.44],
  [0.92, 1.78, -0.34],
  [-1.84, 0.9, -0.16],
  [1.86, 0.94, -0.44],
  [0.12, 2.06, 0.52],
  [-0.34, 0.22, 1.56],
  [1.28, 0.34, 1.35],
  [-1.24, 1.52, 0.46],
  [0.58, 1.58, 0.84],
  [-0.06, 1.08, -1.12],
  [1.72, 1.18, 0.5],
  [-1.72, 1.2, 0.52],
] as const;

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function stateTarget(state: GiftBoxRenderProps["state"]) {
  if (state === "anticipation") {
    return 0.08;
  }

  if (state === "opening") {
    return 0.78;
  }

  if (state === "open" || state === "revealed") {
    return 1;
  }

  return 0;
}

function easeOutCubic(value: number) {
  return 1 - Math.pow(1 - clamp01(value), 3);
}

function useHeartGeometry(qualitySettings: GiftBoxQualitySettings) {
  return useMemo(() => {
    const shape = new Shape();
    shape.moveTo(0, 0.42);
    shape.bezierCurveTo(0, 0.72, -0.42, 0.88, -0.66, 0.58);
    shape.bezierCurveTo(-0.98, 0.18, -0.42, -0.2, 0, -0.62);
    shape.bezierCurveTo(0.42, -0.2, 0.98, 0.18, 0.66, 0.58);
    shape.bezierCurveTo(0.42, 0.88, 0, 0.72, 0, 0.42);

    const geometry = new ExtrudeGeometry(shape, {
      bevelEnabled: true,
      bevelSegments: Math.max(3, Math.floor(qualitySettings.curveSegments / 2)),
      bevelSize: 0.035,
      bevelThickness: 0.055,
      curveSegments: qualitySettings.curveSegments * 2,
      depth: 0.16,
      steps: 1,
    });
    geometry.center();
    return geometry;
  }, [qualitySettings.curveSegments]);
}

function SatinRibbonMaterial({ palette }: { palette: GiftBoxMaterialPalette }) {
  return (
    <meshPhysicalMaterial
      color={palette.ribbon}
      roughness={0.24}
      metalness={0.42}
      clearcoat={0.62}
      clearcoatRoughness={0.18}
      sheen={0.62}
      sheenColor={palette.ribbonLight}
    />
  );
}

function BoxPaperMaterial({ color }: { color: string }) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.52}
      metalness={0.04}
      clearcoat={0.34}
      clearcoatRoughness={0.42}
      sheen={0.26}
    />
  );
}

function Bow({
  palette,
  qualitySettings,
}: {
  palette: GiftBoxMaterialPalette;
  qualitySettings: GiftBoxQualitySettings;
}) {
  return (
    <group position={[0, 0.46, 0.03]}>
      <mesh castShadow rotation={[Math.PI / 2, 0.08, 0.18]} scale={[1.34, 0.55, 0.36]}>
        <torusGeometry
          args={[0.42, 0.085, qualitySettings.sphereSegments, 36]}
        />
        <SatinRibbonMaterial palette={palette} />
      </mesh>
      <mesh castShadow rotation={[Math.PI / 2, -0.08, -0.18]} scale={[1.34, 0.55, 0.36]}>
        <torusGeometry
          args={[0.42, 0.085, qualitySettings.sphereSegments, 36]}
        />
        <SatinRibbonMaterial palette={palette} />
      </mesh>
      <RoundedBox
        args={[0.38, 0.26, 0.34]}
        castShadow
        radius={0.06}
        smoothness={qualitySettings.curveSegments}
      >
        <SatinRibbonMaterial palette={palette} />
      </RoundedBox>
      <RoundedBox
        args={[0.9, 0.12, 0.26]}
        castShadow
        position={[-0.46, -0.1, 0.08]}
        radius={0.035}
        rotation={[0.08, 0.06, -0.34]}
        smoothness={qualitySettings.curveSegments}
      >
        <SatinRibbonMaterial palette={palette} />
      </RoundedBox>
      <RoundedBox
        args={[0.9, 0.12, 0.26]}
        castShadow
        position={[0.46, -0.1, 0.08]}
        radius={0.035}
        rotation={[0.08, -0.06, 0.34]}
        smoothness={qualitySettings.curveSegments}
      >
        <SatinRibbonMaterial palette={palette} />
      </RoundedBox>
      <mesh
        castShadow
        position={[-0.62, -0.18, 0.17]}
        rotation={[0.18, 0.15, -0.52]}
      >
        <coneGeometry args={[0.22, 0.62, 4]} />
        <SatinRibbonMaterial palette={palette} />
      </mesh>
      <mesh
        castShadow
        position={[0.62, -0.18, 0.17]}
        rotation={[0.18, -0.15, 0.52]}
      >
        <coneGeometry args={[0.22, 0.62, 4]} />
        <SatinRibbonMaterial palette={palette} />
      </mesh>
    </group>
  );
}

export function GiftBoxModel({
  state,
  reducedMotion,
  inspectionRotation,
  palette,
  qualitySettings,
}: GiftBoxRenderProps & {
  palette: GiftBoxMaterialPalette;
  qualitySettings: GiftBoxQualitySettings;
}) {
  const { invalidate } = useThree();
  const rootRef = useRef<Group>(null);
  const bodyRef = useRef<Group>(null);
  const lidPivotRef = useRef<Group>(null);
  const lidAssemblyRef = useRef<Group>(null);
  const heartRef = useRef<Mesh>(null);
  const cardRef = useRef<Group>(null);
  const innerGlowRef = useRef<MeshBasicMaterial>(null);
  const beamOneRef = useRef<MeshBasicMaterial>(null);
  const beamTwoRef = useRef<MeshBasicMaterial>(null);
  const openProgressRef = useRef(reducedMotion ? stateTarget(state) : 0);
  const heartGeometry = useHeartGeometry(qualitySettings);

  useFrame(({ clock }, delta) => {
    const elapsed = clock.elapsedTime;
    const target = stateTarget(state);
    const nextProgress = reducedMotion
      ? target
      : openProgressRef.current +
        (target - openProgressRef.current) *
          Math.min(1, 1 - Math.pow(0.001, Math.min(delta, 0.06)));

    openProgressRef.current = nextProgress;
    const open = easeOutCubic(nextProgress);
    const reveal = easeOutCubic((nextProgress - 0.28) / 0.72);
    const idleWeight = 1 - clamp01(open * 1.5);
    const anticipation =
      state === "anticipation" && !reducedMotion
        ? Math.sin(elapsed * 18) * 0.035
        : 0;

    if (rootRef.current) {
      rootRef.current.rotation.x =
        inspectionRotation.x + Math.sin(elapsed * 0.72) * 0.025 * idleWeight;
      rootRef.current.rotation.y =
        inspectionRotation.y + Math.sin(elapsed * 0.55) * 0.07 * idleWeight;
      rootRef.current.rotation.z = Math.sin(elapsed * 0.48) * 0.015 * idleWeight;
      rootRef.current.position.y =
        Math.sin(elapsed * 0.82) * 0.035 * idleWeight - anticipation;
    }

    if (bodyRef.current) {
      bodyRef.current.scale.setScalar(1 + anticipation * 0.8);
    }

    if (lidPivotRef.current) {
      lidPivotRef.current.rotation.x = -1.46 * open - anticipation * 1.2;
      lidPivotRef.current.position.y = 0.04 * open;
    }

    if (lidAssemblyRef.current) {
      lidAssemblyRef.current.rotation.z =
        Math.sin(elapsed * 1.1) * 0.025 * open * (reducedMotion ? 0 : 1);
    }

    if (heartRef.current) {
      heartRef.current.visible = reveal > 0.04;
      heartRef.current.position.y =
        0.42 + reveal * 1.48 + Math.sin(elapsed * 1.6) * 0.04 * reveal;
      heartRef.current.position.z = 0.18 + reveal * 0.18;
      heartRef.current.rotation.y = elapsed * 0.22 * reveal;
      heartRef.current.scale.setScalar(0.001 + reveal * 0.7);
    }

    if (cardRef.current) {
      cardRef.current.visible = reveal > 0.06;
      cardRef.current.position.y = -0.05 + reveal * 1.08;
      cardRef.current.position.z = 0.74 + reveal * 0.2;
      cardRef.current.rotation.x = -0.1 - reveal * 0.06;
      cardRef.current.rotation.y = reveal * 0.08;
      cardRef.current.rotation.z = -0.055;
      cardRef.current.scale.setScalar(0.001 + reveal);
    }

    const lightOpacity = 0.04 + reveal * 0.54 + open * 0.2;
    if (innerGlowRef.current) {
      innerGlowRef.current.opacity = lightOpacity;
    }
    if (beamOneRef.current) {
      beamOneRef.current.opacity = reveal * 0.24;
    }
    if (beamTwoRef.current) {
      beamTwoRef.current.opacity = reveal * 0.18;
    }

    const shouldLoop =
      !reducedMotion &&
      (state === "idle" ||
        state === "inspect" ||
        state === "anticipation" ||
        state === "opening" ||
        Math.abs(target - nextProgress) > 0.006);

    if (shouldLoop) {
      invalidate();
    }
  });

  const visibleSparkles = sparklePositions.slice(0, qualitySettings.sparkleCount);

  return (
    <group ref={rootRef} position={[0, -0.1, 0]} rotation={[0.04, 0, 0]}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.58, 0.18]}>
        <circleGeometry args={[2.85, 64]} />
        <shadowMaterial opacity={0.34} />
      </mesh>

      <group ref={bodyRef}>
        <RoundedBox
          args={[3.62, 1.58, 2.68]}
          castShadow
          receiveShadow
          position={[0, -0.78, 0]}
          radius={0.09}
          smoothness={qualitySettings.curveSegments}
        >
          <BoxPaperMaterial color={palette.box} />
        </RoundedBox>
        <RoundedBox
          args={[3.66, 1.24, 0.06]}
          castShadow
          position={[0, -0.78, 1.37]}
          radius={0.04}
          smoothness={qualitySettings.curveSegments}
        >
          <BoxPaperMaterial color={palette.boxSide} />
        </RoundedBox>
        <RoundedBox
          args={[0.46, 1.66, 0.08]}
          castShadow
          position={[0, -0.78, 1.43]}
          radius={0.03}
          smoothness={qualitySettings.curveSegments}
        >
          <SatinRibbonMaterial palette={palette} />
        </RoundedBox>
        <RoundedBox
          args={[3.72, 0.34, 0.08]}
          castShadow
          position={[0, -0.7, 1.45]}
          radius={0.035}
          smoothness={qualitySettings.curveSegments}
        >
          <SatinRibbonMaterial palette={palette} />
        </RoundedBox>
        <RoundedBox
          args={[0.48, 1.62, 2.78]}
          castShadow
          position={[0, -0.78, 0.02]}
          radius={0.03}
          smoothness={qualitySettings.curveSegments}
        >
          <SatinRibbonMaterial palette={palette} />
        </RoundedBox>
      </group>

      <RoundedBox
        args={[3.28, 0.14, 2.28]}
        position={[0, 0.04, 0]}
        radius={0.05}
        smoothness={qualitySettings.curveSegments}
      >
        <meshStandardMaterial color={palette.inner} roughness={0.74} />
      </RoundedBox>

      <group ref={lidPivotRef} position={[0, 0.13, -1.36]}>
        <group ref={lidAssemblyRef} position={[0, 0, 1.36]}>
          <RoundedBox
            args={[4.12, 0.42, 3.06]}
            castShadow
            receiveShadow
            position={[0, 0.08, 0]}
            radius={0.1}
            smoothness={qualitySettings.curveSegments}
          >
            <BoxPaperMaterial color={palette.lid} />
          </RoundedBox>
          <RoundedBox
            args={[0.48, 0.48, 3.14]}
            castShadow
            position={[0, 0.16, 0]}
            radius={0.035}
            smoothness={qualitySettings.curveSegments}
          >
            <SatinRibbonMaterial palette={palette} />
          </RoundedBox>
          <RoundedBox
            args={[4.2, 0.12, 0.46]}
            castShadow
            position={[0, 0.32, 0]}
            radius={0.035}
            smoothness={qualitySettings.curveSegments}
          >
            <SatinRibbonMaterial palette={palette} />
          </RoundedBox>
          <Bow palette={palette} qualitySettings={qualitySettings} />
        </group>
      </group>

      <mesh position={[0, 0.22, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.72, 48]} />
        <meshBasicMaterial
          ref={innerGlowRef}
          blending={AdditiveBlending}
          color={palette.warmLight}
          depthWrite={false}
          opacity={0.04}
          transparent
        />
      </mesh>
      <mesh position={[-0.42, 0.75, 0.12]} rotation={[-0.62, 0.22, -0.28]}>
        <planeGeometry args={[1.4, 2.4]} />
        <meshBasicMaterial
          ref={beamOneRef}
          blending={AdditiveBlending}
          color={palette.warmLight}
          depthWrite={false}
          opacity={0}
          side={DoubleSide}
          transparent
        />
      </mesh>
      <mesh position={[0.46, 0.72, 0.08]} rotation={[-0.58, -0.22, 0.34]}>
        <planeGeometry args={[1.25, 2.2]} />
        <meshBasicMaterial
          ref={beamTwoRef}
          blending={AdditiveBlending}
          color={palette.heartGlow}
          depthWrite={false}
          opacity={0}
          side={DoubleSide}
          transparent
        />
      </mesh>

      <mesh
        ref={heartRef}
        castShadow
        geometry={heartGeometry}
        position={[0, 0.44, 0.18]}
        visible={false}
      >
        <meshPhysicalMaterial
          color={palette.heart}
          emissive={palette.heart}
          emissiveIntensity={1.2}
          roughness={0.18}
          metalness={0.03}
          clearcoat={0.85}
          clearcoatRoughness={0.1}
        />
      </mesh>

      <group ref={cardRef} position={[0, 0.2, 0.8]} visible={false}>
        <RoundedBox
          args={[2.1, 1.28, 0.08]}
          castShadow
          receiveShadow
          radius={0.055}
          smoothness={qualitySettings.curveSegments}
        >
          <meshPhysicalMaterial
            color={palette.card}
            roughness={0.42}
            metalness={0.02}
            clearcoat={0.18}
            clearcoatRoughness={0.6}
          />
        </RoundedBox>
        <RoundedBox
          args={[2.14, 1.32, 0.03]}
          position={[0, 0, -0.055]}
          radius={0.055}
          smoothness={qualitySettings.curveSegments}
        >
          <meshStandardMaterial color={palette.cardEdge} roughness={0.58} />
        </RoundedBox>
      </group>

      {visibleSparkles.map(([x, y, z], index) => (
        <mesh key={`${x}-${y}-${z}`} position={[x, y, z]}>
          <sphereGeometry
            args={[index % 3 === 0 ? 0.025 : 0.018, 8, 8]}
          />
          <meshBasicMaterial color={palette.particle} />
        </mesh>
      ))}
    </group>
  );
}
