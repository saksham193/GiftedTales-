import {
  type BuilderDraft,
  type MemoryDraft,
  getThemeOption,
  initialBuilderDraft,
} from "@/components/admin/journey-builder-data";
import type {
  DraftMediaKind,
  DraftMediaReference,
  JourneyBuilderDraft,
} from "@/lib/gifts/draft-schema";
import { normalizeLetterParagraphs } from "@/lib/gifts/letter-content";
import type { ImplementedGiftSectionType } from "@/types/gift";
import type { Database, Json } from "@/types/database";

type GiftSectionRow = Database["public"]["Tables"]["gift_sections"]["Row"];
type MediaRow = Database["public"]["Tables"]["media"]["Row"];

export type DraftSectionKey =
  | "recipient"
  | "theme"
  | "wrap"
  | "cake"
  | "welcome"
  | "mood"
  | "memories"
  | "game"
  | "wishes"
  | "surprise"
  | "letter";

export type PersistedDraftSectionKey =
  | DraftSectionKey
  | "generated-curtain"
  | "generated-surprise-reveal"
  | "generated-finale";

export type DraftSectionBuilderRow = {
  builder_key: PersistedDraftSectionKey;
  section_type: ImplementedGiftSectionType;
  title: string;
  section_order: number;
  is_enabled: boolean;
  content: Json;
};

type DraftSectionInput = Pick<
  GiftSectionRow,
  "builder_key" | "section_type" | "title" | "section_order" | "content"
>;

export const draftSectionKeys = [
  "recipient",
  "theme",
  "wrap",
  "cake",
  "welcome",
  "mood",
  "memories",
  "game",
  "wishes",
  "surprise",
  "letter",
] as const satisfies readonly DraftSectionKey[];

const sectionTypeByKey: Record<DraftSectionKey, ImplementedGiftSectionType> = {
  recipient: "pin",
  theme: "opening",
  wrap: "gift-box",
  cake: "cake",
  welcome: "opening",
  mood: "opening",
  memories: "gallery",
  game: "puzzle",
  wishes: "balloons",
  surprise: "scratch-card",
  letter: "letter",
};

const titleByKey: Record<DraftSectionKey, string> = {
  recipient: "Recipient",
  theme: "Theme",
  wrap: "Gift Wrap",
  cake: "Cake",
  welcome: "Welcome",
  mood: "Mood",
  memories: "Cute Memories",
  game: "Game",
  wishes: "Pop the Wishes",
  surprise: "One Last Surprise",
  letter: "A Letter Just For You",
};

const balloonColors = [
  "#ff5b99",
  "#ffb340",
  "#86d4ff",
  "#a970ff",
  "#7ee68b",
  "#ff8585",
] as const;

function normalizeInitialWishes(draft: BuilderDraft) {
  return draft.wishes.map((wish, index) =>
    typeof wish === "string"
      ? {
          id: `wish-${index + 1}`,
          text: wish,
        }
      : wish,
  );
}

function cloneInitialDraft(): JourneyBuilderDraft {
  const draft = structuredClone(initialBuilderDraft);

  return {
    ...draft,
    wishes: normalizeInitialWishes(draft),
  } as JourneyBuilderDraft;
}

