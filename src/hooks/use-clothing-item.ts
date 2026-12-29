import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { getClothingItem, type ClothingItem } from '@/lib/clothing';

/** Loads one item, and loads it again each time the screen comes back into view. */
export function useClothingItem(id: string) {
  // undefined means we haven't loaded it yet, and null means it doesn't exist.
  const [item, setItem] = useState<ClothingItem | null | undefined>(undefined);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      setItem(await getClothingItem(id));
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load this item. Try again.');
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return { item, error, refresh };
}
