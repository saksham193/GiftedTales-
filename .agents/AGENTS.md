# GiftStory Project Instructions

## Product

GiftStory is a mobile-first platform for creating personalized,
interactive gift websites for birthdays, friendships, anniversaries,
and other meaningful occasions.

## Current milestone

Milestone 1: platform foundation.

Current goals:

- Maintain the Next.js App Router foundation
- Maintain TypeScript strictness
- Maintain Cloudflare Workers compatibility
- Maintain Tailwind CSS and shadcn/ui
- Maintain Supabase integration files
- Build the marketing homepage
- Build the admin foundation
- Build the dynamic demo gift route
- Keep the project responsive on mobile and desktop

Do not implement payments, customer accounts, drag-and-drop editing,
AI generation, video hosting, or complex 3D features during this milestone.

## Technology stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui with Base UI
- Motion for React
- Supabase
- Cloudflare Workers with OpenNext

## Project structure

- Routes and layouts: `src/app`
- Reusable components: `src/components`
- Gift components: `src/components/gift`
- Shared logic: `src/lib`
- Gift types: `src/types`
- Static and demo data: `src/data`
- Database migrations: `supabase/migrations`
- Project documentation: `docs`

## Coding rules

- Use TypeScript.
- Avoid `any`.
- Use Server Components by default.
- Add `"use client"` only for state, events, animation, audio,
  browser APIs, or other client-only functionality.
- Keep components small and reusable.
- Do not hardcode secrets.
- Never expose private Supabase keys.
- Keep gift pages mobile-first.
- Provide desktop alternatives for touch interactions.
- Use semantic HTML.
- Maintain keyboard accessibility.
- Respect reduced-motion preferences.
- Do not add dependencies without a clear reason.
- Do not modify generated Cloudflare configuration unnecessarily.
- Preserve the existing shadcn theme and `globals.css`.

## Main routes

- `/` — marketing homepage
- `/templates` — template listing
- `/admin` — admin foundation
- `/gift/demo-birthday` — demo recipient experience
- `/api/health` — API health check

## Required checks

Before completing a coding task, run:

```bash
npm run lint
npm run build