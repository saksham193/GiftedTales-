# Gifted Tales — Round 3: Publish, Shareable Link & QR Code

## What was missing
Your own code had an honest placeholder: `"Draft saved. Publishing and public
links arrive in Milestone 4.6."` — there was no publish action, no final slug
generation, and no link/QR screen. The "Create" button existed in the UI but
only saved the draft.

The good news: your database schema and read-paths already fully supported a
`draft` → `published` gift lifecycle (`gifts.status`, `published_at`,
`get-published-gift.ts`, `/gift/[slug]/page.tsx` all already existed and gate
correctly on `status === "published"`). So this was one missing piece, not a
rebuild.

## What was built

### `src/lib/gifts/publish-actions.ts` (new)
`publishGiftAction(giftId)`:
- Authenticates the user and confirms they own the gift
- Confirms the draft actually has saved sections (won't publish an empty shell)
- Generates a clean, human-readable slug from the recipient's name (e.g.
  `priya-a8f3`), retrying with a new random suffix on the rare collision
  (relies on your DB's unique constraint as the real source of truth, so it's
  safe even under concurrent publishes)
- Flips `status` to `published`, sets `published_at`
- Returns the final shareable URL

The URL is built from the **actual request host** at publish time (not a
hardcoded domain), so it automatically matches wherever you're running —
`localhost:3000` today, your Cloudflare Workers URL or custom domain once
deployed — with no config needed. (A `NEXT_PUBLIC_SITE_URL` env var is also
documented in `.env.example`/`.dev.vars.example` as a fallback for edge cases.)

### `src/components/admin/publish-success-dialog.tsx` (new)
The screen shown right after clicking "Create": shareable link with a copy
button, a QR code (generated entirely client-side via `react-qr-code` — no
external service, so the private link is never sent to a third party), quick
WhatsApp/Email share buttons, "View live gift," and "Back to editor."

### `src/components/admin/journey-builder.tsx`
The existing "Create" button now actually does something: saves the draft,
calls `publishGiftAction`, shows a loading state, then opens the success
dialog with the real link + QR code on success, or a clear error message on
failure (e.g. if an upload is still in progress).

### New dependency
Added `react-qr-code` (`^2.2.0`) to `package.json` — this is why you'll need
to run `npm install` again after copying these files over, unlike the last
couple of rounds.

## ✅ Verified
- `tsc --noEmit` (whole project): 0 errors
- `eslint src` (whole project): 0 errors, 1 pre-existing harmless warning
- Confirmed against your actual RLS policies (`supabase/migrations/...rls.sql`)
  that an authenticated owner is allowed to update `slug`/`status`/
  `published_at` on their own gift row — no policy changes needed
- Confirmed the read path end-to-end: `getPublishedGiftBySlug` →
  `isGiftPubliclyAvailable` → `/gift/[slug]/page.tsx` all already handle a
  freshly-published gift correctly with zero changes needed on that side

## What I could not test here
I don't have your real Supabase credentials in this sandbox, so I could not
run this against a live database. The logic is correct against your actual
schema and RLS policies (verified above), but please treat the very first
real "Create" click as the real test.
