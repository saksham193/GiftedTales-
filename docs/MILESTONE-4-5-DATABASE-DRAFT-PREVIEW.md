# Milestone 4.5: Real Database-Backed Draft Preview

## Objective

Creators can save a draft and open `/admin/gifts/<gift-id>/preview` to experience
the real recipient journey from saved Supabase rows. The preview does not publish
the gift, create a final slug, generate a share URL, or create a QR code.

## Protected Route

The preview route is `/admin/gifts/[id]/preview`. It is rendered dynamically under
the authenticated admin layout, validates the draft ID as a UUID, calls
`auth.getUser()` on the server, and loads only drafts owned by the current user.
Missing, invalid, non-owned, deleted, and non-draft gifts return the same
not-found behavior.

## Loader And Mapping

`getOwnedGiftDraftPreview` is the creator-only loader. It uses RLS plus explicit
`owner_id` and `status = draft` filters. Public gifts still use the published-only
loader. Both loaders converge on `mapDatabaseGift`, so preview and public rendering
share the same `GiftConfig` mapping and recipient section schemas.

## Private Media

The `gift-media` bucket remains private. Preview loads media metadata through the
owned draft, batches unique storage paths, and creates short-lived signed display
URLs. Signed URLs are passed only to the runtime `GiftConfig`; they are never saved
to PostgreSQL, section JSON, query parameters, or browser storage.

Resolved media IDs cover memory images, sliding puzzle images, surprise reveal
images, and custom audio. Built-in public assets and safe local/HTTPS URLs remain
compatible.

## Caching

The preview page is `force-dynamic` with `revalidate = 0`. It must be rendered per
authenticated request so private draft content and signed URLs are not cached as
public output.

## Preview Shell

`DraftPreviewShell` wraps the real `GiftExperience`. It adds a creator toolbar with
Draft Preview status, Back to editor, and Restart preview. Creator controls remain
outside recipient journey sections.

## Progress Isolation

Public gifts use `giftstory:journey:<gift-id>`. Draft previews use
`giftstory:preview:<gift-id>:journey`. Restart Preview clears only the current
draft-preview progress key and remounts the journey from stage one.

## Save Before Preview

The builder exposes `Preview full journey`. It blocks while uploads are active,
blocks failed upload states that need attention, saves the latest local draft, waits
for server confirmation, and only then navigates to the preview route.

New drafts are created once through the existing draft save action. Existing drafts
retain their ID and current step.

## Error States

Invalid and non-owned drafts use not-found. Creator-owned malformed or temporarily
unavailable previews show a safe Preview unavailable screen with Return to editor.
Raw Supabase, SQL, RLS, JSON, cookie, and credential details are not displayed.

## Manual Tests

- Sign in, create a draft, edit content, and click Preview full journey.
- Verify the preview opens, uses the newest saved text, and remains draft status.
- Upload memory, puzzle, surprise, and custom audio files, then verify refresh
  creates fresh working signed URLs.
- Verify Polaroid, Cinema, Scrapbook, Sliding Puzzle, Memory Match, scratch card,
  surprise reveal, letter, finale, keyboard navigation, and restart.
- Verify progress isolation across two drafts and `/gift/demo-birthday`.
- Verify signed-out, invalid UUID, random UUID, and non-owner preview behavior.
- Use two accounts before claiming the cross-owner test passed.

## Known Limitations

Publishing, final public slug generation, share links, QR codes, dashboard
management, unpublishing, deletion UI, AI features, payments, and production
deployment remain out of scope.

## Next Milestone

Milestone 4.6 - Publish Gift, Generate Shareable Link and Publication Success Page
