-- One row per piece of clothing. The photo itself lives in storage.
create table public.clothing_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,

  image_path text not null,
  category text not null check (
    category in ('top', 'bottom', 'outerwear', 'dress', 'shoes', 'accessory')
  ),

  -- The allowed types and fits for each category are defined in the app.
  type text,
  fit text,
  color text,

  created_at timestamptz not null default now()
);

-- Blocks every row by default. The policies below allow specific access.
alter table public.clothing_items enable row level security;

-- Let signed-in users use the table. The policies decide which rows.
grant select, insert, update, delete on public.clothing_items to authenticated;

create policy "Users can view their own clothes"
on public.clothing_items for select
to authenticated
using (user_id = (select auth.uid()));

create policy "Users can add their own clothes"
on public.clothing_items for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy "Users can edit their own clothes"
on public.clothing_items for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "Users can delete their own clothes"
on public.clothing_items for delete
to authenticated
using (user_id = (select auth.uid()));
