import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState, type ReactElement } from 'react';
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { ClothingItem } from '@/lib/clothing';

const MAX_GRID_WIDTH = 960;
const TARGET_TILE_WIDTH = 200;

type ClosetGridProps = {
  items: ClothingItem[];
  onRefresh: () => Promise<void>;
  header?: ReactElement | null;
};

/** A scrolling grid of clothing photos. Pull down to refresh. */
export function ClosetGrid({ items, onRefresh, header }: ClosetGridProps) {
  const { width } = useWindowDimensions();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const columns = Math.max(2, Math.floor(Math.min(width, MAX_GRID_WIDTH) / TARGET_TILE_WIDTH));

  async function handleRefresh() {
    setIsRefreshing(true);
    await onRefresh();
    setIsRefreshing(false);
  }

  return (
    <FlatList
      // FlatList can't change its column count, so a new key makes a new list.
      key={columns}
      data={items}
      numColumns={columns}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={[styles.cell, { width: `${100 / columns}%` }]}>
          <ClothingTile item={item} />
        </View>
      )}
      ListHeaderComponent={header ?? undefined}
      onRefresh={handleRefresh}
      refreshing={isRefreshing}
      contentContainerStyle={styles.content}
    />
  );
}

function ClothingTile({ item }: { item: ClothingItem }) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={describe(item)}
      onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
      style={({ pressed }) => [
        styles.tile,
        { backgroundColor: theme.backgroundElement },
        pressed && styles.pressed,
      ]}>
      {item.imageUrl ? (
        <Image
          // The link changes on every load, so cache the photo by its path instead.
          source={{ uri: item.imageUrl, cacheKey: item.imagePath }}
          style={styles.photo}
          contentFit="cover"
        />
      ) : (
        <ThemedText type="small" themeColor="textSecondary">
          Photo missing
        </ThemedText>
      )}
    </Pressable>
  );
}

/** A short description for screen readers, such as "navy tee". */
function describe(item: ClothingItem) {
  return [item.colors[0], item.type ?? item.category].filter(Boolean).join(' ');
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: MAX_GRID_WIDTH,
    alignSelf: 'center',
    padding: Spacing.two,
  },
  cell: {
    padding: Spacing.one,
  },
  tile: {
    aspectRatio: 3 / 4,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
});
