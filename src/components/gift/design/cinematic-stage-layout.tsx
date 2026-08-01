import type { ReactNode } from "react";

import { StageKicker, StageTitle } from "@/components/gift/journey/journey-visuals";
import { cn } from "@/lib/utils";

export function CinematicStageLayout({
  title,
  titleId,
  subtitle,
  kicker,
  hero,
  instruction,
  action,
  headerAdornment,
  className,
  headerClassName,
  heroClassName,
  footerClassName,
}: {
  title?: ReactNode;
  titleId?: string;
  subtitle?: ReactNode;
  kicker?: ReactNode;
  hero: ReactNode;
  instruction?: ReactNode;
  action?: ReactNode;
  headerAdornment?: ReactNode;
  className?: string;
  headerClassName?: string;
  heroClassName?: string;
  footerClassName?: string;
}) {
  return (
    <div
      className={cn(
        "grid w-full min-w-0 grid-rows-[auto_minmax(0,1fr)_auto] items-center gap-4 sm:gap-5",
        className,
      )}
    >
      <div className={cn("relative z-20 mx-auto w-full max-w-5xl", headerClassName)}>
        {kicker ? <StageKicker className="mb-3">{kicker}</StageKicker> : null}
        {headerAdornment}
        {title ? (
          <StageTitle
            id={titleId}
            className="mx-auto max-w-5xl text-balance text-[clamp(2rem,4.8vw,4.25rem)] leading-[0.98]"
          >
            {title}
          </StageTitle>
        ) : null}
        {subtitle ? (
          <p className="mx-auto mt-3 max-w-3xl text-pretty font-sans text-[clamp(0.95rem,1.65vw,1.3rem)] font-semibold leading-relaxed text-[var(--parchment-light)]">
            {subtitle}
          </p>
        ) : null}
      </div>
      <div
        className={cn(
          "relative z-10 flex min-h-0 w-full items-center justify-center",
          heroClassName,
        )}
      >
        {hero}
      </div>
      {(instruction || action) ? (
        <div
          className={cn(
            "relative z-20 mx-auto flex w-full max-w-3xl flex-col items-center gap-4",
            footerClassName,
          )}
        >
          {instruction}
          {action}
        </div>
      ) : null}
    </div>
  );
}
