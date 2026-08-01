export type GiftBoxObjectState =
  | "idle"
  | "inspect"
  | "anticipation"
  | "opening"
  | "open"
  | "revealed";

export type PinLockState =
  | "locked"
  | "typing"
  | "verifying"
  | "incorrect"
  | "unlocked";

export type EnvelopeState =
  | "sealed"
  | "opening"
  | "open";

export type CakeVisualState =
  | "lit"
  | "listening"
  | "reacting"
  | "extinguishing"
  | "blown";
