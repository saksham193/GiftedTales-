import type { DraftMediaReference } from "@/lib/gifts/draft-schema";
import { cakeFlavors } from "@/lib/gifts/design/cake-flavors";
import {
  giftThemeOptions,
  getGiftTheme,
} from "@/lib/gifts/design/theme-registry";
import type { GiftThemeId } from "@/lib/gifts/design/theme-types";

export const builderSteps = [
  {
    id: "recipient",
    prefix: "Who is this ",
    emphasis: "for",
    suffix: "",
    description: "Tell us who the journey is for. Your details are kept private.",
  },
  {
    id: "theme",
    prefix: "Pick a ",
    emphasis: "theme",
    suffix: "",
    description: "The background, glow and accent colors for the whole journey.",
  },
  {
    id: "wrap",
    prefix: "Pick a gift ",
    emphasis: "wrap",
    suffix: "",
    description:
      "The gift they unwrap first, a 3D box or an envelope, and its colors.",
  },
  {
    id: "cake",
    prefix: "Choose a ",
    emphasis: "cake",
    suffix: "",
    description: "The frosting flavor for their birthday cake.",
  },
  {
    id: "welcome",
    prefix: "Their first ",
    emphasis: "welcome",
    suffix: "",
    description: "The opening line they will see when the curtains part.",
  },
  {
    id: "mood",
    prefix: "Set the ",
    emphasis: "mood",
    suffix: "",
    description: "Add a song that plays softly through the whole journey.",
  },
  {
    id: "memories",
    prefix: "Your favorite ",
    emphasis: "memories",
    suffix: "",
    description:
      "Photos with little captions, drag your finger to swipe through them.",
  },
  {
    id: "game",
    prefix: "Pick a little ",
    emphasis: "game",
    suffix: "",
    description: "A quick interactive moment they solve to continue.",
  },
  {
    id: "wishes",
    prefix: "Pop a little ",
    emphasis: "wish",
    suffix: "",
    description:
      "Tap balloons to reveal little wishes, add as many as you like.",
  },
  {
    id: "surprise",
    prefix: "One last ",
    emphasis: "surprise",
    suffix: "",
    description: "A foil scratch card that reveals an image and a short message.",
  },
  {
    id: "letter",
    prefix: "A handwritten ",
    emphasis: "letter",
    suffix: "",
    description:
      "The final letter, typed out one character at a time, in handwriting.",
  },
] as const;

export const themeOptions = giftThemeOptions;

export const wrapOptions = [
  {
    id: "classic-pink",
    icon: "🎁",
    title: "Classic Pink",
    description: "The original hot-pink wrap with a gold bow.",
    box: "#e23b8b",
    lid: "#ff75b3",
    ribbon: "#f1c84b",
    shadow: "#8f0f4a",
  },
  {
    id: "royal-gold",
    icon: "👑",
    title: "Royal Gold",
    description: "Deep navy box wrapped in a shimmering gold ribbon.",
    box: "#14245a",
    lid: "#263c86",
    ribbon: "#f7d46b",
    shadow: "#071232",
  },
  {
    id: "mint-silver",
    icon: "🤍",
    title: "Mint & Silver",
    description: "Soft mint green box with a cool silver bow.",
    box: "#75d9aa",
    lid: "#a8f0cd",
    ribbon: "#edf2f7",
    shadow: "#23664d",
  },
  {
    id: "rainbow-pop",
    icon: "🌈",
    title: "Rainbow Pop",
    description: "A different bright color on every face, white bow.",
    box: "#ff5c91",
    lid: "#ff8ab5",
    ribbon: "#ffffff",
    shadow: "#8842d5",
  },
] as const;

export const cakeOptions = [
  { icon: "🎂", ...cakeFlavors["classic-pink"] },
  { icon: "🍫", ...cakeFlavors.chocolate },
  { icon: "🧁", ...cakeFlavors.vanilla },
  { icon: "🌈", ...cakeFlavors.rainbow },
  { icon: "💗", ...cakeFlavors["red-velvet"] },
] as const;

export const audioOptions = [
  {
    id: "dooron",
    icon: "🎂",
    title: "Dooron Dooron Main",
    description: "The original default track.",
  },
  {
    id: "soft-warm",
    icon: "🎹",
    title: "Soft & Warm",
    description: "A soft, warm alternative.",
  },
  {
    id: "gentle-upbeat",
    icon: "🎻",
    title: "Gentle & Upbeat",
    description: "A gentle, upbeat alternative.",
  },
  {
    id: "custom",
    icon: "🎧",
    title: "Custom song",
    description: "Your own link or upload.",
  },
] as const;

export const memoryLayoutOptions = [
  { id: "polaroid", label: "Polaroid", icon: "🖼️" },
  { id: "cinema", label: "Cinema", icon: "🎬" },
  { id: "scrapbook", label: "Scrapbook", icon: "📓" },
] as const;

export const gameOptions = [
  { id: "sliding-puzzle", label: "Sliding Puzzle", icon: "🧩" },
  { id: "memory-match", label: "Memory Match", icon: "🎀" },
] as const;

