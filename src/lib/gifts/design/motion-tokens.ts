export const giftMotionTokens = {
  easeOut: [0.16, 1, 0.3, 1] as const,
  easeSoft: [0.22, 1, 0.36, 1] as const,
  stage: {
    enter: 0.42,
    exit: 0.28,
    object: 0.58,
  },
  spring: {
    gentle: { stiffness: 140, damping: 18, mass: 0.65 },
    physical: { stiffness: 118, damping: 13, mass: 0.72 },
  },
};
