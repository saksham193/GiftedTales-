"use client";

import { Heart } from "lucide-react";
import { motion } from "motion/react";

import type { GiftBoxObjectState } from "@/lib/gifts/design/opening-visual-states";

const ribbonGlints = [
  ["28%", "26%", "0.08s"],
  ["51%", "14%", "0.22s"],
  ["70%", "35%", "0.34s"],
] as const;

const floorEmbers = [
  ["16%", "76%", "0.18rem", "0s"],
  ["28%", "82%", "0.12rem", "0.7s"],
  ["44%", "75%", "0.16rem", "0.3s"],
  ["59%", "84%", "0.1rem", "1s"],
  ["76%", "78%", "0.2rem", "0.5s"],
] as const;

const revealSparkles = [
  ["18%", "34%", "0.24rem", 0.08],
  ["29%", "16%", "0.36rem", 0.2],
  ["47%", "22%", "0.18rem", 0.34],
  ["64%", "12%", "0.28rem", 0.14],
  ["80%", "32%", "0.2rem", 0.28],
  ["26%", "64%", "0.16rem", 0.42],
  ["72%", "58%", "0.18rem", 0.36],
] as const;

function isOpenState(state: GiftBoxObjectState) {
  return state === "opening" || state === "open" || state === "revealed";
}

