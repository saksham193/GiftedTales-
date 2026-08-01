"use client";

import { motion } from "motion/react";

/**
 * An original, code-built plush teddy — inspired only by generic teddy-bear
 * proportions (round head, small ears, embroidered snout), not traced from
 * any reference photo. Built as layered SVG so every part can breathe,
 * blink, and sway independently.
 */
export function TeddyBear({
  size = 220,
  reducedMotion = false,
  className,
}: {
  size?: number;
  reducedMotion?: boolean;
  className?: string;
}) {
  return (
    <motion.svg
      viewBox="0 0 220 240"
      width={size}
      height={(size * 240) / 220}
      className={className}
      role="img"
      aria-label="A cuddly plush bear"
      animate={
        reducedMotion
          ? undefined
          : { y: [0, -6, 0], rotate: [-1.2, 1.2, -1.2] }
      }
      transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      style={{ transformOrigin: "50% 85%" }}
    >
      <defs>
        <radialGradient id="teddy-fur" cx="38%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#c98a55" />
          <stop offset="55%" stopColor="#a86a3c" />
          <stop offset="100%" stopColor="#7c4a26" />
        </radialGradient>
        <radialGradient id="teddy-fur-dark" cx="38%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#b57947" />
          <stop offset="100%" stopColor="#6d4020" />
        </radialGradient>
        <radialGradient id="teddy-muzzle" cx="42%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fdf1de" />
          <stop offset="100%" stopColor="#eecfa4" />
        </radialGradient>
        <radialGradient id="teddy-blush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff9db0" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ff9db0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="teddy-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe4b3" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffe4b3" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* soft contact shadow */}
      <ellipse cx="110" cy="228" rx="58" ry="9" fill="#1a0d10" opacity="0.35" />

      {/* legs */}
      <ellipse cx="78" cy="205" rx="26" ry="22" fill="url(#teddy-fur-dark)" />
      <ellipse cx="142" cy="205" rx="26" ry="22" fill="url(#teddy-fur-dark)" />
      <ellipse cx="78" cy="210" rx="14" ry="11" fill="url(#teddy-muzzle)" />
      <ellipse cx="142" cy="210" rx="14" ry="11" fill="url(#teddy-muzzle)" />

      {/* body */}
      <ellipse cx="110" cy="172" rx="52" ry="46" fill="url(#teddy-fur)" />
      <ellipse cx="110" cy="182" rx="26" ry="22" fill="url(#teddy-muzzle)" opacity="0.9" />

      {/* arms */}
      <motion.g
        style={{ transformOrigin: "60px 148px" }}
        animate={reducedMotion ? undefined : { rotate: [-6, 4, -6] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <ellipse cx="52" cy="168" rx="19" ry="34" fill="url(#teddy-fur-dark)" />
        <ellipse cx="46" cy="192" rx="12" ry="10" fill="url(#teddy-muzzle)" />
      </motion.g>
      <motion.g
        style={{ transformOrigin: "160px 148px" }}
        animate={reducedMotion ? undefined : { rotate: [6, -4, 6] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
      >
        <ellipse cx="168" cy="168" rx="19" ry="34" fill="url(#teddy-fur-dark)" />
        <ellipse cx="174" cy="192" rx="12" ry="10" fill="url(#teddy-muzzle)" />
      </motion.g>

      {/* head group: gentle tilt */}
      <motion.g
        style={{ transformOrigin: "110px 108px" }}
        animate={reducedMotion ? undefined : { rotate: [-2.4, 2, -2.4] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* ears */}
        <circle cx="66" cy="62" r="22" fill="url(#teddy-fur-dark)" />
        <circle cx="154" cy="62" r="22" fill="url(#teddy-fur-dark)" />
        <circle cx="66" cy="62" r="11" fill="url(#teddy-muzzle)" />
        <circle cx="154" cy="62" r="11" fill="url(#teddy-muzzle)" />

        {/* head */}
        <circle cx="110" cy="100" r="62" fill="url(#teddy-fur)" />
        <circle cx="110" cy="100" r="62" fill="none" stroke="url(#teddy-rim)" strokeWidth="3" />

        {/* muzzle */}
        <ellipse cx="110" cy="120" rx="34" ry="26" fill="url(#teddy-muzzle)" />

        {/* blush */}
        <ellipse cx="72" cy="118" rx="13" ry="8" fill="url(#teddy-blush)" />
        <ellipse cx="148" cy="118" rx="13" ry="8" fill="url(#teddy-blush)" />

        {/* eyes with blink */}
        <motion.g
          animate={
            reducedMotion
              ? undefined
              : { scaleY: [1, 1, 0.08, 1, 1, 1, 1] }
          }
          transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.42, 0.46, 0.5, 0.9, 0.95, 1], ease: "easeInOut" }}
          style={{ transformOrigin: "110px 96px" }}
        >
          <circle cx="88" cy="96" r="7" fill="#3b2213" />
          <circle cx="132" cy="96" r="7" fill="#3b2213" />
          <circle cx="90.5" cy="93.5" r="2.1" fill="#fff" opacity="0.9" />
          <circle cx="134.5" cy="93.5" r="2.1" fill="#fff" opacity="0.9" />
        </motion.g>

        {/* eyebrows / lids hint */}
        <path d="M80 84 Q88 79 96 84" stroke="#5a3720" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M124 84 Q132 79 140 84" stroke="#5a3720" strokeWidth="2.2" fill="none" strokeLinecap="round" />

        {/* nose + mouth */}
        <ellipse cx="110" cy="112" rx="9" ry="6.5" fill="#3b2213" />
        <path d="M110 118 L110 124" stroke="#5a3720" strokeWidth="2" strokeLinecap="round" />
        <motion.path
          d="M96 128 Q110 140 124 128"
          stroke="#5a3720"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
          animate={reducedMotion ? undefined : { d: ["M96 128 Q110 138 124 128", "M96 128 Q110 142 124 128", "M96 128 Q110 138 124 128"] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.g>
    </motion.svg>
  );
}
