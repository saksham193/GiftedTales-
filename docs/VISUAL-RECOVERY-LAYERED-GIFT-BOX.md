# Visual Recovery: Layered Gift Box

This recovery pass replaces the failed production CSS-3D gift box with a local, component-scoped layered 2.5D implementation.

## Boundaries

- No database, auth, RLS, PIN, upload, music, publication, or journey-order changes.
- The approved project-owned gift artwork is used only as optimized decorative hero layers.
- Headings, instructions, wishes, CTA buttons, and screen-reader content remain real DOM content.
- R3F remains available only inside the development visual lab.
- Gift-box styles live in a CSS Module and cannot resize PIN, parchment, cake, or other stages.

## Assets

- `public/gift-assets/opening/gift-closed-art.webp`
- `public/gift-assets/opening/gift-open-art.webp`

Both files are small WebP derivatives of the approved GiftedTales opening artwork.

## Interaction

- Subtle desktop hover tilt.
- Touch drag with an 8px tap-versus-drag threshold.
- Keyboard activation through a real button.
- Anticipation, lid-layer lift, crossfade to the open artwork, deterministic sparkles, and a dynamic DOM wish card.
- Reduced-motion mode removes continuous motion and shortens transitions.

## Sizing recovery

The shared opening heading and subtitle caps were reduced conservatively to reverse the oversized appearance without changing content or journey logic.

## Validation required locally

Run:

```powershell
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd run build
git diff --check
```

Then check the closed/open gift at 390x844 and 1440x900 before committing.
