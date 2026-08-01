# Gifted Tales Agent Notes

## Current Milestone

Visual recovery pass - Layered 2.5D Gift Box and stable opening-scene sizing.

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
- Avoid adding large animation, carousel, WebGL, or additional Three.js-adjacent dependencies for the opening sequence.

## Cinematic Visual System Guidance

- Midnight Rose is the primary polished recipient theme.
- The Midnight Rose concept board is the visual source of truth for recipient scenes.
- Do not ship full concept-board screens as static recipient pages. Project-owned approved opening artwork may be converted into isolated, optimized object layers when dynamic text and controls remain real DOM content.
- Public gift and draft preview must share the same visual components.
- Scenes must use shared design tokens, scene atmospheres, premium controls, and reduced-motion-aware motion.
- No backend, RLS, storage, publish, or authentication behavior should be weakened for visual work.
- Publishing remains disabled until Milestone 4.6.
- Prioritize transform and opacity animation.
- Do not introduce heavy 3D, WebGL, particle, carousel, or audio dependencies.
- Opening-flow visual work must be checked in the visual lab before broad journey integration.
- Approved project-owned opening artwork may be used only as optimized hero-object layers. Never replace the complete interactive page with a screenshot.
- Production scenes and the visual lab must share the same view components.
- The layered 2.5D gift box is the production default for public gifts, draft preview, and demo gifts.
- The R3F/WebGL gift box is retained only as a visual-lab experiment for comparison.
- Do not use external, unlicensed, downloaded, or hotlinked 3D models or textures.
- Public gift, draft preview, demo gift, and visual lab must share the same layered gift-box view.
- The layered gift box must keep its accessible DOM interaction and must never require WebGL.
- Gift-box title, wishes, CTA, and accessibility content remain DOM text; only decorative object artwork is rasterized.
- Do not copy reference-preview JavaScript, CSS, class names, assets, text, or implementation verbatim.
- Gift-box WebGL is client-only, lazily loaded, and must not be the default production renderer.
- Do not replace the existing DOM/image theme background with a WebGL background.
- No backend, database, RLS, PIN, authentication, publication, or migration work belongs in this milestone.
- Do not commit or push milestone work from this environment.
- PIN security must remain server-side; never move PIN comparison or hashes into the browser.
- Keep exactly one global music controller in normal recipient scenes.
- Expanded soundtrack panels must stay closed by default outside explicitly opened/lab/future surfaces.
- Do not start publication work in this milestone.
