import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { getOutfit, type Outfit } from '@/lib/outfits';

/** Loads one outfit, and loads it again each time the screen comes back into view. */
export function useOutfit(id: string) {
  // undefined means we haven't loaded it yet, and null means it doesn't exist.
  const [outfit, setOutfit] = useState<Outfit | null | undefined>(undefined);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      setOutfit(await getOutfit(id));
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load this outfit. Try again.');
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return { outfit, error, refresh };
}
