import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { getClothingItems, type ClothingItem } from '@/lib/clothing';

/** Loads the closet, and loads it again each time the screen comes back into view. */
export function useCloset() {
  // null means we haven't loaded it yet, which is different from an empty closet.
  const [items, setItems] = useState<ClothingItem[] | null>(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      setItems(await getClothingItems());
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your closet. Try again.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return { items, error, refresh };
}
