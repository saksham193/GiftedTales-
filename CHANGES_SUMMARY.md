# Gifted Tales — Premium Polish Pass: What Changed

## 🐞 Bug fixed
**`src/lib/gifts/draft-mapper.ts`** — the Balloons/"Pop the Wishes" section was hardcoded to
`is_enabled: false` by default (grouped in with the two duplicate-opening sections `theme`/`mood`
that are *supposed* to stay off). That's why it kept vanishing from preview, demo, and public
gifts. Removed `wishes` from that exclusion list — balloons now behaves like every other stage.

## ✅ Phases rebuilt (in your build order)

1. **PIN unlock** — compact centered card (not the old oversized full-width layout), live clock,
   locked/unlocked icon morph, dot fill + success color change, keypad press-depth animation,
   shake on wrong PIN, glow on success.
2. **Loading bridge** — new phase inside the PIN flow: correct PIN → brief "unlocked" hold →
   dedicated "Loading something special…" screen → next stage. No new section type needed.
3. **Envelope / parchment intro** — richer paper texture, wax-seal glow pulse, staggered
   fade/lift-in, ambient embers, "From, {sender}" as real dynamic DOM text.
4. **Cake before/after** — now uses your **approved artwork** (`cake-lit-approved.webp` /
   `cake-blown-approved.webp`) as the actual cake image. Dynamic Years / Days / Hours / Minutes
   stat row above it, mic-blow detection kept as-is, real falling party-popper confetti, relight
   button, "Make a wish… / See Our Memories" flow exactly as specced.
5. **Balloons** — pop-burst particles, balloon shine/knot/string detail, progress bar, animated
   wish-reveal card.
6. **Gallery / Cinema** — fixed a missing ambient-atmosphere bug, added a soft backdrop layer
   from your approved art behind the existing polaroid/cinema/scrapbook logic.
7. **Puzzle** — framed tiles with gaps (matches reference), swap animation, hover lift, solved
   glow.
8. **Scratch card** — replaced the old opacity-fade fake scratch with a **real canvas-based
   scratch-off** (true erasing via `destination-out` compositing) using your approved scratch
   artwork as the physically-erasable layer.
9. **Surprise reveal / Letter / Finale** — fixed missing atmospheres, added heartbeat glow, and
   the finale now shows your approved heart-glow artwork.

## ⚠️ One deliberate deviation from the brief
For the **envelope** artwork, the "approved" reference image (`parchment-approved.webp`) has its
example text ("There's something special…", "From, Your Creator") **baked into the picture
itself**. Since your real messages/sender names are dynamic per gift, overlaying different DOM
text on top of that image would show two conflicting blocks of text. I kept the CSS-built
envelope (already close to the reference) and focused effort on lighting/texture/animation
instead of swapping to the raster. Same reasoning applies partly to the cake images — I used them
directly since their baked text ("Make a wish…") sits at the edges and doesn't collide with the
dynamic content, which lives in a separate block above/below the photo.

If you'd rather have a **text-free version of the parchment art** generated (background/seal/
petals only, no baked words), that would let me swap the envelope to full asset-first exactly like
the cake — happy to do that if you can get a clean version made, or I can attempt a rough crop/
inpaint if you want to try that route.

## ✅ Verified
- Full project `tsc --noEmit` — **0 errors**
- ESLint on every touched file — **0 errors/warnings**
- `npm install` completed cleanly (869 packages)

`next build` wasn't run end-to-end here since this sandbox can't reach Google Fonts / your
Supabase project — that's an environment limitation, not a code issue. Please run `npm run build`
locally as your first check.

## 📋 Manual QA checklist (per your Design Rules #5)
For each phase above, please verify on:
- [ ] Desktop
- [ ] Mobile (390×844 and 430×932 per your target resolutions)
- [ ] Draft preview
- [ ] Demo gift (`/gift/demo-birthday`)
- [ ] A real published/public gift with PIN enabled

Balloons specifically — please confirm it now shows up in all four contexts above without any
manual toggle needed.
