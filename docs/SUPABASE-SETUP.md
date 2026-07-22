# Supabase Setup

Follow these steps with your own Supabase project values. Do not commit real credentials.

1. Create a free Supabase project.
2. Open the project Connect or API settings.
3. Copy the Project URL.
4. Copy the publishable key.
5. Create a local `.dev.vars` file at the project root.
6. Add the two values without quotes unless your shell or tooling requires them:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

7. Open Supabase SQL Editor.
8. Run `supabase/migrations/202607210001_initial_schema.sql`.
9. Run `supabase/migrations/202607220001_public_gift_read_and_demo_seed.sql`.
10. Verify these tables exist: `templates`, `gifts`, `gift_sections`, `media`.
11. Verify RLS is enabled for all four tables.
12. Verify `demo-birthday` exists in `gifts` with `status = published`.
13. Restart `npm run dev` or `npm run preview`.
14. Test `/api/health`.
15. Test `/gift/demo-birthday`.

For Cloudflare/OpenNext local preview, `.dev.vars` is the preferred configuration file.
