export type Occasion = "birthday" | "friendship" | "anniversary";

export type GiftStatus = "draft" | "published" | "archived";

export type GiftSectionType =
  | "opening"
  | "pin"
  | "gift-box"
  | "balloons"
  | "gallery"
  | "timeline"
  | "cake"
  | "letter"
  | "finale";

export interface GiftRecipient {
  name: string;
  nickname?: string;
}

export interface GiftTheme {
  name: string;
  background: string;
  primary: string;
  secondary: string;
  text: string;
}

export interface GiftSection {
  id: string;
  type: GiftSectionType;
  title: string;
  enabled: boolean;
  order: number;
  content: GiftSectionContent;
}

export interface GiftSectionContent {
  message?: string;
  body?: string;
  items?: string[];
  imageUrls?: string[];
  captions?: string[];
  ctaLabel?: string;
}

export interface GiftConfig {
  id: string;
  slug: string;
  occasion: Occasion;
  status: GiftStatus;
  recipient: GiftRecipient;
  senderName: string;
  introMessage: string;
  theme: GiftTheme;
  sections: GiftSection[];
}
