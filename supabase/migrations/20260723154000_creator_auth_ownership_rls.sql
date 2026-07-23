alter table public.gifts
  add column if not exists owner_id uuid references auth.users(id) on delete set null,
  add column if not exists pin_required boolean not null default false,
  add column if not exists builder_version integer not null default 1,
  add column if not exists last_saved_at timestamptz;

update public.gifts
set pin_required = true
where pin_hash is not null;

create index if not exists gifts_owner_id_index
  on public.gifts(owner_id);

create index if not exists gifts_owner_status_index
  on public.gifts(owner_id, status);

create or replace function public.set_current_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists gifts_set_current_updated_at
  on public.gifts;

create trigger gifts_set_current_updated_at
  before update on public.gifts
  for each row
  execute function public.set_current_updated_at();

alter table public.templates enable row level security;
alter table public.gifts enable row level security;
alter table public.gift_sections enable row level security;
alter table public.media enable row level security;

drop policy if exists "Published media are publicly readable"
  on public.media;

create policy "Published media are publicly readable"
  on public.media
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.gifts
      where gifts.id = media.gift_id
        and gifts.status = 'published'
        and (gifts.activation_at is null or gifts.activation_at <= now())
        and (gifts.expires_at is null or gifts.expires_at > now())
    )
  );

drop policy if exists "Creators can read owned gifts"
  on public.gifts;

create policy "Creators can read owned gifts"
  on public.gifts
  for select
  to authenticated
  using (owner_id = auth.uid());

drop policy if exists "Creators can insert owned gifts"
  on public.gifts;

create policy "Creators can insert owned gifts"
  on public.gifts
  for insert
  to authenticated
  with check (owner_id = auth.uid());

drop policy if exists "Creators can update owned gifts"
  on public.gifts;

create policy "Creators can update owned gifts"
  on public.gifts
  for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "Creators can delete owned gifts"
  on public.gifts;

create policy "Creators can delete owned gifts"
  on public.gifts
  for delete
  to authenticated
  using (owner_id = auth.uid());

drop policy if exists "Creators can read owned gift sections"
  on public.gift_sections;

create policy "Creators can read owned gift sections"
  on public.gift_sections
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.gifts
      where gifts.id = gift_sections.gift_id
        and gifts.owner_id = auth.uid()
    )
  );

drop policy if exists "Creators can insert owned gift sections"
  on public.gift_sections;

create policy "Creators can insert owned gift sections"
  on public.gift_sections
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.gifts
      where gifts.id = gift_sections.gift_id
        and gifts.owner_id = auth.uid()
    )
  );

drop policy if exists "Creators can update owned gift sections"
  on public.gift_sections;

create policy "Creators can update owned gift sections"
  on public.gift_sections
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.gifts
      where gifts.id = gift_sections.gift_id
        and gifts.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.gifts
      where gifts.id = gift_sections.gift_id
        and gifts.owner_id = auth.uid()
    )
  );

drop policy if exists "Creators can delete owned gift sections"
  on public.gift_sections;

create policy "Creators can delete owned gift sections"
  on public.gift_sections
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.gifts
      where gifts.id = gift_sections.gift_id
        and gifts.owner_id = auth.uid()
    )
  );

drop policy if exists "Creators can read owned media metadata"
  on public.media;

create policy "Creators can read owned media metadata"
  on public.media
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.gifts
      where gifts.id = media.gift_id
        and gifts.owner_id = auth.uid()
    )
  );

drop policy if exists "Creators can insert owned media metadata"
  on public.media;

create policy "Creators can insert owned media metadata"
  on public.media
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.gifts
      where gifts.id = media.gift_id
        and gifts.owner_id = auth.uid()
    )
  );

drop policy if exists "Creators can update owned media metadata"
  on public.media;

create policy "Creators can update owned media metadata"
  on public.media
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.gifts
      where gifts.id = media.gift_id
        and gifts.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.gifts
      where gifts.id = media.gift_id
        and gifts.owner_id = auth.uid()
    )
  );

drop policy if exists "Creators can delete owned media metadata"
  on public.media;

create policy "Creators can delete owned media metadata"
  on public.media
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.gifts
      where gifts.id = media.gift_id
        and gifts.owner_id = auth.uid()
    )
  );
