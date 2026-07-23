# GiftedTales

GiftedTales is a premium digital gift experience built with Next.js, Supabase, and Cloudflare Workers. It lets a recipient open a personalized, full-screen journey one section at a time, with reusable typed content powering each stage.

## Features

- Public marketing pages for the product and template browsing.
- Database-backed public gift route with draft, scheduled, and expiry checks handled through Supabase RLS-aware reads.
- Reusable recipient journey engine with client-only progress state.
- Premium 12-stage demo gift journey including opening, curtain, PIN, gift box, balloons, cake, gallery, puzzle, scratch card, surprise reveal, letter, and finale sections.
- Graceful fallback for unknown or future section types.
- Live admin journey-builder prototype for previewing the current journey flow.
- Local SVG placeholder assets for demo memories and puzzle imagery.

## Technology Stack

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS v4
- shadcn/ui with Base UI
- Supabase
- OpenNext for Cloudflare
- Wrangler

## Implemented Routes

- `/` - marketing home
- `/templates` - template browsing page
- `/admin` - live journey-builder prototype
- `/api/health` - service and database health endpoint
- `/gift/[slug]` - public recipient gift experience

Useful demo paths:

- `/gift/demo-birthday`
- `/gift/does-not-exist`

## Local Setup

Install dependencies:

```bash
npm install
```

Create a local environment file from one of the examples:

```bash
copy .dev.vars.example .dev.vars
```

For standard Next.js development, `.env.local` may also be used. Keep real environment files out of Git.

## Environment Variables

Use placeholders in committed examples only:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Do not commit real Supabase keys, database passwords, Cloudflare tokens, private PINs, or other credentials.

## Supabase Migrations

Review pending migrations:

```bash
npx supabase@latest migration list
```

Dry run:

```bash
npx supabase@latest db push --dry-run
```

Apply migrations:

```bash
npx supabase@latest db push
```

Verify migration state:

```bash
npx supabase@latest migration list
```

Keep Row Level Security enabled. Public policies should only allow reads for published gifts that are currently visible; do not add public insert, update, or delete policies.

## Development Commands

Run the Next.js development server:

```bash
npm run dev
```

Lint:

```bash
npm run lint
```

Build:

```bash
npm run build
```

Check whitespace errors before committing:

```bash
git diff --check
```

## Cloudflare And OpenNext

Build for Cloudflare:

```bash
npm run upload
```

Deploy to Cloudflare:

```bash
npm run deploy
```

Native Windows OpenNext preview can hit environment-specific Worker runtime issues. A passing `npm run lint`, `npm run build`, and `npm run dev` smoke test are the primary local validation path on Windows.

## Security Notes

- `.dev.vars`, `.env`, `.env.local`, `.env.production`, and `.env.development` must remain ignored.
- Never commit service-role keys or database passwords.
- The gift UI must receive serializable domain data and must not import Supabase clients directly.
- Browser storage may contain progress identifiers only, not private gift content.
- Do not render user-provided HTML.
