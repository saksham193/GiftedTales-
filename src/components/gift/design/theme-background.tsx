"use client";

/* eslint-disable @next/next/no-img-element -- Decorative theme backgrounds use generated local WebP art direction with picture/source. */

import type { CSSProperties } from "react";

import { getGiftTheme } from "@/lib/gifts/design/theme-registry";
import type {
  GiftThemeDefinition,
  GiftThemeId,
  ThemeAnimationProfile,
} from "@/lib/gifts/design/theme-types";
import { cn } from "@/lib/utils";

type ThemeBackgroundVariant = "responsive" | "mobile" | "desktop" | "thumbnail";

type MotionPoint = {
  left: string;
  top: string;
  size: string;
  opacity: number;
  delay: string;
  duration: string;
  kind: "spark" | "star" | "firefly" | "snow" | "confetti" | "heart" | "neon" | "trail" | "glow";
};

const profilePoints = {
  "classic-glow": [
    { left: "12%", top: "20%", size: "0.7rem", opacity: 0.72, delay: "0s", duration: "8s", kind: "glow" },
    { left: "25%", top: "68%", size: "0.42rem", opacity: 0.62, delay: "1.3s", duration: "9s", kind: "spark" },
    { left: "74%", top: "24%", size: "0.54rem", opacity: 0.68, delay: "0.7s", duration: "8.6s", kind: "spark" },
    { left: "86%", top: "72%", size: "0.66rem", opacity: 0.58, delay: "2s", duration: "10s", kind: "glow" },
  ],
  "galaxy-stars": [
    { left: "14%", top: "19%", size: "0.2rem", opacity: 0.78, delay: "0s", duration: "5s", kind: "star" },
    { left: "31%", top: "38%", size: "0.18rem", opacity: 0.64, delay: "1.1s", duration: "6s", kind: "star" },
    { left: "57%", top: "16%", size: "0.22rem", opacity: 0.76, delay: "0.6s", duration: "5.8s", kind: "star" },
    { left: "82%", top: "58%", size: "0.16rem", opacity: 0.62, delay: "1.7s", duration: "7s", kind: "star" },
    { left: "68%", top: "76%", size: "0.24rem", opacity: 0.68, delay: "2.4s", duration: "6.8s", kind: "star" },
  ],
  "emerald-fireflies": [
    { left: "16%", top: "34%", size: "0.5rem", opacity: 0.72, delay: "0.1s", duration: "8s", kind: "firefly" },
    { left: "28%", top: "72%", size: "0.42rem", opacity: 0.62, delay: "1s", duration: "9.2s", kind: "firefly" },
    { left: "67%", top: "29%", size: "0.48rem", opacity: 0.68, delay: "1.8s", duration: "8.7s", kind: "firefly" },
    { left: "84%", top: "64%", size: "0.38rem", opacity: 0.58, delay: "2.2s", duration: "10s", kind: "firefly" },
  ],
  "frost-snow": [
    { left: "12%", top: "-8%", size: "0.24rem", opacity: 0.66, delay: "0s", duration: "12s", kind: "snow" },
    { left: "31%", top: "-12%", size: "0.16rem", opacity: 0.5, delay: "1.3s", duration: "14s", kind: "snow" },
    { left: "54%", top: "-6%", size: "0.2rem", opacity: 0.58, delay: "2.4s", duration: "13s", kind: "snow" },
    { left: "76%", top: "-10%", size: "0.18rem", opacity: 0.54, delay: "0.8s", duration: "15s", kind: "snow" },
    { left: "91%", top: "-5%", size: "0.22rem", opacity: 0.62, delay: "3s", duration: "12.8s", kind: "snow" },
  ],
  "midnight-fireflies": [
    { left: "18%", top: "58%", size: "0.5rem", opacity: 0.7, delay: "0s", duration: "9s", kind: "firefly" },
    { left: "36%", top: "28%", size: "0.38rem", opacity: 0.56, delay: "1.5s", duration: "10s", kind: "firefly" },
    { left: "72%", top: "35%", size: "0.45rem", opacity: 0.62, delay: "0.9s", duration: "8.8s", kind: "firefly" },
    { left: "84%", top: "70%", size: "0.42rem", opacity: 0.58, delay: "2.3s", duration: "9.6s", kind: "firefly" },
  ],
  "party-confetti": [
    { left: "12%", top: "-12%", size: "0.58rem", opacity: 0.62, delay: "0s", duration: "12s", kind: "confetti" },
    { left: "29%", top: "-7%", size: "0.5rem", opacity: 0.5, delay: "1.4s", duration: "13s", kind: "confetti" },
    { left: "48%", top: "-10%", size: "0.66rem", opacity: 0.58, delay: "2.1s", duration: "12.6s", kind: "confetti" },
    { left: "70%", top: "-6%", size: "0.48rem", opacity: 0.48, delay: "0.8s", duration: "14s", kind: "confetti" },
    { left: "88%", top: "-14%", size: "0.56rem", opacity: 0.56, delay: "2.7s", duration: "13.4s", kind: "confetti" },
  ],
  "floating-hearts": [
    { left: "13%", top: "92%", size: "0.7rem", opacity: 0.5, delay: "0s", duration: "14s", kind: "heart" },
    { left: "32%", top: "86%", size: "0.54rem", opacity: 0.42, delay: "2s", duration: "15s", kind: "heart" },
    { left: "74%", top: "90%", size: "0.64rem", opacity: 0.46, delay: "1.2s", duration: "14.4s", kind: "heart" },
  ],
  "neon-hearts": [
    { left: "16%", top: "78%", size: "0.9rem", opacity: 0.54, delay: "0s", duration: "6s", kind: "neon" },
    { left: "78%", top: "34%", size: "0.68rem", opacity: 0.42, delay: "1.3s", duration: "7s", kind: "neon" },
    { left: "54%", top: "84%", size: "0.48rem", opacity: 0.38, delay: "2.1s", duration: "7.4s", kind: "neon" },
  ],
  "sparkle-trails": [
    { left: "18%", top: "70%", size: "0.3rem", opacity: 0.66, delay: "0s", duration: "9s", kind: "trail" },
    { left: "34%", top: "80%", size: "0.22rem", opacity: 0.52, delay: "1.2s", duration: "10s", kind: "trail" },
    { left: "62%", top: "24%", size: "0.26rem", opacity: 0.62, delay: "0.7s", duration: "8.8s", kind: "trail" },
    { left: "84%", top: "64%", size: "0.32rem", opacity: 0.56, delay: "2s", duration: "9.8s", kind: "trail" },
  ],
  "paired-hearts": [
    { left: "22%", top: "88%", size: "0.58rem", opacity: 0.42, delay: "0.2s", duration: "15s", kind: "heart" },
    { left: "72%", top: "84%", size: "0.66rem", opacity: 0.44, delay: "1.7s", duration: "14s", kind: "heart" },
    { left: "48%", top: "24%", size: "0.38rem", opacity: 0.38, delay: "2.8s", duration: "16s", kind: "heart" },
  ],
} satisfies Record<ThemeAnimationProfile, readonly MotionPoint[]>;

