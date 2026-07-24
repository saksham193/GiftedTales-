import type { JourneySnapshot } from "@/components/gift/journey/journey-types";

function getStorage() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function getJourneyStorageKey(giftId: string) {
  return `giftstory:journey:${giftId}`;
}

export function getDraftPreviewJourneyStorageKey(giftId: string) {
  return `giftstory:preview:${giftId}:journey`;
}

export function readJourneySnapshot(storageKey: string): JourneySnapshot | null {
  const storage = getStorage();

  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(storageKey);

    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<JourneySnapshot>;

    if (
      typeof parsed.currentSectionId !== "string" ||
      !Array.isArray(parsed.completedSectionIds)
    ) {
      return null;
    }

    return {
      currentSectionId: parsed.currentSectionId,
      completedSectionIds: parsed.completedSectionIds.filter(
        (id): id is string => typeof id === "string",
      ),
    };
  } catch {
    return null;
  }
}

export function writeJourneySnapshot(
  storageKey: string,
  snapshot: JourneySnapshot,
) {
  const storage = getStorage();

  if (!storage) {
    return;
  }

  try {
    storage.setItem(storageKey, JSON.stringify(snapshot));
  } catch {
    // Storage can be unavailable in private browsing or locked-down contexts.
  }
}

export function clearJourneySnapshot(storageKey: string) {
  const storage = getStorage();

  if (!storage) {
    return;
  }

  try {
    storage.removeItem(storageKey);
  } catch {
    // Ignore storage cleanup failures.
  }
}
