import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { getOutfits, type Outfit } from '@/lib/outfits';

/** Loads all outfits, and loads them again each time the screen comes back into view. */
export function useOutfits() {
  // null means we haven't loaded them yet, which is different from having no outfits.
  const [outfits, setOutfits] = useState<Outfit[] | null>(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      setOutfits(await getOutfits());
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your outfits. Try again.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return { outfits, error, refresh };
}
