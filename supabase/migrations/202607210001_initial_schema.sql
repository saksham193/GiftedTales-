create extension if not exists pgcrypto;

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  occasion text not null check (
    occasion in ('birthday', 'friendship', 'anniversary')
  ),
  description text,
  thumbnail_url text,
  default_config jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  template_id uuid references public.templates(id) on delete set null,

  slug text not null unique,
  occasion text not null check (
    occasion in ('birthday', 'friendship', 'anniversary')
  ),

  recipient_name text not null,
  recipient_nickname text,
  sender_name text not null,

  status text not null default 'draft' check (
    status in ('draft', 'published', 'archived')
  ),

  pin_hash text,
  theme_config jsonb not null default '{}'::jsonb,

  activation_at timestamptz,
  expires_at timestamptz,
  published_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.gift_sections (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.gifts(id) on delete cascade,

  section_type text not null,
  title text not null,
  section_order integer not null,
  is_enabled boolean not null default true,
  content jsonb not null default '{}'::jsonb,

  created_at timestamptz not null default now(),

  unique (gift_id, section_order)
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.gifts(id) on delete cascade,

  media_type text not null check (
    media_type in ('image', 'audio', 'voice-note', 'video')
  ),

  storage_path text not null,
  caption text,
  alt_text text,
  sort_order integer not null default 0,

  created_at timestamptz not null default now()
);

create index gifts_slug_index
  on public.gifts(slug);

create index gifts_status_index
  on public.gifts(status);

create index gift_sections_gift_id_index
  on public.gift_sections(gift_id);

create index media_gift_id_index
  on public.media(gift_id);

alter table public.templates enable row level security;
alter table public.gifts enable row level security;
alter table public.gift_sections enable row level security;
alter table public.media enable row level security;

insert into public.templates (
  name,
  slug,
  occasion,
  description,
  default_config
)
values (
  'Magical Night',
  'magical-night',
  'birthday',
  'A cinematic birthday theme with stars and glowing elements.',
  '{
    "background": "#090514",
    "primary": "#a78bfa",
    "secondary": "#f9a8d4"
  }'::jsonb
);