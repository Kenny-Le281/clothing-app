import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ClothingForm, type ClothingDraft } from '@/components/clothing-form';
import { HeaderButton } from '@/components/header-button';
import { ItemStatus } from '@/components/item-status';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useClothingItem } from '@/hooks/use-clothing-item';
import { updateClothingItem } from '@/lib/clothing';

export default function EditItemScreen() {
  const { id } = useLocalSearchParams<'/item/[id]/edit'>();
  const { item, error: loadError, refresh } = useClothingItem(id);

  // null until something is changed. Before that, show the saved details.
  const [changes, setChanges] = useState<ClothingDraft | null>(null);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  function goToItem() {
    router.dismissTo({ pathname: '/item/[id]', params: { id } });
  }

  async function handleSave() {
    if (isSaving) return;
    if (!changes?.category) {
      // Nothing was changed, so there's nothing to save.
      goToItem();
      return;
    }

    const { category, type, fit, colors } = changes;
    setError('');
    setIsSaving(true);
    try {
      await updateClothingItem(id, { category, type, fit, colors });
      goToItem();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
    setIsSaving(false);
  }

  return (
    <ThemedView style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton title="Cancel" onPress={goToItem} disabled={isSaving} />
          ),
        }}
      />

      {item ? (
        <SafeAreaView edges={['bottom']} style={styles.screen}>
          <ScrollView contentContainerStyle={styles.content}>
            {/* Ignore taps while saving, so the form can't change halfway through. */}
            <View style={isSaving && styles.locked}>
              <ClothingForm value={changes ?? item} onChange={setChanges} />
            </View>

            {error !== '' && (
              <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
                {error}
              </ThemedText>
            )}

            <Button title="Save changes" onPress={handleSave} isLoading={isSaving} />
          </ScrollView>
        </SafeAreaView>
      ) : (
        <ItemStatus isMissing={item === null} error={loadError} onRetry={refresh} />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    padding: Spacing.four,
    gap: Spacing.four,
  },
  locked: {
    pointerEvents: 'none',
    opacity: 0.6,
  },
});