export type ThemeId = GiftThemeId;
export type WrapId = (typeof wrapOptions)[number]["id"];
export type CakeId = (typeof cakeOptions)[number]["id"];
export type AudioId = (typeof audioOptions)[number]["id"];
export type MemoryLayoutId = (typeof memoryLayoutOptions)[number]["id"];
export type GameId = (typeof gameOptions)[number]["id"];
export type GiftObjectType = "box" | "envelope";

export interface MemoryDraft {
  id: string;
  caption: string;
  imageUrl: string;
  previewUrl?: string;
  media?: DraftMediaReference;
}

export interface StableWishDraft {
  id: string;
  text: string;
}

export type WishDraft = string | StableWishDraft;

export interface BuilderDraft {
  recipientName: string;
  birthday: string;
  pinEnabled: boolean;
  pinConfigured?: boolean;
  pin: string;
  pinHint: string;
  themeId: ThemeId;
  giftType: GiftObjectType;
  wrapId: WrapId;
  cakeId: CakeId;
  introTitle: string;
  introSubtitle: string;
  audioId: AudioId;
  customAudioUrl: string;
  customAudioMedia?: DraftMediaReference;
  memoryLayoutId: MemoryLayoutId;
  memories: MemoryDraft[];
  gameId: GameId;
  puzzleImageUrl: string;
  puzzlePreviewUrl?: string;
  puzzleMedia?: DraftMediaReference;
  wishes: WishDraft[];
  surpriseTitle: string;
  surpriseMessage: string;
  surpriseImageUrl: string;
  surprisePreviewUrl?: string;
  surpriseMedia?: DraftMediaReference;
  letterGreeting: string;
  letterBody: string;
  letterSignOff: string;
  createStatus?: string;
}

export const initialBuilderDraft: BuilderDraft = {
  recipientName: "Cutiepiee",
  birthday: "2007-06-25",
  pinEnabled: false,
  pinConfigured: false,
  pin: "",
  pinHint: "",
  themeId: "classic",
  giftType: "box",
  wrapId: "classic-pink",
  cakeId: "classic-pink",
  introTitle: "There's something special I want to tell you...",
  introSubtitle: "that's why I made something special for you...",
  audioId: "dooron",
  customAudioUrl: "",
  memoryLayoutId: "polaroid",
  memories: [
    {
      id: "memory-1",
      caption: "Our first adventure together 🌸",
      imageUrl: "/images/placeholders/memory-1.svg",
    },
    {
      id: "memory-2",
      caption: "Stargazing till midnight ✨",
      imageUrl: "/images/placeholders/memory-2.svg",
    },
    {
      id: "memory-3",
      caption: "Every little laugh became a memory 💛",
      imageUrl: "/images/placeholders/memory-3.svg",
    },
    {
      id: "memory-4",
      caption: "Ice cream and sunshine 🌞",
      imageUrl: "/images/placeholders/puzzle-birthday.svg",
    },
  ],
  gameId: "sliding-puzzle",
  puzzleImageUrl: "/images/placeholders/puzzle-birthday.svg",
  wishes: [
    "You make my whole world brighter 🌞",
    "Thank you for every single laugh 😄",
    "You are my favourite person, always 💕",
    "Here is to so many more years together 🙏",
    "You deserve the entire universe 🌌",
    "I am the luckiest, because of you ✨",
  ],
  surpriseTitle: "Happy Birthday! 🎉",
  surpriseMessage: "You found the hidden surprise 💝",
  surpriseImageUrl: "/images/placeholders/memory-3.svg",
  letterGreeting: "My dearest,",
  letterBody:
    "On this very special day, I want you to know how deeply you are loved. Every single moment I spend with you feels like a beautiful dream I never want to wake up from.\nYou make every ordinary day feel extraordinary. Your smile is my favourite thing in the entire world, and your laugh is the most beautiful sound I have ever heard.\nThank you for being you. Thank you for choosing me, every single day. I promise to always be there, to hold your hand through every storm, and to celebrate every little joy with you.",
  letterSignOff: "Forever yours, with all my heart 💖",
};

export function getThemeOption(themeId?: string) {
  return getGiftTheme(themeId);
}

export function getWrapOption(wrapId: WrapId) {
  return wrapOptions.find((wrap) => wrap.id === wrapId) ?? wrapOptions[0];
}

export function getCakeOption(cakeId: CakeId) {
  return cakeOptions.find((cake) => cake.id === cakeId) ?? cakeOptions[0];
}

export function getPreviewImage(primary?: string, fallback?: string) {
  const source = primary?.trim() || fallback?.trim();

  if (!source) {
    return undefined;
  }

  return `url("${source.replaceAll('"', '\\"')}")`;
}

export function getBirthdayStats(dateLabel: string) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateLabel);
  const [day, month, year] = dateLabel.split("-").map(Number);
  const birthDate = iso
    ? new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
    : day && month && year
      ? new Date(year, month - 1, day)
      : new Date(2007, 5, 25);
  const previewDate = new Date(2027, 5, 25, 9, 24);
  const diffMs = Math.max(previewDate.getTime() - birthDate.getTime(), 0);
  const days = Math.floor(diffMs / 86_400_000);

  return {
    years: Math.floor(days / 365.2425),
    days,
    hours: Math.floor(diffMs / 3_600_000),
    minutes: Math.floor(diffMs / 60_000),
  };
}
