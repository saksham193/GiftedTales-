"use client";

import { motion } from "motion/react";
import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { giftMotionTokens } from "@/lib/gifts/design/motion-tokens";

type MotionDivProps = ComponentPropsWithoutRef<typeof motion.div>;

interface SceneTransitionProps
  extends Omit<
    MotionDivProps,
    "animate" | "children" | "custom" | "exit" | "initial" | "transition"
  > {
  children: ReactNode;
  reducedMotion: boolean;
  direction: 1 | -1;
}

export const SceneTransition = forwardRef<HTMLDivElement, SceneTransitionProps>(function SceneTransition({
  children,
  reducedMotion,
  direction,
  ...props
}, ref) {
  return (
    <motion.div
      {...props}
      ref={ref}
      custom={direction}
      initial={reducedMotion ? false : { opacity: 0, x: direction * 28, scale: 0.985 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={
        reducedMotion
          ? undefined
          : { opacity: 0, x: direction * -28, scale: 0.985 }
      }
      transition={{
        duration: reducedMotion ? 0 : giftMotionTokens.stage.enter,
        ease: giftMotionTokens.easeOut,
      }}
    >
      {children}
    </motion.div>
  );
});
