import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export function SceneCard({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "rounded-2xl border border-[var(--glass-border)] bg-[var(--glass)] shadow-[0_28px_80px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,245,232,0.08)] backdrop-blur-md",
        className,
      )}
    />
  );
}
