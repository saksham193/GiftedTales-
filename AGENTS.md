# GiftStory Agent Notes

## Current Milestone

Milestone 2: Supabase Database Integration and Database-Backed Gift Loading.

## Architecture

- Next.js 16 App Router with React 19 and TypeScript.
- Tailwind CSS v4 and shadcn/ui using Base UI.
- Supabase is the database source of truth for public gift loading.
- Cloudflare Workers deployment is handled through OpenNext and Wrangler.
- The gift UI receives domain-level `GiftConfig` props and must not import Supabase clients directly.

## Safety

- Do not commit, print, or invent real Supabase credentials.
- Use only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for this milestone.
- Never use a service-role key in browser or route code.
- Keep Row Level Security enabled.
- Do not add public insert, update, or delete policies.
- Draft, future, and expired gifts must not be publicly readable.
- The project must continue to build without local credentials.

## Local Configuration

Use `.dev.vars` as the preferred local file for Cloudflare/OpenNext development. Keep real values out of Git. `.env.local` may be used for standard Next.js development, but it must also remain ignored.