function ClosedGiftBoxFallback({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      <span
        aria-hidden
        className="absolute left-1/2 top-[12%] h-[58%] w-[74%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,224,162,0.18),transparent_64%)] blur-3xl"
      />
      <span
        aria-hidden
        className="absolute bottom-[8%] left-1/2 h-[11%] w-[72%] -translate-x-1/2 rounded-full bg-black/55 blur-xl"
      />
      <span
        aria-hidden
        className="absolute bottom-[18%] left-1/2 h-[34%] w-[62%] -translate-x-1/2 rounded-b-[1.45rem] border border-white/12 bg-[linear-gradient(135deg,#ff7cab_0%,#c31f68_55%,#4b061f_100%)] shadow-[0_34px_70px_rgba(0,0,0,0.58),0_0_36px_rgba(255,78,134,0.18),inset_0_2px_0_rgba(255,255,255,0.22),inset_0_-24px_34px_rgba(30,0,12,0.36)] sm:w-[60%]"
      >
        <span className="absolute -right-[10%] bottom-0 h-full w-[21%] rounded-br-[1.35rem] border-l border-black/24 bg-[linear-gradient(105deg,#86133b,#2e0617)] opacity-85" />
        <span className="absolute -left-[9%] bottom-0 h-full w-[18%] rounded-bl-[1.35rem] border-r border-white/10 bg-[linear-gradient(78deg,#ff8ab1,#9c154a)] opacity-72" />
        <span className="absolute left-1/2 top-0 h-full w-[17%] -translate-x-1/2 bg-[linear-gradient(90deg,#9d5f18,#ffe7a5_34%,#d7972e_68%,#7f4310)] shadow-[inset_5px_0_10px_rgba(255,255,255,0.22),inset_-8px_0_12px_rgba(55,26,0,0.3)]" />
        <span className="absolute left-0 top-[36%] h-[22%] w-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.23),transparent)]" />
        <span className="absolute inset-x-5 bottom-5 flex justify-between">
          {[0, 1, 2, 3].map((dot) => (
            <span key={dot} className="h-2 w-2 rounded-full bg-white/70" />
          ))}
        </span>
      </span>
      <span
        aria-hidden
        className="absolute bottom-[51%] left-1/2 z-20 h-[21%] w-[77%] -translate-x-1/2 rounded-[1.1rem] border border-white/16 bg-[linear-gradient(180deg,#ff99bd_0%,#dc3679_58%,#7a0b34_100%)] shadow-[0_24px_44px_rgba(0,0,0,0.42),0_0_30px_rgba(255,105,168,0.16),inset_0_3px_0_rgba(255,255,255,0.34),inset_0_-16px_22px_rgba(70,2,30,0.28)]"
      >
        <span className="absolute left-1/2 top-0 h-full w-[16%] -translate-x-1/2 bg-[linear-gradient(90deg,#9d5f18,#fff0b8_38%,#d99a32_72%,#7f4310)]" />
        <span className="absolute left-0 top-[42%] h-[20%] w-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.28),transparent)]" />
      </span>
      <span
        aria-hidden
        className="absolute left-[34%] top-[19%] z-30 h-[18%] w-[23%] -translate-x-1/2 -rotate-12 rounded-[64%_36%_56%_44%] border border-white/18 bg-[linear-gradient(135deg,#fff7c8_0%,#eab646_58%,#9d5f18_100%)] shadow-[0_18px_34px_rgba(0,0,0,0.35),0_0_20px_rgba(240,200,117,0.22),inset_0_3px_0_rgba(255,255,255,0.34)]"
      />
      <span
        aria-hidden
        className="absolute right-[34%] top-[19%] z-30 h-[18%] w-[23%] translate-x-1/2 rotate-12 rounded-[36%_64%_44%_56%] border border-white/18 bg-[linear-gradient(225deg,#fff7c8_0%,#eab646_58%,#9d5f18_100%)] shadow-[0_18px_34px_rgba(0,0,0,0.35),0_0_20px_rgba(240,200,117,0.22),inset_0_3px_0_rgba(255,255,255,0.34)]"
      />
      <span
        aria-hidden
        className="absolute left-1/2 top-[22%] z-40 h-[14%] w-[14%] -translate-x-1/2 rounded-full border border-white/18 bg-[linear-gradient(135deg,#fff8cc,#e6b03f_58%,#8e571a)] shadow-[0_16px_34px_rgba(0,0,0,0.34),0_0_28px_rgba(240,200,117,0.24),inset_0_2px_0_rgba(255,255,255,0.34)]"
      />
      {ribbonGlints.map(([left, top, delay]) => (
        <motion.span
          key={`${left}-${top}`}
          aria-hidden
          className="absolute z-50 h-1.5 w-9 rounded-full bg-white/70 blur-[1px]"
          style={{ left, top }}
          animate={
            reducedMotion
              ? undefined
              : { opacity: [0, 0.78, 0], x: [-8, 14, 24] }
          }
          transition={{
            duration: 3,
            delay: Number.parseFloat(delay),
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
      {floorEmbers.map(([left, top, size, delay]) => (
        <motion.span
          key={`${left}-${top}`}
          aria-hidden
          className="absolute rounded-full bg-[#fff0a2] shadow-[0_0_18px_rgba(255,185,67,0.9)]"
          style={{ left, top, width: size, height: size }}
          animate={
            reducedMotion
              ? undefined
              : { opacity: [0.28, 0.95, 0.35], y: [0, -8, 0] }
          }
          transition={{
            duration: 2.7,
            delay: Number.parseFloat(delay),
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </>
  );
}

function OpenGiftBoxFallback({
  primaryWish,
  revealMessage,
  reducedMotion,
}: {
  primaryWish: string;
  revealMessage: string;
  reducedMotion: boolean;
}) {
  return (
    <>
      <span
        aria-hidden
        className="absolute inset-x-[10%] top-[18%] h-[48%] rounded-full bg-[radial-gradient(circle,rgba(255,218,103,0.62),rgba(255,128,67,0.22)_42%,transparent_70%)] blur-3xl"
      />
      <span
        aria-hidden
        className="absolute bottom-[11%] left-1/2 h-[11%] w-[75%] -translate-x-1/2 rounded-full bg-black/62 blur-2xl"
      />
      <motion.span
        aria-hidden
        className="absolute left-1/2 top-[8%] z-40 flex h-[22%] w-[22%] -translate-x-1/2 items-center justify-center text-[#ff5f97]"
        initial={reducedMotion ? false : { opacity: 0, y: 46, scale: 0.72 }}
        animate={{
          opacity: 1,
          y: reducedMotion ? 0 : [0, -10, 0],
          scale: 1,
        }}
        transition={{
          opacity: { duration: reducedMotion ? 0 : 0.36, delay: 0.12 },
          scale: { duration: reducedMotion ? 0 : 0.42, delay: 0.12 },
          y: {
            duration: reducedMotion ? 0 : 3.2,
            delay: 0.45,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
      >
        <span className="absolute h-full w-full rounded-full bg-[#ffd85a]/28 blur-2xl" />
        <Heart
          aria-hidden
          className="relative h-full w-full fill-current drop-shadow-[0_0_34px_rgba(255,105,168,0.82)]"
        />
      </motion.span>
      <motion.div
        className="absolute left-1/2 top-[28%] z-30 w-[min(70%,23rem)] -translate-x-1/2 rotate-[-3deg] rounded-lg border border-[#d89b57]/42 bg-[linear-gradient(135deg,#fff1cc_0%,#f2cfa0_58%,#d7a06b_100%)] px-5 py-5 text-center text-[#34150f] shadow-[0_24px_46px_rgba(0,0,0,0.38),0_0_30px_rgba(255,224,162,0.2),inset_0_1px_0_rgba(255,255,255,0.48)] sm:px-7 sm:py-6"
        initial={reducedMotion ? false : { opacity: 0, y: 50, rotate: -6 }}
        animate={{ opacity: 1, y: 0, rotate: -3 }}
        transition={{
          duration: reducedMotion ? 0 : 0.55,
          delay: 0.18,
          ease: "easeOut",
        }}
      >
        <p className="font-heading text-[clamp(1.15rem,3vw,2rem)] font-bold leading-tight">
          {primaryWish}
        </p>
        <p className="mt-3 text-xs font-semibold leading-5 text-[#774132] sm:text-sm">
          {revealMessage}
        </p>
      </motion.div>
      <span
        aria-hidden
        className="absolute bottom-[19%] left-1/2 z-20 h-[24%] w-[72%] -translate-x-1/2 rounded-b-[1.7rem] border border-white/12 bg-[linear-gradient(160deg,#ff7cab_0%,#be1d62_48%,#4b061f_100%)] shadow-[0_34px_70px_rgba(0,0,0,0.62),0_0_40px_rgba(255,78,134,0.2),inset_0_2px_0_rgba(255,255,255,0.18),inset_0_-25px_36px_rgba(30,0,12,0.34)]"
      >
        <span className="absolute left-1/2 top-0 h-full w-[15%] -translate-x-1/2 bg-[linear-gradient(90deg,#8f5518,#fff0b8_38%,#d99a32_72%,#7f4310)]" />
        <span className="absolute left-0 top-[34%] h-[24%] w-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent)]" />
      </span>
      <span
        aria-hidden
        className="absolute bottom-[41%] left-[16%] z-10 h-[18%] w-[36%] -rotate-12 rounded-[1rem] border border-white/12 bg-[linear-gradient(180deg,#ff8fb8,#aa174f)] shadow-[0_22px_42px_rgba(0,0,0,0.44),inset_0_2px_0_rgba(255,255,255,0.22)]"
      />
      <span
        aria-hidden
        className="absolute bottom-[41%] right-[16%] z-10 h-[18%] w-[36%] rotate-12 rounded-[1rem] border border-white/12 bg-[linear-gradient(180deg,#ff8fb8,#aa174f)] shadow-[0_22px_42px_rgba(0,0,0,0.44),inset_0_2px_0_rgba(255,255,255,0.22)]"
      />
      <span
        aria-hidden
        className="absolute bottom-[34%] left-[6%] z-20 h-[13%] w-[32%] -rotate-[18deg] rounded-[0.9rem] border border-white/12 bg-[linear-gradient(180deg,#f36b9e,#8b103c)] shadow-[0_18px_34px_rgba(0,0,0,0.42)]"
      >
        <span className="absolute left-1/2 top-0 h-full w-[20%] -translate-x-1/2 bg-[linear-gradient(90deg,#8f5518,#f6c75d,#8f5518)]" />
      </span>
      <span
        aria-hidden
        className="absolute bottom-[34%] right-[6%] z-20 h-[13%] w-[32%] rotate-[18deg] rounded-[0.9rem] border border-white/12 bg-[linear-gradient(180deg,#f36b9e,#8b103c)] shadow-[0_18px_34px_rgba(0,0,0,0.42)]"
      >
        <span className="absolute left-1/2 top-0 h-full w-[20%] -translate-x-1/2 bg-[linear-gradient(90deg,#8f5518,#f6c75d,#8f5518)]" />
      </span>
      {revealSparkles.map(([left, top, size, delay]) => (
        <motion.span
          key={`${left}-${top}`}
          aria-hidden
          className="absolute z-50 rounded-full bg-[#fff4a8] shadow-[0_0_20px_rgba(255,216,90,0.95)]"
          style={{ left, top, width: size, height: size }}
          initial={reducedMotion ? false : { opacity: 0, y: 22, scale: 0.45 }}
          animate={{
            opacity: reducedMotion ? 0.8 : [0, 1, 0.25],
            y: reducedMotion ? 0 : [22, -18, -44],
            scale: reducedMotion ? 1 : [0.45, 1.45, 0.8],
          }}
          transition={{
            duration: reducedMotion ? 0 : 1.35,
            delay,
            ease: "easeOut",
          }}
        />
      ))}
    </>
  );
}

export function GiftBoxFallback({
  state,
  primaryWish,
  revealMessage,
  reducedMotion,
}: {
  state: GiftBoxObjectState;
  primaryWish: string;
  revealMessage: string;
  reducedMotion: boolean;
}) {
  return (
    <div className="relative h-full w-full">
      {isOpenState(state) ? (
        <OpenGiftBoxFallback
          primaryWish={primaryWish}
          revealMessage={revealMessage}
          reducedMotion={reducedMotion}
        />
      ) : (
        <ClosedGiftBoxFallback reducedMotion={reducedMotion} />
      )}
    </div>
  );
}
