import assert from "node:assert/strict";
import test from "node:test";

import { normalizeLetterParagraphs } from "../src/lib/gifts/letter-content";

test("splits a newline-delimited string into paragraphs", () => {
  assert.deepEqual(normalizeLetterParagraphs("First line\n\nSecond line"), [
    "First line",
    "Second line",
  ]);
});

test("reads legacy body/message content from an object", () => {
  assert.deepEqual(
    normalizeLetterParagraphs({ body: "Hello there\nFriend" }),
    ["Hello there", "Friend"],
  );
});
