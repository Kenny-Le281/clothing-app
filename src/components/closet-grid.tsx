import { SymbolView } from 'expo-symbols';
import { type ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ClothingPhoto } from '@/components/clothing-photo';
import { PhotoGrid } from '@/components/photo-grid';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { describeItem, type ClothingItem } from '@/lib/clothing';

type ClosetGridProps = {
  items: ClothingItem[];
  onPressItem: (item: ClothingItem) => void;
  onRefresh: () => Promise<void>;
  /** Pass this to let people pick clothes. These ones get a checkmark. */
  selectedIds?: string[];
  header?: ReactElement | null;
  footer?: ReactElement | null;
};

/** A scrolling grid of clothing photos. */
export function ClosetGrid({ items, onPressItem, selectedIds, ...gridProps }: ClosetGridProps) {
  return (
    <PhotoGrid
      {...gridProps}
      data={items}
      renderTile={(item) => (
        <ClothingTile
          item={item}
          onPress={() => onPressItem(item)}
          isSelected={selectedIds?.includes(item.id)}
        />
      )}
    />
  );
}

type ClothingTileProps = {
  item: ClothingItem;
  onPress: () => void;
  /** Leave this out when the grid isn't for picking clothes. */
  isSelected?: boolean;
};

function ClothingTile({ item, onPress, isSelected }: ClothingTileProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={describeItem(item)}
      accessibilityState={{ selected: isSelected }}
      aria-pressed={isSelected}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
      <ClothingPhoto item={item} />

      {isSelected && (
        <View style={[styles.selected, { borderColor: theme.text }]}>
          <View style={[styles.badge, { backgroundColor: theme.text }]}>
            <SymbolView
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              tintColor={theme.background}
              size={16}
            />
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    aspectRatio: 3 / 4,
    borderRadius: 14,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.7,
  },
  selected: {
    ...StyleSheet.absoluteFill,
    borderWidth: 3,
    borderRadius: 14,
    alignItems: 'flex-end',
    padding: Spacing.two,
  },
  badge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
