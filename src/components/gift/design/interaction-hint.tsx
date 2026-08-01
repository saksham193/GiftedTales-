import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export function InteractionHint({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      {...props}
      className={cn(
        "rounded-full border border-[var(--glass-border)] bg-[rgba(7,5,9,0.58)] px-5 py-3 font-sans text-sm font-bold text-[var(--muted-rose)] shadow-[inset_0_1px_0_rgba(255,245,232,0.06)]",
        className,
      )}
    />
  );
}
