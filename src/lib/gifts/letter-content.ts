type LetterParagraphInput = string | Record<string, unknown> | null | undefined;

export function normalizeLetterParagraphs(input: LetterParagraphInput): string[] {
  if (typeof input === "string") {
    return input
      .split("\n")
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);
  }

  if (input && typeof input === "object") {
    const body = input.body;
    const message = input.message;

    const candidate = typeof body === "string" && body.trim()
      ? body
      : typeof message === "string" && message.trim()
        ? message
        : "";

    if (candidate) {
      return normalizeLetterParagraphs(candidate);
    }
  }

  return [];
}
