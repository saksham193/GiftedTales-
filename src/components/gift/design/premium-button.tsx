import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PremiumButton({
  className,
  children,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      {...props}
      className={cn(
        "min-h-12 rounded-full border border-[#d59a43]/70 bg-[linear-gradient(180deg,rgba(39,15,24,0.96),rgba(12,7,12,0.95))] px-8 font-sans text-base font-extrabold text-[var(--gold-pale)] shadow-[0_18px_46px_rgba(0,0,0,0.34),0_0_30px_rgba(216,166,78,0.16),inset_0_1px_0_rgba(255,245,232,0.16),inset_0_-14px_24px_rgba(99,25,48,0.16)] transition duration-200 motion-safe:hover:-translate-y-0.5 hover:border-[var(--gold-light)] hover:bg-[linear-gradient(180deg,rgba(62,20,35,0.98),rgba(16,8,14,0.98))] hover:text-[var(--ivory)] hover:shadow-[0_22px_58px_rgba(0,0,0,0.38),0_0_36px_rgba(240,200,117,0.22),inset_0_1px_0_rgba(255,245,232,0.2)] focus-visible:ring-[var(--gold-light)]/80 disabled:translate-y-0 disabled:opacity-45",
        className,
      )}
    >
      {children}
    </Button>
  );
}
