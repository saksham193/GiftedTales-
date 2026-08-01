"use client";

import { motion } from "motion/react";

import type { SceneAtmosphere } from "@/lib/gifts/design/scene-atmospheres";
import { cn } from "@/lib/utils";

const particleLayouts = {
  gift: [
    ["8%", "28%", "spark", "0.9", "0s"],
    ["16%", "64%", "petal", "0.58", "0.2s"],
    ["28%", "14%", "spark", "0.72", "0.8s"],
    ["44%", "72%", "dust", "0.5", "1.1s"],
    ["62%", "20%", "petal", "0.64", "0.5s"],
    ["78%", "55%", "spark", "0.82", "0.7s"],
    ["91%", "18%", "dust", "0.58", "1.4s"],
  ],
  unlock: [
    ["14%", "35%", "dust", "0.4", "0.1s"],
    ["33%", "18%", "spark", "0.48", "0.7s"],
    ["70%", "26%", "dust", "0.36", "0.4s"],
    ["84%", "62%", "spark", "0.5", "1.1s"],
  ],
  parchment: [
    ["12%", "28%", "dust", "0.42", "0.3s"],
    ["28%", "70%", "dust", "0.36", "0.8s"],
    ["69%", "24%", "spark", "0.44", "0.4s"],
    ["82%", "68%", "dust", "0.38", "1.2s"],
  ],
  cake: [
    ["9%", "58%", "flame", "0.74", "0.2s"],
    ["22%", "22%", "spark", "0.62", "0.5s"],
    ["72%", "31%", "flame", "0.66", "0.9s"],
    ["88%", "70%", "dust", "0.42", "1.3s"],
  ],
  memories: [
    ["10%", "18%", "spark", "0.64", "0.2s"],
    ["24%", "62%", "dust", "0.5", "1s"],
    ["49%", "14%", "spark", "0.58", "0.7s"],
    ["69%", "72%", "petal", "0.52", "1.2s"],
    ["88%", "32%", "spark", "0.62", "0.4s"],
  ],
  cinema: [
    ["16%", "42%", "dust", "0.34", "0.2s"],
    ["34%", "24%", "dust", "0.38", "0.8s"],
    ["62%", "34%", "dust", "0.36", "1.2s"],
    ["79%", "58%", "spark", "0.42", "0.5s"],
  ],
  game: [
    ["12%", "26%", "spark", "0.72", "0.2s"],
    ["26%", "72%", "petal", "0.54", "0.7s"],
    ["52%", "22%", "spark", "0.62", "1s"],
    ["74%", "66%", "spark", "0.66", "0.4s"],
    ["88%", "34%", "dust", "0.42", "1.4s"],
  ],
  scratch: [
    ["18%", "23%", "metal", "0.54", "0.1s"],
    ["38%", "66%", "dust", "0.42", "0.8s"],
    ["66%", "22%", "metal", "0.5", "0.5s"],
    ["82%", "64%", "metal", "0.44", "1.1s"],
  ],
  reveal: [
    ["9%", "36%", "petal", "0.58", "0.1s"],
    ["28%", "18%", "spark", "0.7", "0.7s"],
    ["61%", "70%", "petal", "0.54", "1s"],
    ["84%", "26%", "spark", "0.62", "0.4s"],
  ],
  letter: [
    ["12%", "30%", "dust", "0.38", "0.3s"],
    ["31%", "76%", "dust", "0.32", "1s"],
    ["72%", "23%", "flame", "0.48", "0.5s"],
    ["86%", "68%", "dust", "0.36", "1.2s"],
  ],
  finale: [
    ["9%", "18%", "spark", "0.74", "0.1s"],
    ["18%", "74%", "petal", "0.56", "0.5s"],
    ["34%", "30%", "spark", "0.62", "0.9s"],
    ["56%", "66%", "spark", "0.66", "0.3s"],
    ["78%", "24%", "petal", "0.58", "1.1s"],
    ["91%", "68%", "spark", "0.7", "0.7s"],
  ],
} satisfies Record<SceneAtmosphere, readonly (readonly string[])[]>;

type ParticleKind = "spark" | "petal" | "dust" | "flame" | "metal";

function particleClass(kind: ParticleKind) {
  if (kind === "petal") {
    return "h-3 w-6 rounded-[70%_30%_70%_30%] bg-[linear-gradient(135deg,var(--rose-light),var(--rose-dark))] shadow-[0_0_18px_rgba(217,79,130,0.34)]";
  }

  if (kind === "dust") {
    return "h-2 w-2 rounded-full bg-[var(--parchment-light)]/50 shadow-[0_0_16px_rgba(244,223,189,0.22)]";
  }

  if (kind === "flame") {
    return "h-4 w-3 rounded-[55%_45%_52%_48%] bg-[radial-gradient(circle_at_45%_35%,#fff6bf_0,var(--gold-pale)_36%,#d97706_74%,transparent_100%)] shadow-[0_0_20px_rgba(240,200,117,0.5)]";
  }

  if (kind === "metal") {
    return "h-1.5 w-5 rounded-full bg-[linear-gradient(90deg,var(--gold-dark),var(--gold-pale),var(--gold-dark))] shadow-[0_0_16px_rgba(240,200,117,0.35)]";
  }

  return "h-3 w-3 rounded-full bg-[var(--gold-pale)] shadow-[0_0_22px_5px_rgba(240,200,117,0.24)]";
}

export function AmbientParticles({
  atmosphere,
  reducedMotion,
}: {
  atmosphere: SceneAtmosphere;
  reducedMotion: boolean;
}) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {particleLayouts[atmosphere].map(([left, top, kind, opacity, delay], index) => (
        <motion.span
          key={`${atmosphere}-${left}-${top}`}
          className={cn("absolute", particleClass(kind as ParticleKind))}
          style={{ left, top, opacity: Number(opacity) }}
          animate={
            reducedMotion
              ? undefined
              : {
                  opacity: [Number(opacity) * 0.45, Number(opacity), Number(opacity) * 0.55],
                  y: [0, index % 2 === 0 ? -18 : 14, 0],
                  x: [0, index % 3 === 0 ? 10 : -8, 0],
                  rotate: kind === "petal" ? [0, 18, -8] : undefined,
                  scale: [0.82, 1, 0.86],
                }
          }
          transition={{
            duration: 4.8 + (index % 4) * 0.55,
            delay: Number.parseFloat(delay),
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