function json(value: unknown): Json {
  return value as Json;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringValue(
  value: unknown,
  fallback: string,
): string {
  return typeof value === "string" ? value : fallback;
}

function mediaReferenceFromRow(
  row: MediaRow | undefined,
  signedUrl?: string,
): DraftMediaReference | undefined {
  if (!row) {
    return undefined;
  }

  return {
    id: row.id,
    kind: row.media_kind as DraftMediaKind,
    storagePath: row.storage_path,
    signedUrl,
    originalFilename: row.original_filename ?? undefined,
    mimeType: row.mime_type ?? undefined,
    sizeBytes: row.size_bytes ?? undefined,
  };
}

function mediaByKey(
  mediaRows: MediaRow[],
  signedUrls: Record<string, string | undefined>,
) {
  const byKey = new Map<string, DraftMediaReference>();

  mediaRows.forEach((row) => {
    if (!row.client_key) {
      return;
    }

    const reference = mediaReferenceFromRow(row, signedUrls[row.id]);

    if (reference) {
      byKey.set(`${row.media_kind}:${row.client_key}`, reference);
    }
  });

  return byKey;
}

function mediaId(reference: DraftMediaReference | undefined) {
  return reference?.id;
}

function imageForStorage(draftImageUrl: string) {
  return draftImageUrl;
}

function normalizeBirthdayForCake(value: string) {
  const ddmmyyyy = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);

  if (ddmmyyyy) {
    return `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  return "2007-06-25";
}

export function buildGiftThemeConfig(draft: JourneyBuilderDraft) {
  const theme = getThemeOption(draft.themeId);

  return {
    id: theme.id,
    name: theme.title,
    background: theme.fallbackGradient,
    primary: theme.palette.primary,
    secondary: theme.palette.secondary,
    text: theme.palette.text,
  };
}

export function buildDraftSections(
  draft: JourneyBuilderDraft,
): DraftSectionBuilderRow[] {
  const sectionContent: Record<DraftSectionKey, Record<string, unknown>> = {
    recipient: {
      title: "Secret code",
      subtitle: "Enter the secret code to continue",
      pinHint: draft.pinHint,
      birthday: draft.birthday,
      recipientName: draft.recipientName,
      pinConfigured: draft.pinEnabled,
      showDemoPin: false,
      pinLength: 4,
      successMessage: "Unlocked",
    },
    theme: {
      themeId: draft.themeId,
      title: draft.introTitle,
      message: draft.introSubtitle || "A surprise awaits.",
      buttonLabel: "Begin",
    },
    wrap: {
      giftType: draft.giftType,
      wrapId: draft.wrapId,
      title: "A surprise awaits you...",
      instruction: "Tap the gift to open it.",
      revealMessage: draft.introSubtitle || "This moment was made for you.",
      buttonLabel: draft.pinEnabled ? "Unlock the surprise" : "Continue",
      wishes: draft.wishes.map((wish, index) => ({
        id: wish.id,
        label: `Wish ${index + 1}`,
        message: wish.text,
        color: balloonColors[index % balloonColors.length],
      })),
    },
    cake: {
      cakeId: draft.cakeId,
      title: `Happy Birthday ${draft.recipientName}`,
      subtitle: "The world has been better since you arrived.",
      recipientDisplayName: draft.recipientName,
      birthDate: normalizeBirthdayForCake(draft.birthday),
      tapInstruction: "Tap the cake to blow out the candles",
      blownMessage: "Make a wish.",
      buttonLabel: "See the memories",
    },
    welcome: {
      title: draft.introTitle,
      message: draft.introSubtitle || "A surprise awaits.",
      buttonLabel: "Continue",
    },
    mood: {
      audioId: draft.audioId,
      customAudioUrl: draft.customAudioMedia ? "" : draft.customAudioUrl,
      customAudioMediaId: mediaId(draft.customAudioMedia),
      title: "Mood",
      message: "A little soundtrack for the journey.",
    },
    memories: {
      layout: draft.memoryLayoutId,
      title: "Cute Memories",
      description: "Photos with little captions.",
      hint: "Swipe, tap, or use the arrows",
      buttonLabel: "Next surprise",
      items: draft.memories.map((memory, index) => ({
        id: memory.id,
        imageUrl: imageForStorage(memory.imageUrl),
        mediaId: mediaId(memory.media),
        alt: `Memory ${index + 1}`,
        caption: memory.caption,
        dateLabel: `Memory ${String(index + 1).padStart(2, "0")}`,
      })),
    },
    game: draft.gameId === "memory-match"
      ? {
          gameType: "memory-match",
          title: "Memory Match",
          subtitle: "Find all the matching pairs.",
          buttonLabel: "One Last Surprise",
        }
      : {
          gameType: "sliding-puzzle",
          title: "Birthday Puzzle",
          subtitle: "Solve to unlock a small message.",
          imageUrl: imageForStorage(draft.puzzleImageUrl),
          mediaId: mediaId(draft.puzzleMedia),
          alt: "Puzzle image",
          shuffleLabel: "Shuffle again",
          solveLabel: "Solve it for me",
          buttonLabel: "Continue",
        },
    wishes: {
      title: "Pop the Wishes",
      subtitle: "Tap each balloon to reveal a little wish.",
      progressLabel: "Popped",
      buttonLabel: "Continue",
      wishes: draft.wishes.map((wish, index) => ({
        id: wish.id,
        label: `Wish ${index + 1}`,
        message: wish.text,
        color: balloonColors[index % balloonColors.length],
      })),
    },
    surprise: {
      title: "One Last Surprise",
      subtitle: "Scratch the golden card to reveal it.",
      coverTitle: "Scratch here",
      coverHint: "Drag across the card",
      hiddenTitle: draft.surpriseTitle,
      hiddenMessage: draft.surpriseMessage,
      imageUrl: imageForStorage(draft.surpriseImageUrl),
      mediaId: mediaId(draft.surpriseMedia),
      revealLabel: "Reveal without scratching",
      buttonLabel: "Open the surprise",
    },
    letter: {
      title: "A Letter Just For You",
      envelopeLabel: "Open the letter",
      salutation: draft.letterGreeting,
      paragraphs: normalizeLetterParagraphs(draft.letterBody),
      signature: draft.letterSignOff,
      showFullLetterLabel: "Show the full letter",
    },
  };

  const orderByKey: Record<DraftSectionKey, number> = {
    recipient: 1,
    theme: 2,
    wrap: 3,
    cake: 4,
    welcome: 5,
    mood: 6,
    memories: 7,
    game: 8,
    wishes: 9,
    surprise: 10,
    letter: 11,
  };

  const builderSections = draftSectionKeys.map((builderKey) => ({
    builder_key: builderKey,
    section_type: sectionTypeByKey[builderKey],
    title: titleByKey[builderKey],
    section_order: orderByKey[builderKey],
    is_enabled: !["theme", "mood"].includes(builderKey) &&
      (builderKey !== "recipient" || draft.pinEnabled),
    content: json(sectionContent[builderKey]),
  }));

  return [
    ...builderSections,
    {
      builder_key: "generated-curtain",
      section_type: "curtain",
      title: "Open the surprise",
      section_order: 12,
      is_enabled: false,
      content: json({
        title: "Open the surprise",
        buttonLabel: "Open",
      }),
    },
    {
      builder_key: "generated-surprise-reveal",
      section_type: "surprise-reveal",
      title: "Surprise Revealed",
      section_order: 13,
      is_enabled: true,
      content: json({
        eyebrow: "You uncovered it",
        title: draft.surpriseTitle,
        message: draft.surpriseMessage,
        cardTitle: draft.surpriseTitle,
        cardSubtitle: draft.surpriseMessage,
        buttonLabel: "Read the letter",
      }),
    },
    {
      builder_key: "generated-finale",
      section_type: "finale",
      title: "The End",
      section_order: 14,
      is_enabled: true,
      content: json({
        eyebrow: "Made with love",
        title: `For ${draft.recipientName}`,
        message: "Replay this journey whenever you want to feel this moment again.",
        replayLabel: "Replay",
      }),
    },
  ];
}

export function mapDraftRowsToBuilderDraft({
  sections,
  mediaRows,
  signedUrls,
}: {
  sections: DraftSectionInput[];
  mediaRows: MediaRow[];
  signedUrls: Record<string, string | undefined>;
}) {
  const draft = cloneInitialDraft();
  const contentByKey = new Map<DraftSectionKey, Record<string, unknown>>();
  const refsByKey = mediaByKey(mediaRows, signedUrls);

  sections.forEach((section) => {
    if (!draftSectionKeys.includes(section.builder_key as DraftSectionKey)) {
      return;
    }

    contentByKey.set(
      section.builder_key as DraftSectionKey,
      isRecord(section.content) ? section.content : {},
    );
  });

  const recipient = contentByKey.get("recipient");
  if (recipient) {
    draft.recipientName = stringValue(
      recipient.recipientName,
      draft.recipientName,
    );
    draft.birthday = stringValue(recipient.birthday, draft.birthday);
    draft.pinEnabled =
      typeof recipient.pinConfigured === "boolean"
        ? recipient.pinConfigured
        : draft.pinEnabled;
    draft.pinConfigured = draft.pinEnabled;
    draft.pin = "";
    draft.pinHint = stringValue(recipient.pinHint, draft.pinHint);
  }

  const theme = contentByKey.get("theme");
  if (theme) {
    draft.themeId = getThemeOption(
      stringValue(theme.themeId, draft.themeId),
    ).id;
  }

  const wrap = contentByKey.get("wrap");
  if (wrap) {
    draft.giftType = stringValue(wrap.giftType, draft.giftType) as BuilderDraft["giftType"];
    draft.wrapId = stringValue(wrap.wrapId, draft.wrapId) as BuilderDraft["wrapId"];
  }

  const cake = contentByKey.get("cake");
  if (cake) {
    draft.cakeId = stringValue(cake.cakeId, draft.cakeId) as BuilderDraft["cakeId"];
  }

  const welcome = contentByKey.get("welcome");
  if (welcome) {
    draft.introTitle = stringValue(welcome.title, draft.introTitle);
    draft.introSubtitle = stringValue(welcome.message, draft.introSubtitle);
  }

  const mood = contentByKey.get("mood");
  if (mood) {
    draft.audioId = stringValue(mood.audioId, draft.audioId) as BuilderDraft["audioId"];
    draft.customAudioUrl = stringValue(
      mood.customAudioUrl,
      draft.customAudioUrl,
    );
    draft.customAudioMedia = refsByKey.get("custom-audio:custom-audio");
  }

  const memories = contentByKey.get("memories");
  if (memories && Array.isArray(memories.items)) {
    draft.memoryLayoutId = stringValue(
      memories.layout,
      draft.memoryLayoutId,
    ) as BuilderDraft["memoryLayoutId"];
    draft.memories = memories.items
      .filter(isRecord)
      .map((item, index): MemoryDraft => {
        const id = stringValue(item.id, `memory-${index + 1}`);
        return {
          id,
          caption: stringValue(item.caption, ""),
          imageUrl: stringValue(item.imageUrl, ""),
          media: refsByKey.get(`memory-image:${id}`),
        };
      });
  }

  const game = contentByKey.get("game");
  if (game) {
    draft.gameId = stringValue(game.gameType, draft.gameId) as BuilderDraft["gameId"];
    draft.puzzleImageUrl = stringValue(game.imageUrl, draft.puzzleImageUrl);
    draft.puzzleMedia = refsByKey.get("puzzle-image:puzzle");
  }

  const wishes = contentByKey.get("wishes");
  if (wishes && Array.isArray(wishes.wishes)) {
    draft.wishes = wishes.wishes
      .filter(isRecord)
      .map((wish, index) => ({
        id: stringValue(wish.id, `wish-${index + 1}`),
        text: stringValue(wish.message, "A little wish"),
      }))
      .filter((wish) => wish.text);
  }

  const surprise = contentByKey.get("surprise");
  if (surprise) {
    draft.surpriseTitle = stringValue(surprise.hiddenTitle, draft.surpriseTitle);
    draft.surpriseMessage = stringValue(
      surprise.hiddenMessage,
      draft.surpriseMessage,
    );
    draft.surpriseImageUrl = stringValue(
      surprise.imageUrl,
      draft.surpriseImageUrl,
    );
    draft.surpriseMedia = refsByKey.get("surprise-image:surprise");
  }

  const letter = contentByKey.get("letter");
  if (letter) {
    draft.letterGreeting = stringValue(letter.salutation, draft.letterGreeting);
    if (Array.isArray(letter.paragraphs)) {
      draft.letterBody = letter.paragraphs
        .filter((paragraph): paragraph is string => typeof paragraph === "string")
        .join("\n");
    }
    draft.letterSignOff = stringValue(letter.signature, draft.letterSignOff);
  }

  if (draft.memories.length === 0) {
    draft.memories = cloneInitialDraft().memories;
  }

  if (draft.wishes.length === 0) {
    draft.wishes = cloneInitialDraft().wishes;
  }

  return draft;
}
