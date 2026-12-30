import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { HeaderButton } from '@/components/header-button';
import { ItemStatus } from '@/components/item-status';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useClothingItem } from '@/hooks/use-clothing-item';
import { useTheme } from '@/hooks/use-theme';
import { deleteClothingItem } from '@/lib/clothing';

export default function ItemScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<'/item/[id]'>();
  const { item, error: loadError, refresh } = useClothingItem(id);

  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function handleDelete() {
    if (!item || isDeleting) return;

    setDeleteError('');
    setIsDeleting(true);
    try {
      await deleteClothingItem(item);
      router.dismissTo('/');
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
    setIsDeleting(false);
  }

  if (!item) {
    return (
      <ThemedView style={styles.screen}>
        {/* There is nothing to edit yet, so make sure the Edit button is hidden. */}
        <Stack.Screen options={{ headerRight: undefined }} />
        <ItemStatus isMissing={item === null} error={loadError} onRetry={refresh} />
      </ThemedView>
    );
  }

  const error = deleteError || loadError;

  return (
    <ThemedView style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton
              title="Edit"
              onPress={() => router.push({ pathname: '/item/[id]/edit', params: { id } })}
              disabled={isDeleting}
            />
          ),
        }}
      />

      <SafeAreaView edges={['bottom']} style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.photoFrame, { backgroundColor: theme.backgroundElement }]}>
            {item.imageUrl ? (
              <Image
                source={{ uri: item.imageUrl, cacheKey: item.imagePath }}
                style={styles.photo}
                contentFit="contain"
                accessibilityLabel="Photo of this item"
              />
            ) : (
              <ThemedText themeColor="textSecondary">Photo missing</ThemedText>
            )}
          </View>

          <View>
            <DetailRow label="Category" value={item.category} />
            <DetailRow label="Type" value={item.type} />
            <DetailRow label="Fit" value={item.fit} />
            <DetailRow label="Colors" value={item.colors.join(', ')} />
          </View>

          {error !== '' && (
            <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
              {error}
            </ThemedText>
          )}

          {isConfirming ? (
            <View style={styles.confirm}>
              <ThemedText style={styles.centered}>
                Delete this item? It will also be removed from your outfits. This can&apos;t be
                undone.
              </ThemedText>
              <Button
                title="Yes, delete it"
                variant="danger"
                onPress={handleDelete}
                isLoading={isDeleting}
              />
              {!isDeleting && (
                <Button title="Keep it" variant="secondary" onPress={() => setIsConfirming(false)} />
              )}
            </View>
          ) : (
            <Button title="Delete" variant="secondary" onPress={() => setIsConfirming(true)} />
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

/** One line of details. Shows nothing if it was never filled in. */
function DetailRow({ label, value }: { label: string; value: string | null }) {
  const theme = useTheme();
  if (!value) return null;

  return (
    <View style={[styles.row, { borderColor: theme.backgroundSelected }]}>
      <ThemedText themeColor="textSecondary">{label}</ThemedText>
      <ThemedText style={styles.value}>{value}</ThemedText>
    </View>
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
  photoFrame: {
    aspectRatio: 1,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  value: {
    flexShrink: 1,
    textAlign: 'right',
    textTransform: 'capitalize',
  },
  confirm: {
    gap: Spacing.two,
  },
  centered: {
    textAlign: 'center',
  },
});
