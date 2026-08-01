# Gifted Tales — Round 4: Teddy Reveal Scene

## Important — read this before judging the visual quality

I don't have an image-generation tool available to me — only web search (finds
existing photos, not custom art) and code. This matters here specifically
because "Pixar/Disney-level, photorealistic plush with fabric texture,
stitching, rim lighting" is fundamentally an **illustration** deliverable, not
something a hand-coded SVG can fully reach.

This is the same situation you already solved for the cake, envelope, cinema,
and finale scenes — those hit "premium" because you sourced generated artwork
and I built the animation/compositing layer on top. I'd recommend the same
split here. See "Next step for true premium quality" at the bottom for a
ready-to-use generation prompt.

What I built this round is a **fully original, code-built teddy** (new file:
`src/components/gift/graphics/teddy-bear.tsx`) — layered SVG, gradient
shading, blinking eyes, swaying arms, breathing bob, head tilt — genuinely cute
and fully animated, but a vector-illustration tier, not a photorealistic plush
render. It's built as a clean, swappable component specifically so that if you
later generate a real illustrated PNG, dropping it in is trivial (see bottom).

## What changed

**`src/components/gift/journey/sections/opening-section.tsx`** — completely
replaced. The old parchment/envelope screen (which was actually one screen,
not two — the "double text" bug made it read as two stacked cards) is gone.

New flow, matching your brief:
- Gift box opens → golden light burst → sparkle burst → teddy rises with a
  spring-physics bounce → heading fades in → subtitle → "From, {sender}" →
  Continue button, all staggered on the timeline you specified (0.4s → 4.2s)
- Idle loop once settled: gentle bob, breathing, periodic blink, head tilt,
  arm sway — all continuous and subtle
- Ambient particles: golden fireflies, drifting hearts, both on fixed
  (not random-per-frame) positions so there's no server/client hydration
  mismatch in Next.js
- Cursor parallax: particles drift slightly toward the pointer, damped with a
  spring so it feels alive without being distracting
- Premium button: gold glow, hover lift + shimmer sweep across the surface,
  press scale-down

Background kept exactly as you asked — same `atmosphere="parchment"` dark
burgundy/wine/amber environment already used everywhere else in the app, just
with the new particle/teddy layer on top of it.

Respects `reducedMotion` throughout — every animation either shortens to a
near-instant fade or is skipped entirely when that's set.

## Next step for true premium quality

If you want to close the gap between "cute vector mascot" and "Pixar-level
plush," the highest-leverage move is generating a real illustrated asset the
same way you did for the cake/envelope art, then sending it to me — I'll swap
it in exactly like I did with those.

Ready-to-use prompt (tune freely):

> A single, ultra-high-resolution illustration of an adorable plush teddy
> bear, luxury toy-store quality, warm brown soft fabric with subtle visible
> stitching, rounded storybook proportions, glossy round eyes with a small
> highlight, gentle pink blush on the cheeks, tiny rounded ears, sitting or
> standing in a relaxed pose with one paw slightly raised. Soft cinematic rim
> lighting in warm gold, gentle volumetric glow around the edges, floating
> golden dust and tiny pink heart particles nearby. Background transparent or
> a clean dark burgundy vignette so it composites into a dark romantic scene.
> Pixar/Disney character-render quality, centered, no text, no watermark.

If you generate a transparent-background PNG from that (or similar), I'd wire
it into `TeddyBear`'s spot with the exact same entrance timeline, idle sway,
and parallax already built — just swapping the SVG for an `<Image>`.

## ✅ Verified
- `tsc --noEmit` (whole project): 0 errors
- `eslint src` (whole project): 0 errors, 1 pre-existing harmless warning
- Fresh `npm install`: clean
