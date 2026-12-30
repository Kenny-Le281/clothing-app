import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { HeaderButton } from '@/components/header-button';
import { ItemStatus } from '@/components/item-status';
import { OutfitForm } from '@/components/outfit-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useCloset } from '@/hooks/use-closet';
import { createOutfit, type OutfitDraft } from '@/lib/outfits';

export default function CreateOutfitScreen() {
  const { items: closet, error: closetError, refresh } = useCloset();
  const [draft, setDraft] = useState<OutfitDraft>({ name: '', itemIds: [] });
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  function goToOutfits() {
    router.dismissTo('/outfits');
  }

  function handleChange(newDraft: OutfitDraft) {
    setDraft(newDraft);
    setError('');
  }

  async function handleSave() {
    if (isSaving) return;
    if (draft.itemIds.length === 0) {
      setError('Choose at least one item.');
      return;
    }

    setError('');
    setIsSaving(true);
    try {
      await createOutfit(draft);
      goToOutfits();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
    setIsSaving(false);
  }

  const message = error || closetError;

  return (
    <ThemedView style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton title="Cancel" onPress={goToOutfits} disabled={isSaving} />
          ),
        }}
      />

      {closet && closet.length > 0 ? (
        <SafeAreaView edges={['bottom']} style={styles.screen}>
          {/* Ignore taps while saving, so the outfit can't change halfway through. */}
          <View style={[styles.screen, isSaving && styles.locked]}>
            <OutfitForm value={draft} onChange={handleChange} closet={closet} onRefresh={refresh} />
          </View>

          <View style={styles.footer}>
            {message !== '' && (
              <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
                {message}
              </ThemedText>
            )}
            <Button title="Save outfit" onPress={handleSave} isLoading={isSaving} />
          </View>
        </SafeAreaView>
      ) : (
        <ItemStatus
          isMissing={closet !== null}
          missingMessage="Your closet is empty. Add some clothes first, then make an outfit."
          error={closetError}
          onRetry={refresh}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  locked: {
    pointerEvents: 'none',
    opacity: 0.6,
  },
  footer: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
});
