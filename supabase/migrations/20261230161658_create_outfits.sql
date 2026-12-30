-- One row per outfit. The clothes in it are listed in outfit_items below.
create table public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,

  -- Optional. Null means the outfit has no name.
  name text check (char_length(name) between 1 and 50),

  created_at timestamptz not null default now()
);

-- Links outfits to clothes. Each row means "this outfit contains this item".
-- Deleting an outfit or an item also deletes its links, but nothing else.
create table public.outfit_items (
  outfit_id uuid not null references public.outfits (id) on delete cascade,
  item_id uuid not null references public.clothing_items (id) on delete cascade,

  -- The pair is the ID, so an item can only be in the same outfit once.
  primary key (outfit_id, item_id)
);

-- The primary key makes it fast to look up links by outfit.
-- This does the same for looking them up by item.
create index outfit_items_item_id_idx on public.outfit_items (item_id);

-- Blocks every row by default. The policies below allow specific access.
alter table public.outfits enable row level security;
alter table public.outfit_items enable row level security;

-- Let signed-in users use the tables. The policies decide which rows.
grant select, insert, update, delete on public.outfits to authenticated;
grant select, insert, delete on public.outfit_items to authenticated;

create policy "Users can view their own outfits"
on public.outfits for select
to authenticated
using (user_id = (select auth.uid()));

create policy "Users can add their own outfits"
on public.outfits for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy "Users can edit their own outfits"
on public.outfits for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "Users can delete their own outfits"
on public.outfits for delete
to authenticated
using (user_id = (select auth.uid()));

-- outfit_items has no user_id, so these policies check who owns the outfit.
create policy "Users can view items in their own outfits"
on public.outfit_items for select
to authenticated
using (
  exists (
    select 1 from public.outfits
    where outfits.id = outfit_items.outfit_id
      and outfits.user_id = (select auth.uid())
  )
);

-- Adding a link checks both sides: your outfit and your item.
create policy "Users can add their own clothes to their own outfits"
on public.outfit_items for insert
to authenticated
with check (
  exists (
    select 1 from public.outfits
    where outfits.id = outfit_items.outfit_id
      and outfits.user_id = (select auth.uid())
  )
  and exists (
    select 1 from public.clothing_items
    where clothing_items.id = outfit_items.item_id
      and clothing_items.user_id = (select auth.uid())
  )
);

create policy "Users can remove items from their own outfits"
on public.outfit_items for delete
to authenticated
using (
  exists (
    select 1 from public.outfits
    where outfits.id = outfit_items.outfit_id
      and outfits.user_id = (select auth.uid())
  )
);

-- There is no update policy on purpose: a link is only added or removed.
