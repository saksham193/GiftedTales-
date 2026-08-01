# Milestone 4.5.1 - Cinematic Visual System

## Direction

GiftedTales uses the Midnight Rose direction as the polished recipient theme: deep black velvet, plum, burgundy wine, rose satin, antique gold, parchment, candlelight, film grain, and restrained rose petals. The attached concept board is interpreted as separate journey scenes, not as one collage page.

## Components

Shared visual primitives live under `src/components/gift/design/`:

- `SceneEnvironment` owns the atmosphere background, vignette, texture, and particles.
- `PremiumButton` and `PremiumIconButton` provide consistent gold/glass controls.
- `SceneTitle`, `SceneKicker`, `SceneCard`, and `InteractionHint` standardize hierarchy and material surfaces.
- `PremiumJourneyProgress`, `SoundtrackPanel`, and `UtilityControls` provide shared global UI.

Typed theme and motion data live under `src/lib/gifts/design/`.

## Atmospheres

The journey maps section types to scene atmospheres: gift, unlock, parchment, cake, memories, cinema, game, scratch, reveal, letter, and finale. The mapping is deterministic and does not depend on random client values.

## Typography And Icons

The app loads Manrope for interface text and Cormorant Garamond for emotional headings. Lucide is the shared icon language for controls and decorative symbols. Hardcoded decorative emoji should be avoided unless the text comes from creator-provided content.

## Motion

Motion uses the existing `motion` dependency. Decorative animation is limited to transform and opacity. Reduced-motion users receive static particles and simplified stage transitions.

## Accessibility

The redesign must preserve keyboard navigation, touch navigation, PIN server verification, microphone cleanup, music state, gallery controls, scratch fallback, and visible focus indicators. Progress icons include accessible text and do not rely on color alone.

## Performance

No Three.js, WebGL, heavy particle libraries, carousel packages, or new audio libraries are introduced. Particle layouts are static arrays with low counts. Existing audio, microphone, and animation cleanup patterns remain in place.

## Asset Rules

Do not use the concept board image as a production asset. Recreate the direction with CSS, inline UI shapes, existing uploaded media, and project-owned vector-like decoration.

## Known Limitations

This milestone focuses on reusable visual structure and targeted polish. Manual visual QA is still needed across authenticated draft previews, public demo, mobile sizes, and creator-uploaded media combinations.

## Manual Checklist

- Gift box opens and remains keyboard operable.
- PIN success and wrong-code states still use server verification.
- Cake microphone detection, music ducking, and tap fallback still work.
- Polaroid, cinema, scrapbook, sliding puzzle, memory match, scratch card, letter, and finale remain completable.
- Draft preview and public gift share visuals, with only preview toolbar/progress namespace differing.

## Next Milestone

Milestone 4.6 - Publish Gift, Generate Shareable Link and Publication Success Page.
