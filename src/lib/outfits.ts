import { CATEGORIES } from '@/constants/clothing';
import { addPhotoLinks, ITEM_COLUMNS, type ClothingItem, type ClothingRow } from '@/lib/clothing';
import { supabase } from '@/lib/supabase';

/** Must match the limit on `outfits.name`. */
export const MAX_OUTFIT_NAME = 50;

export type Outfit = {
  id: string;
  name: string | null;
  items: ClothingItem[];
};

/** What the create and edit screens fill in. */
export type OutfitDraft = {
  name: string;
  itemIds: string[];
};

// Supabase follows the links in outfit_items for us, so we can ask for each outfit's clothes.
const OUTFIT_COLUMNS = `id, name, clothing_items(${ITEM_COLUMNS})`;

type OutfitRow = { id: string; name: string | null; clothing_items: ClothingRow[] };

/** Turns database rows into outfits, with a photo link for every item. */
async function toOutfits(rows: OutfitRow[]): Promise<Outfit[]> {
  // The same item can be in several outfits, but it only needs one link.
  const uniqueRows = new Map(rows.flatMap((row) => row.clothing_items).map((row) => [row.id, row]));
  const items = await addPhotoLinks([...uniqueRows.values()]);

  // Keep each outfit's clothes in the same order every time: tops, bottoms, and so on.
  items.sort(
    (a, b) =>
      CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) || a.id.localeCompare(b.id),
  );

  return rows.map((row) => {
    const ids = new Set(row.clothing_items.map((item) => item.id));
    return { id: row.id, name: row.name, items: items.filter((item) => ids.has(item.id)) };
  });
}

/** An empty name is saved as null, which means "no name". */
function cleanName(name: string) {
  return name.trim() || null;
}

/** Gets the signed-in user's outfits, newest first. The table's policies hide everyone else's. */
export async function getOutfits() {
  const { data, error } = await supabase
    .from('outfits')
    .select(OUTFIT_COLUMNS)
    .order('created_at', { ascending: false })
    .overrideTypes<OutfitRow[], { merge: false }>();
  if (error) {
    throw new Error(`Could not load your outfits: ${error.message}`, { cause: error });
  }
  return toOutfits(data);
}

/** Gets one outfit, or null if it doesn't exist (or isn't yours). */
export async function getOutfit(id: string) {
  const { data, error } = await supabase
    .from('outfits')
    .select(OUTFIT_COLUMNS)
    .eq('id', id)
    .maybeSingle()
    .overrideTypes<OutfitRow, { merge: false }>();
  if (error) {
    throw new Error(`Could not load this outfit: ${error.message}`, { cause: error });
  }
  if (!data) return null;

  const [outfit] = await toOutfits([data]);
  return outfit;
}

/** Adds a link for each item. Links that already exist are left alone. */
function linkItems(outfitId: string, itemIds: string[]) {
  return supabase.from('outfit_items').upsert(
    itemIds.map((itemId) => ({ outfit_id: outfitId, item_id: itemId })),
    { onConflict: 'outfit_id,item_id', ignoreDuplicates: true },
  );
}

/** Creates the outfit, then links its clothes to it. */
export async function createOutfit({ name, itemIds }: OutfitDraft) {
  const { data, error } = await supabase
    .from('outfits')
    .insert({ name: cleanName(name) })
    .select('id')
    .single();
  if (error) {
    throw new Error(`Could not save the outfit: ${error.message}`, { cause: error });
  }

  const { error: linkError } = await linkItems(data.id, itemIds);
  if (linkError) {
    // Don't leave an empty outfit behind.
    await supabase.from('outfits').delete().eq('id', data.id);
    throw new Error(`Could not save the outfit: ${linkError.message}`, { cause: linkError });
  }
}

/** Saves the name, adds links for new clothes, then removes links that are no longer wanted. */
export async function updateOutfit(id: string, { name, itemIds }: OutfitDraft) {
  const { data, error } = await supabase
    .from('outfits')
    .update({ name: cleanName(name) })
    .eq('id', id)
    .select('id');
  if (error) {
    throw new Error(`Could not save your changes: ${error.message}`, { cause: error });
  }
  // Updating a row that isn't there is not an error, so check that one was changed.
  if (data.length === 0) throw new Error('This outfit no longer exists.');

  // Every step can safely run twice, so if one fails, saving again finishes the job.
  const { error: linkError } = await linkItems(id, itemIds);
  if (linkError) {
    throw new Error(`Could not save your changes: ${linkError.message}`, { cause: linkError });
  }

  const { error: unlinkError } = await supabase
    .from('outfit_items')
    .delete()
    .eq('outfit_id', id)
    .not('item_id', 'in', `(${itemIds.join(',')})`);
  if (unlinkError) {
    throw new Error(`Could not save your changes: ${unlinkError.message}`, { cause: unlinkError });
  }
}

/** Deletes the outfit. The database removes its links, and the clothes stay in the closet. */
export async function deleteOutfit(id: string) {
  const { error } = await supabase.from('outfits').delete().eq('id', id);
  if (error) {
    throw new Error(`Could not delete this outfit: ${error.message}`, { cause: error });
  }
}
