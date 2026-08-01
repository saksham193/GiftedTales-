# Milestone 4.5.1A - Cinematic Theme Backgrounds

## Objective

Milestone 4.5.1A replaces the gradient-only theme backgrounds with a shared cinematic background engine. The selected theme now drives the builder theme cards, builder phone preview, draft preview, public gift journey, and demo gift journey through one typed registry and one background component.

Foreground journey components remain real React UI. The image assets are decorative backgrounds only.

## Asset Mapping

All provided source images are project-owned source assets copied into `assets/theme-sources/`. Each source image measured `941 x 1672`.

| Theme ID | Source File | Visual Identity |
| --- | --- | --- |
| `classic` | `assets/theme-sources/classic.png` | Midnight Rose garden with roses, warm gold lights, and a gift atmosphere |
| `galaxy` | `assets/theme-sources/galaxy.png` | Deep indigo and violet nebula with bright stars |
| `emerald` | `assets/theme-sources/emerald.png` | Teal lake, emerald crystals, foliage, and fireflies |
| `frost` | `assets/theme-sources/frost.png` | Moonlit ice landscape with blue and silver crystals |
| `midnight` | `assets/theme-sources/midnight.png` | Violet-black moonlit forest path with warm fireflies |
| `party` | `assets/theme-sources/party.png` | Rose, magenta, and gold celebration with confetti and ribbons |
| `floating-hearts` | `assets/theme-sources/floating-hearts.png` | Romantic red and pink heart garden with roses |
| `neon-hearts` | `assets/theme-sources/neon-hearts.png` | Electric cyan and magenta hearts with neon clouds |
| `sparkle-hearts` | `assets/theme-sources/sparkle-hearts.png` | Rose-gold glowing hearts and curved glitter trails |
| `two-hearts` | `assets/theme-sources/two-hearts.png` | Two paired hearts in a rose-colored nebula |

## Generated Assets

Production assets live under `public/themes/<theme-id>/`:

- `mobile.webp`: `1080 x 1920`
- `desktop.webp`: `1920 x 1080`
- `thumbnail.webp`: `480 x 300`

The generator is `scripts/prepare-theme-assets.mjs`. It uses the already-installed local `sharp` package and does not add a dependency.

Run from the repository root:

```powershell
& 'C:\Users\SAKSHAM GUPTA\AppData\Local\nvm\v20.11.1\node.exe' scripts\prepare-theme-assets.mjs
```

## Desktop Art Direction

Because the approved source images are portrait-oriented, desktop variants are generated as carefully positioned `cover` crops. A composite prototype was checked, but it read too much like a portrait poster over a blurred duplicate on several romantic themes. Cover crops gave cleaner, more intentional desktop backgrounds while preserving each theme's signature colors and scenery.

The generator keeps per-theme crop positioning so bottom-heavy themes such as `classic`, `party`, `emerald`, `frost`, and `sparkle-hearts` retain their important lower details.

## Registry

The central registry is `src/lib/gifts/design/theme-registry.ts`.

It exports:

- `giftThemeIds`
- `defaultGiftThemeId`
- `giftThemes`
- `giftThemeOptions`
- `normalizeGiftThemeId`
- `getGiftTheme`
- the existing `getGiftVisualTheme` compatibility helper

Unknown or legacy theme values normalize to `classic`.

## Shared Background Component

`src/components/gift/design/theme-background.tsx` renders the background stack:

1. Selected mobile, desktop, or thumbnail image.
2. Theme-specific tint overlay.
3. Theme-specific readability gradients.
4. Theme-specific CSS animation accents.
5. Final light/texture layer.

The component supports:

- `variant="responsive"` for real recipient journeys.
- `variant="mobile"` for builder phone preview.
- `variant="thumbnail"` for compact cards if needed later.

The real journey uses a `<picture>` element so only the selected responsive asset is loaded.

## Animation Profiles

Each theme maps to one lightweight CSS animation profile:

- `classic-glow`
- `galaxy-stars`
- `emerald-fireflies`
- `frost-snow`
- `midnight-fireflies`
- `party-confetti`
- `floating-hearts`
- `neon-hearts`
- `sparkle-trails`
- `paired-hearts`

Animations use deterministic positions and CSS transform/opacity only. There is no render-time randomness and no animation frame loop.

## Integration Points

- Builder theme cards now use registry thumbnails.
- Builder phone preview uses `ThemeBackground` with `variant="mobile"`.
- `SceneEnvironment` uses `ThemeBackground` for draft/public/demo journeys.
- Draft saving stores the persisted theme ID plus registry color fallback values.
- Database gift mapping normalizes the stored theme ID and preserves existing public/draft security behavior.

## Accessibility And Reduced Motion

All theme images are decorative and use `alt=""` or `aria-hidden`.

Decorative layers are `pointer-events-none`.

`prefers-reduced-motion: reduce` disables theme accent animation while preserving the static cinematic image and readability overlays.

Theme cards remain keyboard-operable buttons with visible focus inherited from the existing builder card component.

## Performance

The implementation avoids:

- preloading all full-size backgrounds
- repeated downloads during stage navigation
- frame-loop animation
- heavy runtime image processing
- extra dependencies

The generator produces optimized WebP assets once at build/development time.

## Security

This milestone does not change:

- Supabase schema
- migrations
- RLS
- authentication
- Storage policy
- signed URL behavior
- PIN behavior
- draft ownership or publication rules

## Known Limitations

Desktop art direction is generated from portrait originals without AI outpainting. The cover crops are intentionally positioned per theme, but final art direction still benefits from manual browser review across the listed viewport sizes.

## Next Milestone

Milestone 4.5.1B - Premium Opening Sequence: Gift Box, PIN, Parchment and Birthday Cake.
