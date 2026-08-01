# Milestone 4.5.1B-1 - Real 3D Gift Box

> Superseded by Milestone 4.5.1B-1R: the original CSS 3D gift box is now the production default, while this R3F/WebGL implementation remains a visual-lab experiment.

## Objective

Replace the flat CSS gift-box object with a real-time, procedural 3D gift box while preserving the existing journey, routes, PIN behavior, music control, theme background, and draft/public preview flow.

## Visual Target

The approved closed and open gift-box references guide the silhouette, burgundy paper, champagne-gold ribbon, dimensional bow, warm interior glow, rising heart, message-card placement, and cinematic scale. The reference screenshots are not used as production images, textures, or clickable objects.

## Why Procedural 3D

The gift box is built from project-owned geometry instead of a downloaded model. This keeps licensing clear, supports theme-aware materials, exposes animated parts directly, and avoids introducing a Blender or model pipeline for this milestone.

## Dependencies

- `three`
- `@react-three/fiber` v9
- `@react-three/drei`

No physics, postprocessing, GSAP, particle, model-viewer, Rive, or external model dependency was added directly. Drei brings normal transitive packages through npm; the production component does not use physics or orbit controls.

## Component Architecture

- `src/components/gift/journey/sections/gift-box-section.tsx`
  - Keeps the controller/view boundary.
  - Reads dynamic wish data from the gift section.
  - Advances `idle -> anticipation -> opening -> open`.
  - Marks the section complete only after reveal-ready state.

- `src/components/gift/graphics/gift-box/cinematic-gift-box.tsx`
  - Client-only interactive shell.
  - Distinguishes tap from drag.
  - Provides keyboard access, focus state, and fallback handling.
  - Lazily loads the WebGL canvas.

- `src/components/gift/graphics/gift-box/gift-box-canvas.tsx`
  - Transparent React Three Fiber canvas for the hero object only.
  - Uses capped DPR and demand frameloop.

- `src/components/gift/graphics/gift-box/gift-box-scene.tsx`
  - Camera, local lights, and the procedural model.

- `src/components/gift/graphics/gift-box/gift-box-model.tsx`
  - Mesh hierarchy and animation.

- `src/components/gift/graphics/gift-box/gift-box-fallback.tsx`
  - Static/CSS fallback for loading, forced fallback, and WebGL failure.

## Model Hierarchy

- GiftBoxRoot
- BoxBody
- Body ribbons
- BoxInner
- LidPivot
- LidAssembly
- Lid ribbons
- BowRoot
- Bow loops
- Bow center
- Bow tails
- InnerGlow
- Light beams
- Heart
- MessageCard geometry
- Deterministic sparkles
- Contact shadow plane

## Geometry Strategy

The body, lid, ribbons, and card are rounded box geometry. Bow loops use torus geometry, bow tails use tapered cone geometry, the heart uses an extruded Three.js shape, and the inner glow uses transparent additive planes/circles. No full screenshot or cropped object is used.

## Materials

The box uses `meshPhysicalMaterial` with rough coated-paper response and controlled clearcoat. The ribbon uses satin-like gold with moderate metalness, clearcoat, and sheen. The heart uses emissive rose material. The card uses warm parchment values with a darker edge backing.

## Theme Adaptation

One procedural model is reused across all gift themes. `gift-box-materials.ts` maps the current theme ID to box, ribbon, heart, card, and light colors so the object remains readable on Classic, Galaxy, Emerald, Frost, Midnight, Party, Floating Hearts, Neon Hearts, Sparkle Hearts, and Two Hearts.

## Lighting

The WebGL object uses local ambient, hemisphere, directional, and point lights only. The surrounding cinematic background remains the existing DOM/image theme background.

## State Machine

Production flow:

1. `idle`
2. user opens with click, tap, Enter, or Space
3. `anticipation`
4. `opening`
5. `open`
6. stage completion and CTA availability

The visual lab can force additional states for comparison.

## Interaction

Desktop pointer movement and mobile touch drag rotate the box with clamped inspection values. Drag is separated from tap so inspecting does not accidentally open the gift. The interactive shell keeps `data-journey-no-swipe` so journey swipes do not conflict while the gift object is being handled.

## Keyboard Accessibility

The gift object remains a real button before opening, has visible focus styling, and can be opened with native keyboard activation. Dynamic card text is DOM text and is exposed with polite live-region behavior when revealed.

## Opening Sequence

The production controller blocks double-triggering once the object leaves `idle`. The model animates subtle anticipation, lid rotation from a rear hinge, bow/ribbon secondary motion, inner light growth, heart reveal, and card reveal.

## Dynamic Wish Handling

The first non-empty creator-configured wish is shown when available. If no wish exists, the fallback text remains `Made with love, just for you`. Text is not rendered into canvas textures.

## Loading And Fallback

The 3D canvas is dynamically imported with SSR disabled. The CSS fallback is visible during loading, can be forced in the visual lab, and is used by the error boundary if WebGL rendering fails.

## Quality Levels

- `fallback`: CSS fallback only
- `low`: capped DPR, fewer segments, fewer sparkles, no antialias
- `medium`: production default
- `high`: higher DPR cap and richer curves for visual-lab inspection

## Rendering And Cleanup

The canvas uses `frameloop="demand"` and explicitly invalidates only while idle/opening motion is active or while state/inspection changes require a frame. R3F owns mesh and material lifecycle; the component avoids duplicate canvas instances and cancels scheduled animation frames on unmount.

## Reduced Motion

Reduced-motion mode bypasses staged delays and suppresses continuous idle/inspection motion. The fallback and 3D component still render a usable state.

## Visual Lab Integration

The lab now includes a gift-box quality selector. Production and lab use the same `GiftBoxSceneView` and `CinematicGiftBox` rather than separate implementations.

## Responsive Rules

The object is sized by the existing stage layout and keeps a transparent hero canvas. DOM heading, instruction, and CTA remain in the existing layout flow so the gift section can adapt to mobile and desktop stage sizes.

## Performance Budget

The model uses small procedural geometry, local lights, capped DPR, deterministic sparkles, and no external HDR, model, postprocessing, physics, or particle runtime. The 3D canvas is isolated to the gift object rather than the full scene.

## Manual Test Checklist

- Closed 3D gift appears and fits the hero area.
- CSS fallback appears before canvas readiness and can be forced.
- Desktop pointer inspection rotates and resets.
- Mobile touch drag rotates without opening.
- Tap/click/keyboard opens once.
- Lid opens from rear hinge.
- Bow and lid ribbons follow the lid.
- Warm light, heart, and card reveal.
- Dynamic wish is readable.
- CTA advances to the next configured stage.
- Music control remains the single global controller.
- Visual lab compares closed/open states against references.
- No horizontal overflow on target mobile and desktop viewports.

## Known Limitations

The current 3D bow is a procedural approximation of satin loops rather than a sculpted authored model. Without postprocessing or environment HDR, material reflections are intentionally restrained. Browser-level visual and GPU performance QA should still be repeated on target devices.

## Next Milestone

Milestone 4.5.1B-2 - Premium PIN Unlock: 3D Lock, Keypad, Error and Success.
