create index if not exists gifts_public_slug_lookup_index
  on public.gifts(slug, status, activation_at, expires_at);

create index if not exists gift_sections_public_order_index
  on public.gift_sections(gift_id, is_enabled, section_order);

drop policy if exists "Active templates are publicly readable"
  on public.templates;

create policy "Active templates are publicly readable"
  on public.templates
  for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Published gifts are publicly readable"
  on public.gifts;

create policy "Published gifts are publicly readable"
  on public.gifts
  for select
  to anon, authenticated
  using (
    status = 'published'
    and (activation_at is null or activation_at <= now())
    and (expires_at is null or expires_at > now())
  );

drop policy if exists "Published gift sections are publicly readable"
  on public.gift_sections;

create policy "Published gift sections are publicly readable"
  on public.gift_sections
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.gifts
      where gifts.id = gift_sections.gift_id
        and gifts.status = 'published'
        and (gifts.activation_at is null or gifts.activation_at <= now())
        and (gifts.expires_at is null or gifts.expires_at > now())
    )
  );

insert into public.templates (
  id,
  name,
  slug,
  occasion,
  description,
  default_config,
  is_active
)
values (
  '11111111-1111-4111-8111-111111111111',
  'Magical Night',
  'magical-night',
  'birthday',
  'A cinematic birthday theme with stars, soft glow and animated surprises.',
  '{
    "name": "Magical Night",
    "background": "#090514",
    "primary": "#a78bfa",
    "secondary": "#f9a8d4",
    "text": "#fff7ed"
  }'::jsonb,
  true
)
on conflict (slug) do update
set
  name = excluded.name,
  occasion = excluded.occasion,
  description = excluded.description,
  default_config = excluded.default_config,
  is_active = excluded.is_active;

insert into public.gifts (
  id,
  template_id,
  slug,
  occasion,
  recipient_name,
  recipient_nickname,
  sender_name,
  status,
  theme_config,
  activation_at,
  expires_at,
  published_at
)
values (
  '22222222-2222-4222-8222-222222222222',
  (
    select id
    from public.templates
    where slug = 'magical-night'
  ),
  'demo-birthday',
  'birthday',
  'Riya',
  'Sunshine',
  'Your Best Friend',
  'published',
  '{
    "name": "Magical Night",
    "background": "#090514",
    "primary": "#a78bfa",
    "secondary": "#f9a8d4",
    "text": "#fff7ed"
  }'::jsonb,
  null,
  null,
  now()
)
on conflict (slug) do update
set
  template_id = excluded.template_id,
  occasion = excluded.occasion,
  recipient_name = excluded.recipient_name,
  recipient_nickname = excluded.recipient_nickname,
  sender_name = excluded.sender_name,
  status = excluded.status,
  theme_config = excluded.theme_config,
  activation_at = excluded.activation_at,
  expires_at = excluded.expires_at,
  published_at = excluded.published_at,
  updated_at = now();

insert into public.gift_sections (
  id,
  gift_id,
  section_type,
  title,
  section_order,
  is_enabled,
  content
)
values
  (
    '33333333-3333-4333-8333-333333333331',
    '22222222-2222-4222-8222-222222222222',
    'opening',
    'The Beginning',
    1,
    true,
    '{
      "message": "A small corner of the internet was created especially for you.",
      "ctaLabel": "Open your surprise"
    }'::jsonb
  ),
  (
    '33333333-3333-4333-8333-333333333332',
    '22222222-2222-4222-8222-222222222222',
    'gift-box',
    'Open Your Gift',
    2,
    true,
    '{
      "message": "A glowing gift box waits for the first interaction.",
      "items": ["Sparkles", "A soft reveal", "A birthday wish"]
    }'::jsonb
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    '22222222-2222-4222-8222-222222222222',
    'gallery',
    'Our Memories',
    3,
    true,
    '{
      "message": "A placeholder gallery for meaningful moments.",
      "captions": ["The laugh we always remember", "The day everything felt bright"]
    }'::jsonb
  ),
  (
    '33333333-3333-4333-8333-333333333334',
    '22222222-2222-4222-8222-222222222222',
    'letter',
    'A Letter for You',
    4,
    true,
    '{
      "body": "You make ordinary days feel warmer. This little gift is a tiny reminder of that."
    }'::jsonb
  ),
  (
    '33333333-3333-4333-8333-333333333335',
    '22222222-2222-4222-8222-222222222222',
    'finale',
    'One Final Surprise',
    5,
    true,
    '{
      "message": "Happy birthday, Riya. May this year feel magical in all the right ways.",
      "ctaLabel": "Replay opening"
    }'::jsonb
  )
on conflict (gift_id, section_order) do update
set
  id = excluded.id,
  section_type = excluded.section_type,
  title = excluded.title,
  is_enabled = excluded.is_enabled,
  content = excluded.content;
