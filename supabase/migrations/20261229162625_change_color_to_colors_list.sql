-- An item can have up to 3 colors, with the main color first.
alter table public.clothing_items
add column colors text[] not null default '{}' check (cardinality(colors) <= 3);

-- Carry over any color that was already saved, then remove the old column.
update public.clothing_items set colors = array[color] where color is not null;

alter table public.clothing_items drop column color;
