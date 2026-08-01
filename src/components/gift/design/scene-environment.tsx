"use client";

import type { CSSProperties, ReactNode } from "react";

import { ThemeBackground } from "@/components/gift/design/theme-background";
import {
  getGiftTheme,
  getGiftVisualTheme,
} from "@/lib/gifts/design/theme-registry";
import type { SceneAtmosphere } from "@/lib/gifts/design/scene-atmospheres";
import { cn } from "@/lib/utils";

const atmosphereBackgrounds = {
  gift: "radial-gradient(circle at 50% 38%, rgba(217,79,130,0.16), transparent 28%), radial-gradient(ellipse at 50% 100%, rgba(74,16,38,0.72), transparent 58%), linear-gradient(180deg, #070509 0%, #0d080e 48%, #310b1a 100%)",
  unlock: "radial-gradient(circle at 50% 38%, rgba(216,166,78,0.16), transparent 24%), radial-gradient(ellipse at 50% 100%, rgba(49,11,26,0.62), transparent 58%), linear-gradient(180deg, #040305 0%, #0b070c 54%, #180812 100%)",
  parchment: "radial-gradient(circle at 50% 42%, rgba(232,201,157,0.14), transparent 30%), radial-gradient(ellipse at 50% 100%, rgba(74,16,38,0.5), transparent 58%), linear-gradient(180deg, #080509 0%, #120811 52%, #2a0d18 100%)",
  cake: "radial-gradient(circle at 50% 44%, rgba(240,200,117,0.18), transparent 30%), radial-gradient(ellipse at 50% 100%, rgba(74,16,38,0.74), transparent 62%), linear-gradient(180deg, #070509 0%, #120810 50%, #3a0b18 100%)",
  memories: "radial-gradient(circle at 50% 30%, rgba(240,200,117,0.12), transparent 26%), radial-gradient(ellipse at 50% 100%, rgba(49,11,26,0.66), transparent 62%), linear-gradient(180deg, #060407 0%, #0f080e 48%, #2a0c17 100%)",
  cinema: "radial-gradient(ellipse at 38% 42%, rgba(240,200,117,0.12), transparent 34%), radial-gradient(ellipse at 50% 100%, rgba(49,11,26,0.6), transparent 62%), linear-gradient(180deg, #030303 0%, #070508 54%, #160912 100%)",
  game: "radial-gradient(circle at 50% 36%, rgba(217,79,130,0.15), transparent 26%), radial-gradient(ellipse at 50% 100%, rgba(74,16,38,0.72), transparent 62%), linear-gradient(180deg, #070509 0%, #120712 48%, #360b1a 100%)",
  scratch: "radial-gradient(circle at 50% 42%, rgba(216,166,78,0.16), transparent 28%), radial-gradient(ellipse at 50% 100%, rgba(49,11,26,0.7), transparent 62%), linear-gradient(180deg, #070509 0%, #12080f 52%, #2b0a16 100%)",
  reveal: "radial-gradient(circle at 50% 38%, rgba(245,139,178,0.18), transparent 26%), radial-gradient(ellipse at 50% 100%, rgba(74,16,38,0.78), transparent 60%), linear-gradient(180deg, #070509 0%, #12070f 50%, #3c0c1c 100%)",
  letter: "radial-gradient(circle at 58% 34%, rgba(232,201,157,0.16), transparent 28%), radial-gradient(ellipse at 50% 100%, rgba(61,28,12,0.45), transparent 62%), linear-gradient(180deg, #070509 0%, #12080e 50%, #2a0c12 100%)",
  finale: "radial-gradient(circle at 50% 38%, rgba(245,139,178,0.18), transparent 28%), radial-gradient(ellipse at 50% 100%, rgba(74,16,38,0.86), transparent 64%), linear-gradient(180deg, #050406 0%, #0d070d 45%, #360914 100%)",
} satisfies Record<SceneAtmosphere, string>;

export function SceneEnvironment({
  atmosphere,
  reducedMotion,
  children,
  className,
  themeId,
  style,
}: {
  atmosphere: SceneAtmosphere;
  reducedMotion: boolean;
  children: ReactNode;
  className?: string;
  themeId?: string;
  style?: CSSProperties;
}) {
  const visualTheme = getGiftVisualTheme();
  const backgroundTheme = getGiftTheme(themeId);

  return (
    <div
      className={cn("gift-experience-root relative overflow-hidden bg-[var(--midnight-black)] text-[var(--ivory)]", className)}
      style={{
        background: backgroundTheme.fallbackGradient,
        ...visualTheme.cssVariables,
        "--gift-background": backgroundTheme.fallbackGradient,
        "--gift-primary": backgroundTheme.palette.primary,
        "--gift-secondary": backgroundTheme.palette.secondary,
        "--gift-text": backgroundTheme.palette.text,
        ...style,
      } as CSSProperties}
      data-gift-theme={backgroundTheme.id}
      data-atmosphere={atmosphere}
    >
      <ThemeBackground
        themeId={backgroundTheme.id}
        reducedMotion={reducedMotion}
        priority
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-35 mix-blend-soft-light"
        style={{ background: atmosphereBackgrounds[atmosphere] }}
      />
      {children}
    </div>
  );
}
