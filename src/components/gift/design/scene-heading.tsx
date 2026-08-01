import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function SceneKicker({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "font-sans text-sm font-bold leading-6 text-[var(--parchment)]/90 drop-shadow-[0_0_18px_rgba(216,166,78,0.2)]",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function SceneTitle({
  children,
  id,
  className,
}: {
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <h1
      id={id}
      className={cn(
        "font-heading text-balance text-[clamp(2.35rem,5.8vw,5.35rem)] font-bold leading-[0.95] text-[var(--gold-pale)] drop-shadow-[0_0_30px_rgba(216,166,78,0.34)]",
        className,
      )}
    >
      {children}
    </h1>
  );
}
