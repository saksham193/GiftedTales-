# Milestone 4.5.1B-0 - Opening Visual Lab

## Purpose

This milestone stabilizes the opening recipient journey before the later real 3D gift-box work. It removes conflicting normal-scene UI, separates production controllers from reusable views, fixes unsafe vertical layout assumptions, and adds a protected visual laboratory for comparing approved reference images with live React components.

## Current Visual Limitations

The current gift box and cake remain CSS/HTML fallback artwork. They are structurally interactive and dynamic, but CSS-only layers cannot fully match the approved photoreal references for material depth, perspective, texture, or cinematic lighting. The next milestone can replace these fallback hero objects without rewriting journey control logic.

## Structural Fixes

- Normal recipient scenes now mount one icon-only music control instead of the expanded soundtrack panel.
- `SceneEnvironment`, `GiftJourney`, `DraftPreviewShell`, and `StageFrame` share a viewport-height contract through `--gift-experience-min-height`.
- `CinematicStageLayout` defines consistent heading, hero, instruction, and action slots so headings are not placed outside the visible frame.
- Opening flow scenes expose presentational views used by both production and the lab.

## Soundtrack Decision

The large `SoundtrackPanel` remains available as a reusable component, but it is not mounted by normal journey scenes. The real audio behavior stays in `MusicControl`, which keeps one global controller and one audio path.

## PIN Data Flow

The existing secure PIN path is preserved:

Builder setting -> draft save -> server-side hash -> `pin_required`/`pin_hash` in the database -> mapper -> `GiftConfig.security` -> journey normalization -> `pin` section -> `verifyGiftPinAction`.

The missing PIN seen in the current screenshots was not fixed by hardcoding the screen. The registry and order already support `gift-box -> pin -> opening -> cake`; when `pinRequired` is false or a draft preview is stale, the PIN stage is skipped. Secure verification remains server-side, and `pin_hash` is not exposed to the client.

## Scene Layout Contract

`CinematicStageLayout` accepts title, subtitle, hero, instruction, action, and optional header content. Scenes keep dynamic behavior in controllers while the view receives serializable visual state and callbacks. Absolute positioning is limited to decorative layers and object internals.

## Visual Lab Route

Route: `/admin/visual-lab/opening`

- Protected by the existing `/admin` layout and `auth.getUser()`.
- Enabled in development.
- In production it returns `notFound()` unless `VISUAL_LAB_ENABLED=true` is set server-side.
- Does not query or mutate gift data.
- Does not save drafts, upload media, verify real PINs, or request microphone access.

## Reference Handling

Approved references live in `assets/visual-lab/opening/references/` and are imported only by the admin visual lab. They are not used as production scene backgrounds, crops, or static replacements.

## View/Controller Boundaries

- Gift box: `GiftBoxSection` owns opening and pointer tilt; `GiftBoxSceneView` renders controlled gift-box states.
- PIN: `PinSection` owns secure verification and status; `PinSceneView` renders keypad, dots, hint, and status.
- Parchment: `OpeningSection` owns journey callbacks; `OpeningSceneView` renders envelope/parchment states and dynamic copy.
- Cake: `CakeSection` owns microphone, analyser, cleanup, and completion; `CakeSceneView` renders cake visual states and callbacks.

## UI State Contracts

Central UI-only state contracts live in `src/lib/gifts/design/opening-visual-states.ts`:

- `GiftBoxObjectState`
- `PinLockState`
- `EnvelopeState`
- `CakeVisualState`

These types are for visual control only and do not alter database schema.

## Testing Notes

Manual browser testing should cover the production preview and visual lab at 320x700, 360x800, 390x844, 430x932, 768x1024, 1024x768, 1366x768, 1440x900, and 1920x1080. Verify headings, CTA visibility, music icon safe area, no horizontal overflow, PIN keypad fit, parchment fit, and cake controls.

Real PIN acceptance requires an authenticated owned draft configured with a non-default PIN such as `1901`. Confirm `1234` fails, `1901` succeeds, the hint renders, and disabling PIN skips the stage.

## Security Considerations

No RLS, auth, storage, or publish behavior is changed by this milestone. Plain PINs and hashes are not logged or sent to the browser. The visual lab uses fixture-only visual states and does not call PIN verification or microphone APIs.

## Known Limitations

- CSS artwork is intentionally temporary and lower fidelity than the approved cinematic references.
- Authenticated draft-preview and real PIN behavior require manual browser confirmation with local credentials.
- No new migrations are expected or required.

## Next Milestone

Milestone 4.5.1B-1 - Real 3D Gift Box: Closed, Inspect, Open and Reveal.
