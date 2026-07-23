alter table public.gifts
  add column if not exists draft_step integer not null default 0
    check (draft_step >= 0 and draft_step <= 10),
  add column if not exists draft_revision bigint not null default 0
    check (draft_revision >= 0);

alter table public.gift_sections
  add column if not exists builder_key text;

create unique index if not exists gift_sections_gift_id_builder_key_index
  on public.gift_sections(gift_id, builder_key);

alter table public.media
  add column if not exists client_key text,
  add column if not exists media_kind text not null default 'memory-image',
  add column if not exists original_filename text,
  add column if not exists mime_type text,
  add column if not exists size_bytes bigint,
  add column if not exists updated_at timestamptz not null default now();

alter table public.media
  drop constraint if exists media_media_kind_check,
  add constraint media_media_kind_check
    check (
      media_kind in (
        'memory-image',
        'puzzle-image',
        'surprise-image',
        'custom-audio'
      )
    );

alter table public.media
  drop constraint if exists media_size_bytes_check,
  add constraint media_size_bytes_check
    check (size_bytes is null or size_bytes >= 0);

alter table public.media
  drop constraint if exists media_storage_path_not_empty_check,
  add constraint media_storage_path_not_empty_check
    check (length(trim(storage_path)) > 0);

create unique index if not exists media_storage_path_index
  on public.media(storage_path);

create index if not exists media_gift_client_key_index
  on public.media(gift_id, client_key);

drop trigger if exists media_set_current_updated_at
  on public.media;

create trigger media_set_current_updated_at
  before update on public.media
  for each row
  execute function public.set_current_updated_at();

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'gift-media',
  'gift-media',
  false,
  15728640,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
    'audio/mp4',
    'audio/webm'
  ]
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.gift_media_path_gift_id(object_name text)
returns uuid
language plpgsql
stable
security invoker
set search_path = public, storage
as $$
declare
  parts text[];
begin
  parts := storage.foldername(object_name);

  if array_length(parts, 1) < 2 then
    return null;
  end if;

  if parts[2] !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
    return null;
  end if;

  return parts[2]::uuid;
exception
  when invalid_text_representation then
    return null;
end;
$$;

create or replace function public.is_owned_gift_media_path(object_name text)
returns boolean
language sql
stable
security definer
set search_path = public, storage, auth
as $$
  select
    auth.uid() is not null
    and (storage.foldername(object_name))[1] = auth.uid()::text
    and exists (
      select 1
      from public.gifts
      where gifts.id = public.gift_media_path_gift_id(object_name)
        and gifts.owner_id = auth.uid()
    );
$$;

create or replace function public.is_published_gift_media_path(object_name text)
returns boolean
language sql
stable
security definer
set search_path = public, storage, auth
as $$
  select exists (
    select 1
    from public.gifts
    where gifts.id = public.gift_media_path_gift_id(object_name)
      and gifts.status = 'published'
      and (gifts.activation_at is null or gifts.activation_at <= now())
      and (gifts.expires_at is null or gifts.expires_at > now())
  );
$$;

revoke all on function public.gift_media_path_gift_id(text) from public;
revoke all on function public.is_owned_gift_media_path(text) from public;
revoke all on function public.is_published_gift_media_path(text) from public;

grant execute on function public.gift_media_path_gift_id(text)
  to anon, authenticated;
grant execute on function public.is_owned_gift_media_path(text)
  to authenticated;
grant execute on function public.is_published_gift_media_path(text)
  to anon, authenticated;

drop policy if exists "Creators can read owned gift media objects"
  on storage.objects;

create policy "Creators can read owned gift media objects"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'gift-media'
    and public.is_owned_gift_media_path(name)
  );

drop policy if exists "Published gift media objects are publicly readable"
  on storage.objects;

create policy "Published gift media objects are publicly readable"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'gift-media'
    and public.is_published_gift_media_path(name)
  );

drop policy if exists "Creators can upload owned gift media objects"
  on storage.objects;

create policy "Creators can upload owned gift media objects"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'gift-media'
    and public.is_owned_gift_media_path(name)
  );

drop policy if exists "Creators can update owned gift media objects"
  on storage.objects;

create policy "Creators can update owned gift media objects"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'gift-media'
    and public.is_owned_gift_media_path(name)
  )
  with check (
    bucket_id = 'gift-media'
    and public.is_owned_gift_media_path(name)
  );

drop policy if exists "Creators can delete owned gift media objects"
  on storage.objects;

create policy "Creators can delete owned gift media objects"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'gift-media'
    and public.is_owned_gift_media_path(name)
  );
