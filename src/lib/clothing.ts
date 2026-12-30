import { randomUUID } from 'expo-crypto';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import type { Category } from '@/constants/clothing';
import { supabase } from '@/lib/supabase';

const PHOTO_BUCKET = 'clothing-photos';
const MAX_PHOTO_WIDTH = 1200;

export type Photo = { uri: string; width: number };

export type ClothingDetails = {
  category: Category;
  type: string | null;
  fit: string | null;
  colors: string[];
};

/** Shrinks a photo and converts it to JPEG. Returns the file's contents. */
async function preparePhoto(photo: Photo) {
  const context = ImageManipulator.manipulate(photo.uri);
  if (photo.width > MAX_PHOTO_WIDTH) {
    context.resize({ width: MAX_PHOTO_WIDTH });
  }
  const image = await context.renderAsync();
  const file = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });

  const response = await fetch(file.uri);
  return response.arrayBuffer();
}

/** Uploads the photo, then creates the item that points to it. */
export async function addClothingItem(photo: Photo, details: ClothingDetails) {
  const { data, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!data.session) throw new Error('Sign in to add clothes.');

  const photoData = await preparePhoto(photo);
  // The storage policies only allow uploads to a folder named after the user's ID.
  const path = `${data.session.user.id}/${randomUUID()}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(path, photoData, { contentType: 'image/jpeg' });
  if (uploadError) throw uploadError;

  const { error: insertError, status } = await supabase
    .from('clothing_items')
    .insert({ image_path: path, ...details });

  if (insertError) {
    // Remove the unused photo, but only if the database definitely said no (4xx).
    // If the connection dropped, the item may have been saved and still need it.
    if (status >= 400 && status < 500) {
      await supabase.storage.from(PHOTO_BUCKET).remove([path]);
    }
    // Database errors are plain objects, so wrap them for the screen to show.
    throw new Error(`Could not save the item: ${insertError.message}`, { cause: insertError });
  }
}

/** How long photo links work, in seconds. The closet gets new ones each time it opens. */
const PHOTO_LINK_LIFETIME = 60 * 60;

export type ClothingItem = {
  id: string;
  imagePath: string;
  /** A temporary link to the photo, or null if the photo couldn't be found. */
  imageUrl: string | null;
  category: Category;
  type: string | null;
  fit: string | null;
  colors: string[];
};

export const ITEM_COLUMNS = 'id, image_path, category, type, fit, colors';

export type ClothingRow = ClothingDetails & { id: string; image_path: string };

/** Turns database rows into items by adding a temporary link to each photo. */
export async function addPhotoLinks(rows: ClothingRow[]): Promise<ClothingItem[]> {
  if (rows.length === 0) return [];

  // The bucket is private, so ask for a temporary link to every photo in one request.
  const { data: links, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(
    rows.map((row) => row.image_path),
    PHOTO_LINK_LIFETIME,
  );
  if (error) throw error;

  const urlByPath = new Map(links.map((link) => [link.path, link.signedUrl]));

  return rows.map(({ image_path, ...row }) => ({
    ...row,
    imagePath: image_path,
    imageUrl: urlByPath.get(image_path) || null,
  }));
}

/** Gets the signed-in user's clothes, newest first. The table's policies hide everyone else's. */
export async function getClothingItems() {
  const { data, error } = await supabase
    .from('clothing_items')
    .select(ITEM_COLUMNS)
    .order('created_at', { ascending: false });
  if (error) {
    throw new Error(`Could not load your closet: ${error.message}`, { cause: error });
  }
  return addPhotoLinks(data);
}

/** Gets one item, or null if it doesn't exist (or isn't yours). */
export async function getClothingItem(id: string) {
  const { data, error } = await supabase
    .from('clothing_items')
    .select(ITEM_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) {
    throw new Error(`Could not load this item: ${error.message}`, { cause: error });
  }
  if (!data) return null;

  const [item] = await addPhotoLinks([data]);
  return item;
}

export async function updateClothingItem(id: string, details: ClothingDetails) {
  const { data, error } = await supabase
    .from('clothing_items')
    .update(details)
    .eq('id', id)
    .select('id');
  if (error) {
    throw new Error(`Could not save your changes: ${error.message}`, { cause: error });
  }
  // Updating a row that isn't there is not an error, so check that one was changed.
  if (data.length === 0) throw new Error('This item no longer exists.');
}

/** Deletes the item, then its photo, so an item never points to a missing photo. */
export async function deleteClothingItem(item: ClothingItem) {
  const { error } = await supabase.from('clothing_items').delete().eq('id', item.id);
  if (error) {
    throw new Error(`Could not delete this item: ${error.message}`, { cause: error });
  }

  // If this fails, the item is still gone. All that's left is an unused photo.
  await supabase.storage.from(PHOTO_BUCKET).remove([item.imagePath]);
}

/** A short description for screen readers, such as "navy tee". */
export function describeItem(item: ClothingItem) {
  return [item.colors[0], item.type ?? item.category].filter(Boolean).join(' ');
}
