# Milestone 3: Reusable Gift Journey

## Objective

Turn the database-backed gift page into a polished, reusable, full-screen recipient journey that renders one section at a time.

## Architecture

- `src/app/gift/[slug]/page.tsx` remains a Server Component.
- `src/components/gift/gift-experience.tsx` is a thin client entry point.
- `src/components/gift/journey/` contains the journey shell, controller hook, controls, progress, registry, storage, and section components.
- Section components receive domain-level gift data and callbacks only; they do not import Supabase.

## Server/Client Boundary

The route loads the complete `GiftConfig` through `getPublishedGiftBySlug`. The client journey receives that serializable object and never refetches gift data.

## Section Registry

`section-registry.tsx` maps implemented types to components:

- `opening`
- `gift-box`
- `gallery`
- `letter`
- `finale`

Unknown or future types render `UnsupportedSection`.

## Journey State Model

`useGiftJourney` manages:

- ordered enabled sections
- current section index and ID
- completed section IDs
- transition direction
- previous, next, complete, and restart actions

Future unfinished stages cannot be jumped to through the shared controls.

## Progress Persistence

Progress uses `sessionStorage` with:

```text
giftstory:journey:<gift-id>
```

Stored values are limited to:

- `currentSectionId`
- `completedSectionIds`

No messages, recipient names, captions, image paths, Supabase rows, keys, or credentials are stored.

## Completion Rules

- Opening completes when the begin button is activated.
- Gift box completes after the box is opened.
- Gallery completes when the final memory is viewed.
- Letter completes when the envelope is opened.
- Finale completes when it renders and supports replay.
- Unsupported sections can be marked complete through their fallback continue action.

## Gestures

The main journey supports horizontal swipe:

- swipe left: next, when the current section is complete
- swipe right: previous

The gallery has its own swipe region marked with `data-journey-no-swipe` so gallery gestures do not navigate the overall journey.

## Keyboard

- `ArrowRight` advances only when the current section is complete.
- `ArrowLeft` returns to the previous stage.
- Shortcuts are ignored when focus is inside interactive controls.
- Native buttons retain Enter and Space behavior.

## Accessibility

- Stage changes move focus to the active stage container.
- A polite live region announces stage changes.
- Decorative animation is `aria-hidden`.
- Stages use semantic headings and native buttons.
- Disabled controls use real `disabled` semantics.

## Reduced Motion

Motion uses `useReducedMotion`. Reduced-motion mode removes or simplifies movement while keeping every journey action available.

## New Migration

`supabase/migrations/20260722150000_enrich_demo_gift_journey.sql` enriches the `demo-birthday` section JSON for the five implemented stages. It does not modify RLS policies.

## Local Assets

Three local SVG placeholders were added:

- `public/images/placeholders/memory-1.svg`
- `public/images/placeholders/memory-2.svg`
- `public/images/placeholders/memory-3.svg`

They are original, script-free, local assets. Alt text comes from database content.

## Testing

Run:

```bash
npm run lint
npm run build
git diff --check
```

Start local development:

```bash
npm run dev
```

Test:

- `/`
- `/templates`
- `/admin`
- `/api/health`
- `/gift/demo-birthday`
- `/gift/does-not-exist`

Manual interaction checks should cover section progression, gift-box opening, gallery arrows/swipe, letter reveal, finale replay, previous navigation, keyboard arrows, refresh restoration, reduced motion, and responsive layouts.

## Known Limitations

- No authentication, admin editing, uploads, PIN verification, advanced mini-games, video hosting, or WebGL.
- Gallery uses local placeholder SVG assets.
- Native Windows OpenNext preview may still hit runtime chunk-loading issues; use `npm run dev` for local interaction testing and WSL/Linux CI for Cloudflare preview confidence.

## Definition of Done

- The gift renders as a multi-stage journey.
- Section content comes from Supabase and is validated before reaching the UI.
- Only one main section renders at a time.
- Progress persists only in the current browser tab.
- Accessibility, keyboard, touch, and reduced-motion behavior are implemented.
- `npm run lint`, `npm run build`, and `git diff --check` pass.
