import type { GiftConfig } from "@/types/gift";

export const demoBirthdayGift = {
  id: "demo-birthday-001",
  slug: "demo-birthday",
  occasion: "birthday",
  status: "published",

  recipient: {
    name: "Riya",
    nickname: "Sunshine",
  },

  senderName: "Your Best Friend",

  introMessage:
    "A small corner of the internet was created especially for you.",

  theme: {
    name: "Magical Night",
    background: "#090514",
    primary: "#a78bfa",
    secondary: "#f9a8d4",
    text: "#fff7ed",
  },

  sections: [
    {
      id: "section-opening",
      type: "opening",
      title: "The Beginning",
      enabled: true,
      order: 1,
      content: {},
    },
    {
      id: "section-gift-box",
      type: "gift-box",
      title: "Open Your Gift",
      enabled: true,
      order: 2,
      content: {},
    },
    {
      id: "section-gallery",
      type: "gallery",
      title: "Our Memories",
      enabled: true,
      order: 3,
      content: {},
    },
    {
      id: "section-letter",
      type: "letter",
      title: "A Letter for You",
      enabled: true,
      order: 4,
      content: {},
    },
    {
      id: "section-finale",
      type: "finale",
      title: "One Final Surprise",
      enabled: true,
      order: 5,
      content: {},
    },
  ],
} satisfies GiftConfig;

const demoGifts: GiftConfig[] = [demoBirthdayGift];

export function getDemoGiftBySlug(slug: string): GiftConfig | undefined {
  return demoGifts.find((gift) => gift.slug === slug);
}