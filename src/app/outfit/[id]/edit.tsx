import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { EmptyOutfit } from '@/components/empty-outfit';
import { HeaderButton } from '@/components/header-button';
import { ItemStatus } from '@/components/item-status';
import { OutfitForm } from '@/components/outfit-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useCloset } from '@/hooks/use-closet';
import { useOutfit } from '@/hooks/use-outfit';
import { deleteOutfit, updateOutfit, type OutfitDraft } from '@/lib/outfits';

export default function EditOutfitScreen() {
  const { id } = useLocalSearchParams<'/outfit/[id]/edit'>();
  const { outfit, error: outfitError, refresh: refreshOutfit } = useOutfit(id);
  const { items: closet, error: closetError, refresh: refreshCloset } = useCloset();

  // null until something is changed. Before that, show the saved outfit.
  const [changes, setChanges] = useState<OutfitDraft | null>(null);
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  // True after saving with nothing selected, to ask whether to delete the outfit instead.
  const [isAskingToDelete, setIsAskingToDelete] = useState(false);

  function goToOutfit() {
    router.dismissTo({ pathname: '/outfit/[id]', params: { id } });
  }

  function handleChange(newDraft: OutfitDraft) {
    setChanges(newDraft);
    setError('');
  }

  async function handleSave() {
    if (isBusy) return;
    if (!changes) {
      // Nothing was changed, so there's nothing to save.
      goToOutfit();
      return;
    }
    setError('');
    if (changes.itemIds.length === 0) {
      setIsAskingToDelete(true);
      return;
    }

    setIsBusy(true);
    try {
      await updateOutfit(id, changes);
      goToOutfit();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
    setIsBusy(false);
  }

  async function handleDelete() {
    if (isBusy) return;

    setError('');
    setIsBusy(true);
    try {
      await deleteOutfit(id);
      router.dismissTo('/outfits');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
    setIsBusy(false);
  }

  function retry() {
    refreshOutfit();
    refreshCloset();
  }

  function renderContent() {
    if (!outfit || !closet) {
      return (
        <ItemStatus
          isMissing={outfit === null}
          missingMessage="This outfit no longer exists."
          error={outfitError || closetError}
          onRetry={retry}
        />
      );
    }

    if (isAskingToDelete) {
      return (
        <EmptyOutfit
          onAddItems={() => {
            setError('');
            setIsAskingToDelete(false);
          }}
          onDelete={handleDelete}
          isDeleting={isBusy}
          error={error}
        />
      );
    }

    const saved = { name: outfit.name ?? '', itemIds: outfit.items.map((item) => item.id) };

    return (
      <>
        {/* Ignore taps while saving, so the outfit can't change halfway through. */}
        <View style={[styles.screen, isBusy && styles.locked]}>
          <OutfitForm
            value={changes ?? saved}
            onChange={handleChange}
            closet={closet}
            onRefresh={refreshCloset}
          />
        </View>

        <View style={styles.footer}>
          {error !== '' && (
            <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
              {error}
            </ThemedText>
          )}
          <Button title="Save changes" onPress={handleSave} isLoading={isBusy} />
        </View>
      </>
    );
  }

  return (
    <ThemedView style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => <HeaderButton title="Cancel" onPress={goToOutfit} disabled={isBusy} />,
        }}
      />

      <SafeAreaView edges={['bottom']} style={styles.screen}>
        {renderContent()}
      </SafeAreaView>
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
