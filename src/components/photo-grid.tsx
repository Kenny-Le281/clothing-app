import { useState, type ReactElement } from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Spacing } from '@/constants/theme';

const MAX_GRID_WIDTH = 960;
const TARGET_TILE_WIDTH = 200;

type PhotoGridProps<T> = {
  data: T[];
  renderTile: (item: T) => ReactElement;
  onRefresh: () => Promise<void>;
  header?: ReactElement | null;
  footer?: ReactElement | null;
};

/** A scrolling grid that fits more columns on wider screens. Pull down to refresh. */
export function PhotoGrid<T extends { id: string }>({
  data,
  renderTile,
  onRefresh,
  header,
  footer,
}: PhotoGridProps<T>) {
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
      data={data}
      numColumns={columns}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={[styles.cell, { width: `${100 / columns}%` }]}>{renderTile(item)}</View>
      )}
      ListHeaderComponent={header ?? undefined}
      ListFooterComponent={footer ?? undefined}
      onRefresh={handleRefresh}
      refreshing={isRefreshing}
      // Let a tap on a photo work even while the keyboard is open.
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    />
  );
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
});
