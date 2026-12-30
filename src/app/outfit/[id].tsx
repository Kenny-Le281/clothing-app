import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ClosetGrid } from '@/components/closet-grid';
import { EmptyOutfit } from '@/components/empty-outfit';
import { HeaderButton } from '@/components/header-button';
import { ItemStatus } from '@/components/item-status';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useOutfit } from '@/hooks/use-outfit';
import { deleteOutfit } from '@/lib/outfits';

export default function OutfitScreen() {
  const { id } = useLocalSearchParams<'/outfit/[id]'>();
  const { outfit, error: loadError, refresh } = useOutfit(id);

  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  function goToEdit() {
    router.push({ pathname: '/outfit/[id]/edit', params: { id } });
  }

  async function handleDelete() {
    if (isDeleting) return;

    setDeleteError('');
    setIsDeleting(true);
    try {
      await deleteOutfit(id);
      router.dismissTo('/outfits');
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
    setIsDeleting(false);
  }

  if (!outfit) {
    return (
      <ThemedView style={styles.screen}>
        {/* There is nothing to edit yet, so make sure the Edit button is hidden. */}
        <Stack.Screen options={{ title: 'Outfit', headerRight: undefined }} />
        <ItemStatus
          isMissing={outfit === null}
          missingMessage="This outfit no longer exists."
          error={loadError}
          onRetry={refresh}
        />
      </ThemedView>
    );
  }

  const error = deleteError || loadError;

  return (
    <ThemedView style={styles.screen}>
      <Stack.Screen
        options={{
          title: outfit.name ?? 'Outfit',
          headerRight: () => (
            <HeaderButton title="Edit" onPress={goToEdit} disabled={isDeleting} />
          ),
        }}
      />

      <SafeAreaView edges={['bottom']} style={styles.screen}>
        {outfit.items.length === 0 ? (
          <EmptyOutfit
            onAddItems={goToEdit}
            onDelete={handleDelete}
            isDeleting={isDeleting}
            error={error}
          />
        ) : (
          <ClosetGrid
            items={outfit.items}
            onPressItem={(item) =>
              router.push({ pathname: '/item/[id]', params: { id: item.id } })
            }
            onRefresh={refresh}
            footer={
              <View style={styles.footer}>
                {error !== '' && (
                  <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
                    {error}
                  </ThemedText>
                )}

                {isConfirming ? (
                  <>
                    <ThemedText style={styles.centered}>
                      Delete this outfit? Your clothes will stay in your closet.
                    </ThemedText>
                    <Button
                      title="Yes, delete outfit"
                      variant="danger"
                      onPress={handleDelete}
                      isLoading={isDeleting}
                    />
                    {!isDeleting && (
                      <Button
                        title="Keep it"
                        variant="secondary"
                        onPress={() => setIsConfirming(false)}
                      />
                    )}
                  </>
                ) : (
                  <Button
                    title="Delete outfit"
                    variant="secondary"
                    onPress={() => setIsConfirming(true)}
                  />
                )}
              </View>
            }
          />
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  footer: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    padding: Spacing.three,
    gap: Spacing.two,
  },
  centered: {
    textAlign: 'center',
  },
});
