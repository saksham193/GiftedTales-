# GiftStory Agent Notes

## Current Milestone

Milestone 4.5 - Real Database-Backed Draft Preview.

## Architecture

- Next.js 16 App Router with React 19 and TypeScript.
- Tailwind CSS v4 and shadcn/ui using Base UI.
- Supabase is the database source of truth for public gift loading.
- Cloudflare Workers deployment is handled through OpenNext and Wrangler.
- The gift UI receives domain-level `GiftConfig` props and must not import Supabase clients directly.
- The recipient experience is a reusable one-section-at-a-time journey powered by typed section content, a section registry, and client-only progress state.
- Journey sections must stay independent of Supabase and receive serializable domain data from the server route.

## Safety

- Do not commit, print, or invent real Supabase credentials.
- Use only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for this milestone.
- Never use a service-role key in browser or route code.
- Keep Row Level Security enabled.
- Do not add public insert, update, or delete policies.
- Draft, future, and expired gifts must not be publicly readable.
- The project must continue to build without local credentials.
- Do not store private gift content in browser storage. Store only progress identifiers such as the current section ID and completed section IDs.
- Do not render user-provided HTML or use `dangerouslySetInnerHTML`.
- Do not add public database write policies or weaken existing RLS for journey features.
- Protected server code must call `auth.getUser()` for authorization.
- Proxy is not the sole authorization layer.
- All creator-written gifts require `owner_id`.
- Never weaken RLS for convenience.
- Do not add a service-role key to browser code.
- Object URLs are preview-only.
- Signed URLs are never persisted.
- User uploads go only to the private `gift-media` bucket.
- Storage paths are generated server-side.
- Draft saves derive ownership from `auth.getUser()`.
- Publish behavior remains disabled until Milestone 4.6.
- No service-role key is allowed.
- Media replacement must not delete the old file before safe save.
- Full preview must load saved database content, not local builder state.
- Full preview must reuse the public journey engine.
- Draft preview must remain owner-only and must not create a public slug.
- Signed preview URLs must remain temporary and must never be persisted.
- Preview progress must be separate from public gift progress.
- The builder must save successfully before navigating to full preview.
- Publishing remains disabled until Milestone 4.6.

## Local Configuration

Use `.dev.vars` as the preferred local file for Cloudflare/OpenNext development. Keep real values out of Git. `.env.local` may be used for standard Next.js development, but it must also remain ignored.

## Journey Engine Guidance

- Keep `src/app/gift/[slug]/page.tsx` as a Server Component.
- Keep the client journey under `src/components/gift/journey/`.
- Add new implemented section types through typed domain content, Zod parsing, and the section registry.
- Unknown or future section types must render a graceful fallback.
- Respect reduced-motion preferences, keyboard navigation, focus management, and touch navigation.
- Avoid adding large animation, carousel, WebGL, or Three.js dependencies.
