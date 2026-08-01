# Milestone 4.5.1B-1R - Original CSS 3D Gift Box

## Objective

Replace the production R3F gift-box renderer with an original CSS 3D implementation that better matches the approved closed/open gift-box references while preserving the existing Gifted Tales architecture, routes, secure PIN flow, draft/public preview behavior, music controls, and dynamic content.

## Renderer Decision

The production default is now `css3d`. The existing R3F/WebGL renderer remains available only inside the opening visual lab as an experiment. The legacy flat fallback remains selectable in the lab and available through the existing fallback wrapper.

This avoids making the WebGL experiment the recipient default while keeping it available for controlled comparison.

## Originality Safeguards

The provided reference JavaScript/CSS bundle was treated only as a guide for interaction mechanics, timing expectations, proportions, and rendering approach. No reference source code, class names, proprietary assets, static screenshots, or text were copied into the app. The gift box is built from project-owned React components and CSS.

## Component Architecture

- `src/components/gift/journey/sections/gift-box-section.tsx`
  - Keeps the controller/view split.
  - Uses CSS 3D by default.
  - Allows the visual lab to choose `css3d`, `r3f`, or `legacy`.
  - Keeps dynamic wish and reveal text as DOM content.

- `src/components/gift/graphics/gift-box-css3d/`
  - `css3d-gift-box.tsx` owns interaction, tap-vs-drag suppression, pointer capture, keyboard activation, and theme material variables.
  - `css3d-gift-body.tsx` renders original CSS 3D body, lid, ribbon, bow, inner glow, and light beams.
  - `css3d-gift-reveal.tsx` renders the dynamic heart and message card.
  - `css3d-gift-particles.tsx` renders deterministic reveal sparkles.
  - `css3d-gift-materials.ts` maps existing Gifted Tales theme IDs to CSS custom properties.

## Visual System

The CSS 3D object uses a dimensional body, separate lid, six-sided face hierarchy, champagne-gold ribbon surfaces, a constructed bow, ambient warm glow, rising particles, a heart reveal, and a dynamic parchment-style card. Dimensions use responsive `clamp()` variables and browser-safe CSS math to fit mobile and desktop stage layouts.

## Interaction Behavior

- Desktop pointer movement tilts the object within a conservative range.
- Touch and pointer dragging are separated from tapping with a movement threshold.
- Pointer capture is released on pointer up/cancel.
- Keyboard users can activate the gift through the native button.
- Opened state is marked with `aria-expanded` and guarded with `aria-disabled` while staying focus-visible.
- Reduced motion disables idle, anticipation, reveal, and particle animation.

## Production Integration

Public gift, draft preview, and demo routes use the shared `GiftBoxSceneView` default renderer, so they receive the CSS 3D gift box without route changes. The visual lab exposes a renderer selector for CSS 3D production, R3F experiment, and legacy fallback.

## Safety Notes

No backend, Supabase, RLS, storage, PIN verification, auth, publish, or migration logic changed in this milestone. PIN verification remains server-side. No new dependencies were added. Existing R3F dependencies were not removed in this pass.

## Manual Checks

Use the opening visual lab to compare:

- closed, inspecting, anticipation, opening, open, reveal-complete
- mobile and desktop viewports
- reduced motion on/off
- all available Gifted Tales themes

The next visual milestone should only proceed after the CSS 3D gift box is approved.
