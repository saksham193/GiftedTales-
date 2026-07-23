# Milestone 4.1 + 4.2: Creator Authentication, Ownership and RLS

## Objective

This milestone adds the security foundation for creator accounts and owned gifts. Creators can sign up, sign in, sign out, request password reset emails, and set a new password through Supabase Auth. The admin builder is protected, sessions are refreshed through Next.js 16 Proxy, and public gift access remains limited to valid published gifts.

This milestone does not add persistent builder drafts, autosave, real uploads, publishing, share links, QR codes, dashboards, payments, AI features, or server-side PIN unlocking.

## Route Architecture

- `/login`: email/password sign-in with a sanitized internal `next` path.
- `/signup`: email/password account creation.
- `/forgot-password`: generic reset-link request flow.
- `/reset-password`: new-password form for an active recovery session.
- `/auth/callback`: exchanges Supabase auth codes and redirects to a safe internal path.
- `/admin`: protected by `src/app/admin/layout.tsx`, not by Proxy alone.

The auth UI lives in `src/components/auth/auth-form.tsx` and uses server actions from `src/lib/auth/actions.ts`.

## Authentication Flow

All account operations use the existing publishable Supabase key with `@supabase/ssr`. Passwords are sent only to Supabase Auth and are not logged, hashed manually, or stored by application code.

Sign-up sends confirmation links through `/auth/callback?next=/admin`. If Supabase returns an immediate session, the creator is sent to `/admin`. Otherwise the form shows a check-your-email state.

Forgot-password always returns a generic success response to avoid account enumeration. Recovery links route through `/auth/callback?next=/reset-password`.

## Callback And Redirects

`src/app/auth/callback/route.ts` reads the `code`, exchanges it with `auth.exchangeCodeForSession`, and redirects only through `sanitizeReturnPath`.

`src/lib/auth/redirects.ts` accepts internal paths such as `/admin` and `/admin/gifts/new`, rejects protocol-relative paths such as `//evil.example`, rejects full external URLs, rejects malformed paths, and defaults to `/admin`.

## Session Refresh

`src/proxy.ts` calls `src/lib/supabase/proxy.ts`. The proxy:

- creates a Supabase server client from request cookies
- copies refreshed cookies to the response
- calls `auth.getUser()`
- redirects unauthenticated `/admin` requests to `/login`
- redirects signed-in visits to `/login` or `/signup` back to `/admin`
- excludes common static assets through the matcher

Proxy is an optimization and user-experience layer. The protected admin layout is the authoritative route guard.

## Ownership Schema

Migration: `supabase/migrations/20260723154000_creator_auth_ownership_rls.sql`

The migration adds these columns to `public.gifts`:

- `owner_id uuid references auth.users(id) on delete set null`
- `pin_required boolean not null default false`
- `builder_version integer not null default 1`
- `last_saved_at timestamptz`

It also adds owner indexes and an automatic `updated_at` trigger for gifts.

The seeded `demo-birthday` gift remains ownerless and published. Public read policies continue to make it available anonymously.

## RLS Behavior

Existing published-read policies for templates, gifts, and gift sections remain intact. A published-media read policy is added so media metadata can inherit published gift visibility.

New authenticated policies allow creators to:

- read, insert, update, and delete only gifts where `owner_id = auth.uid()`
- manage sections belonging to their owned gifts
- manage media metadata belonging to their owned gifts

Anonymous visitors can read active templates, valid published gifts, published gift sections, and published media metadata. Anonymous visitors still have no insert, update, or delete policies.

## Environment Setup

Required variables remain:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Use `.dev.vars` for Cloudflare/OpenNext development and `.env.local` for standard Next.js development. Both files must remain ignored and untracked. Do not add a service-role key for this milestone.

## Supabase Dashboard Setup

In Supabase Auth settings:

- enable email/password authentication
- configure the site URL for the current environment
- add redirect URLs for local and deployed hosts, including `/auth/callback`
- decide whether email confirmations are required
- configure password recovery email templates if needed

Do not enable public database writes.

## Testing Instructions

Recommended route checks:

- `/`, `/templates`, `/login`, `/signup`, `/forgot-password`
- `/gift/demo-birthday`
- `/gift/does-not-exist`
- `/api/health`
- `/admin` while signed out and signed in

Recommended auth checks:

- signed-out `/admin` redirects to `/login`
- confirmed user can sign in and refresh `/admin`
- sign-out returns to `/login`
- reset request returns a generic success message
- recovery link opens `/reset-password`
- invalid recovery context shows a friendly error
- malicious external `next` values resolve to `/admin`

Recommended RLS checks with two real test users:

- user A can create and read an owned draft
- anonymous clients cannot read that draft
- user B cannot read, update, delete, or manage sections/media for user A's draft
- published gifts remain readable to anonymous and authenticated visitors

Two-user RLS verification is still manual unless a future milestone adds a dedicated non-public test harness.

## Known Limitations

- The builder remains client-only and non-persistent.
- No creator dashboard exists yet.
- Media upload/storage authorization is not implemented yet.
- Server-side PIN unlocking is not implemented yet.
- Cross-account RLS behavior should be verified manually against the linked Supabase project with two test accounts.

## Next Milestone

Milestone 4.3 - Persistent Gift Drafts