const motionClassByKind: Record<MotionPoint["kind"], string> = {
  spark: "gift-theme-float",
  star: "gift-theme-twinkle",
  firefly: "gift-theme-float",
  snow: "gift-theme-fall",
  confetti: "gift-theme-fall",
  heart: "gift-theme-rise",
  neon: "gift-theme-pulse",
  trail: "gift-theme-drift",
  glow: "gift-theme-pulse",
};

function pointClass(kind: MotionPoint["kind"]) {
  if (kind === "heart") {
    return "gift-theme-heart";
  }

  if (kind === "confetti") {
    return "gift-theme-confetti rounded-[0.12rem] bg-[linear-gradient(135deg,var(--theme-secondary),var(--theme-primary))]";
  }

  if (kind === "snow") {
    return "rounded-full bg-white/85 shadow-[0_0_14px_rgba(255,255,255,0.45)]";
  }

  if (kind === "star") {
    return "rounded-full bg-white shadow-[0_0_18px_4px_var(--theme-secondary)]";
  }

  if (kind === "neon") {
    return "gift-theme-heart border border-[var(--theme-secondary)] bg-transparent shadow-[0_0_24px_var(--theme-secondary)]";
  }

  if (kind === "trail") {
    return "rounded-full bg-[var(--theme-secondary)] shadow-[0_0_24px_6px_var(--theme-secondary)]";
  }

  if (kind === "firefly") {
    return "rounded-full bg-[var(--theme-secondary)] shadow-[0_0_22px_7px_var(--theme-secondary)]";
  }

  return "rounded-full bg-[var(--theme-secondary)] shadow-[0_0_24px_8px_var(--theme-secondary)]";
}

