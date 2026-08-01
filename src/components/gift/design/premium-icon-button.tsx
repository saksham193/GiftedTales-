import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

export function PremiumIconButton({
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass)] text-[var(--gold-pale)] shadow-[0_14px_36px_rgba(0,0,0,0.28),0_0_20px_rgba(216,166,78,0.12)] backdrop-blur-md transition hover:border-[var(--gold-light)] hover:text-[var(--ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-light)]/80 disabled:opacity-35",
        className,
      )}
    >
      {children}
    </button>
  );
}
