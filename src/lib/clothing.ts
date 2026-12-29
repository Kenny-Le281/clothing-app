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

/** Gets the signed-in user's clothes, newest first. The table's policies hide everyone else's. */
export async function getClothingItems(): Promise<ClothingItem[]> {
  const { data: rows, error } = await supabase
    .from('clothing_items')
    .select('id, image_path, category, type, fit, colors')
    .order('created_at', { ascending: false });
  if (error) {
    throw new Error(`Could not load your closet: ${error.message}`, { cause: error });
  }
  if (rows.length === 0) return [];

  // The bucket is private, so ask for a temporary link to every photo in one request.
  const { data: links, error: linkError } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(
    rows.map((row) => row.image_path),
    PHOTO_LINK_LIFETIME,
  );
  if (linkError) throw linkError;

  const urlByPath = new Map(links.map((link) => [link.path, link.signedUrl]));

  return rows.map((row) => ({
    id: row.id,
    imagePath: row.image_path,
    imageUrl: urlByPath.get(row.image_path) || null,
    category: row.category,
    type: row.type,
    fit: row.fit,
    colors: row.colors,
  }));
}