function imageSourceForVariant(theme: GiftThemeDefinition, variant: ThemeBackgroundVariant) {
  if (variant === "desktop") {
    return theme.assets.desktop;
  }

  if (variant === "thumbnail") {
    return theme.assets.thumbnail;
  }

  return theme.assets.mobile;
}

function objectPositionForVariant(theme: GiftThemeDefinition, variant: ThemeBackgroundVariant) {
  if (variant === "desktop") {
    return theme.background.desktopPosition;
  }

  if (variant === "thumbnail") {
    return theme.background.previewPosition;
  }

  return theme.background.mobilePosition;
}

function MotionLayer({
  theme,
  reducedMotion,
}: {
  theme: GiftThemeDefinition;
  reducedMotion: boolean;
}) {
  if (reducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden
      className="gift-theme-animation pointer-events-none absolute inset-0 overflow-hidden"
      data-animation-profile={theme.animation.profile}
    >
      {profilePoints[theme.animation.profile].map((point, index) => (
        <span
          key={`${theme.id}-${point.left}-${point.top}-${index}`}
          className={cn(
            "gift-theme-motion absolute block",
            motionClassByKind[point.kind],
            pointClass(point.kind),
          )}
          style={
            {
              left: point.left,
              top: point.top,
              width: point.size,
              height: point.size,
              opacity: point.opacity * theme.animation.intensity,
              animationDelay: point.delay,
              "--theme-motion-duration": point.duration,
            } as CSSProperties & Record<string, string | number>
          }
        />
      ))}
    </div>
  );
}

export function ThemeBackground({
  themeId,
  variant = "responsive",
  reducedMotion = false,
  className,
  priority = false,
}: {
  themeId?: GiftThemeId | string;
  variant?: ThemeBackgroundVariant;
  reducedMotion?: boolean;
  className?: string;
  priority?: boolean;
}) {
  const theme = getGiftTheme(themeId);
  const forcedSource = imageSourceForVariant(theme, variant);
  const forcedPosition = objectPositionForVariant(theme, variant);
  const overlay = theme.overlay;

  const rootStyle = {
    background: theme.fallbackGradient,
    "--theme-primary": theme.palette.primary,
    "--theme-secondary": theme.palette.secondary,
    "--theme-accent": theme.palette.accent,
    "--theme-mobile-position": theme.background.mobilePosition,
    "--theme-desktop-position": theme.background.desktopPosition,
    "--theme-preview-position": theme.background.previewPosition,
  } as CSSProperties & Record<string, string>;

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      data-theme-background={theme.id}
      data-theme-background-variant={variant}
      style={rootStyle}
    >
      {variant === "responsive" ? (
        <picture>
          <source media="(min-width: 768px)" srcSet={theme.assets.desktop} />
          <img
            src={theme.assets.mobile}
            alt=""
            draggable={false}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="gift-theme-background__image absolute inset-0 h-full w-full object-cover"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        </picture>
      ) : (
        <img
          src={forcedSource}
          alt=""
          draggable={false}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: forcedPosition }}
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      )}

      <div
        className="absolute inset-0"
        style={{
          backgroundColor: overlay.tint,
          opacity: overlay.tintOpacity,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: [
            `radial-gradient(circle at 50% 42%, rgba(0,0,0,${overlay.centerShade}) 0%, rgba(0,0,0,${overlay.centerShade * 0.45}) 34%, transparent 62%)`,
            `radial-gradient(ellipse at 50% 100%, rgba(0,0,0,${overlay.bottomShade}) 0%, transparent 58%)`,
            `radial-gradient(ellipse at center, transparent 48%, rgba(0,0,0,${overlay.edgeShade}) 100%)`,
          ].join(", "),
        }}
      />
      <MotionLayer theme={theme} reducedMotion={reducedMotion} />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08),transparent_28%,rgba(0,0,0,0.18))]" />
      <div className="gift-theme-noise absolute inset-0 opacity-[0.18]" />
    </div>
  );
}
