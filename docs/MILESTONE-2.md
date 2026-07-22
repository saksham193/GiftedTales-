# Milestone 2: Supabase Database Integration

## Objective

Make `/gift/demo-birthday` load its published gift, theme, recipient details, and ordered sections from Supabase instead of hardcoded runtime data.

## Files Added

- `.env.example`
- `.dev.vars.example`
- `src/lib/config/env.ts`
- `src/types/database.ts`
- `src/lib/gifts/get-published-gift.ts`
- `src/lib/gifts/map-database-gift.ts`
- `src/lib/gifts/gift-errors.ts`
- `src/lib/gifts/index.ts`
- `src/components/gift/gift-experience.tsx`
- `src/app/gift/[slug]/loading.tsx`
- `src/app/gift/[slug]/error.tsx`
- `supabase/migrations/202607220001_public_gift_read_and_demo_seed.sql`
- `docs/SUPABASE-SETUP.md`

## Files Modified

- `src/app/gift/[slug]/page.tsx`
- `src/app/api/health/route.ts`
- `src/lib/supabase/client.ts`
- `src/lib/supabase/server.ts`
- `src/types/gift.ts`

## Environment Variables

Use placeholder-only examples in `.env.example` and `.dev.vars.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

`.dev.vars` is preferred for local Cloudflare/OpenNext development. Real env files remain ignored by `.gitignore`.

## Migration Files

- `202607210001_initial_schema.sql`: creates tables, indexes, enables RLS, and seeds the initial template.
- `202607220001_public_gift_read_and_demo_seed.sql`: adds public read policies, lookup indexes, and deterministic demo seed data.

## RLS Behavior

- Active templates are readable by `anon` and `authenticated`.
- Gifts are readable only when `status = 'published'`, activation time has arrived, and expiry time has not passed.
- Gift sections are readable only when their parent gift is publicly readable.
- No public insert, update, or delete policies are added.
- No public media policy is added in this milestone.

## Demo Seed

The second migration seeds a published birthday gift with slug `demo-birthday`, recipient `Riya`, nickname `Sunshine`, sender `Your Best Friend`, the Magical Night theme, and five ordered enabled sections.

## Local Testing

1. Create `.dev.vars` with real Supabase project URL and publishable key.
2. Run both migration files in Supabase SQL Editor.
3. Restart the local server.
4. Visit `/api/health`.
5. Visit `/gift/demo-birthday`.

## Cloudflare Preview

Run:

```bash
npm run preview
```

The command starts a long-running local Wrangler preview server. Use `.dev.vars` for local environment values, then test the preview URL with `/api/health` and `/gift/demo-birthday`.

## Known Limitations

- No authentication, admin editor, uploads, media rendering, payments, or PIN verification.
- The current gift experience renders the ordered section list and uses only simple section content.
- Missing Supabase credentials produce a safe runtime error for gift pages and a degraded health response.

## Definition of Done

- Build succeeds without secrets.
- Supabase clients are typed and validate env values lazily.
- `/gift/[slug]` loads through the server-side gift repository.
- Database JSON is validated before reaching UI components.
- RLS allows only active templates and published public gifts.
- `demo-birthday` is seeded by migration.
- `npm run lint` and `npm run build` pass.
