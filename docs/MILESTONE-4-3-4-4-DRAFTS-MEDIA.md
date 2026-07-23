# Milestone 4.3 + 4.4: Persistent Gift Drafts and Secure Media Uploads

## Objective

This milestone connects the authenticated 11-step creator builder to Supabase. Creators can create and edit owned draft gifts, save builder fields, refresh without losing saved data, and upload private media for memories, puzzles, surprises, and custom audio.

Publishing, final public slug generation, share links, QR codes, dashboards, deletion UI, payments, AI features, and server-side PIN unlock remain out of scope.

## Local Development

Keep real Supabase values in ignored files only. Use `.dev.vars` for
Cloudflare/OpenNext local development, and mirror the public
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` values
into `.env.local` for standard `npm run dev`.

## Route Architecture

- `/admin` redirects to `/admin/gifts/new`.
- `/admin/gifts/new` opens the existing builder with default values and does not create a database row on page load.
- `/admin/gifts/[id]/edit` loads only an owned `draft` gift through `loadGiftDraft`.

The existing `src/app/admin/layout.tsx` still protects admin routes with `auth.getUser()`. Proxy remains a cookie refresh and optimistic redirect layer.

## Draft Creation Flow

Draft rows are created on first meaningful save, first debounced autosave, first step save, explicit Save Draft, final Create, or first upload request. Because `gifts.slug` is currently non-null and unique, drafts receive an internal random slug in the form `draft-<uuid>`. That slug is not a final recipient URL and remains protected by draft status plus RLS.

After the first successful save or upload reservation, the client replaces the URL with `/admin/gifts/<id>/edit`.

## Autosave And Save Queue

The builder uses a debounced autosave after draft or step changes. A save queue ensures only one save runs at a time; rapid changes queue one follow-up save using the latest state. The UI shows Not saved, Unsaved changes, Saving, Saved, Failed, and Retry states.

The final Create button saves the draft and clearly explains that publishing/public links arrive later.

## Builder-To-Database Mapping

Top-level `gifts` fields store owner, internal slug, recipient name, birthday occasion, draft status, theme config, `pin_required`, `builder_version`, `draft_step`, `draft_revision`, and `last_saved_at`.

Ordered `gift_sections` rows store builder step content using `builder_key`:

- `recipient`: recipient name, birthday, PIN hint, PIN configured flag; no plain PIN
- `theme`: selected theme
- `wrap`: gift type and wrap style
- `cake`: selected cake and birthday-derived content
- `welcome`: title and subtitle
- `mood`: built-in audio choice and custom audio media reference
- `memories`: layout, stable memory IDs, captions, media IDs, and safe fallback asset paths
- `game`: sliding puzzle or memory match configuration
- `wishes`: ordered wishes
- `surprise`: scratch-card title/message and reveal media reference
- `letter`: greeting, paragraphs, and sign-off

`gift_sections(gift_id, builder_key)` is unique for stable upserts.

## Media Reference Model

PostgreSQL stores media metadata only:

- `media_kind`
- `client_key`
- `storage_path`
- `original_filename`
- `mime_type`
- `size_bytes`
- `caption`
- `alt_text`
- timestamps

It does not store object URLs, signed URLs, base64 data, or files.

## Upload Flow

Uploads use browser-to-Supabase Storage:

1. Client asks `requestMediaUploadAction` for a path.
2. Server validates auth, draft ownership, file MIME, extension, size, and creates/saves the draft if needed.
3. Server returns a generated path under `auth.uid()/giftId/mediaId.ext`.
4. Browser uploads directly to the private `gift-media` bucket.
5. Client calls `finalizeMediaUploadAction`.
6. Server writes the media row and returns a short-lived signed URL for preview.

Replacement keeps the old media until the new upload finalizes. Explicit remove deletes metadata and then removes the object.

## Storage Configuration

Migration: `supabase/migrations/20260723170000_persistent_drafts_and_gift_media.sql`

Bucket:

- `gift-media`
- private
- 15 MiB bucket limit
- MIME allow-list: JPEG, PNG, WebP, MP3, WAV, OGG, MP4/M4A audio, WebM audio

Storage paths are generated server-side and use:

`<owner-user-id>/<gift-id>/<media-id>.<extension>`

## Storage RLS

Storage policies allow:

- authenticated owners to read, upload, update, and delete objects for owned draft/published gifts
- anonymous and authenticated visitors to read objects only when their gift is valid and published

There are no anonymous upload, update, or delete policies.

Path helper functions validate ownership and published status from the path gift ID. Path traversal and arbitrary client-supplied paths are rejected by server actions and policy checks.

## Signed URL Behavior

Signed URLs are created only for builder previews and are never written to PostgreSQL. Reloading a draft creates fresh signed URLs from saved media rows.

## Error Recovery

Failed saves show a retry state. Failed uploads leave old media intact. The creator can retry Save Draft or upload again.

## Manual Testing

Use a real test creator:

- sign in and open `/admin/gifts/new`
- edit fields and click Save Draft
- confirm URL changes to `/admin/gifts/<id>/edit`
- refresh and confirm saved fields return
- navigate through all 11 steps and confirm autosave state
- upload valid memory, puzzle, surprise, and audio files
- refresh and confirm uploaded previews return
- replace and remove uploaded media
- try SVG, HTML, executable, oversized image, oversized audio, and MIME/extension mismatch files
- open `/gift/demo-birthday` and `/api/health`

Use two real test accounts to verify cross-owner denial for draft rows and media objects. Do not claim this passed until performed.

## Known Limitations

- Public draft preview is still the live in-builder phone preview, not a database-backed recipient route.
- Final publish, public slug, and share link flow are not implemented.
- Custom audio playback controls remain minimal in the builder.
- Two-user RLS and upload denial tests are manual unless a future test harness is added.

## Next Milestone

Milestone 4.5 - Real Database-Backed Draft Preview
