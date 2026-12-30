import { Pressable, StyleSheet, View } from 'react-native';

import { ClothingPhoto } from '@/components/clothing-photo';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { describeItem, type ClothingItem } from '@/lib/clothing';
import type { Outfit } from '@/lib/outfits';

const MAX_PHOTOS = 4;

type OutfitCardProps = {
  outfit: Outfit;
  onPress: () => void;
};

/** An outfit's photos as a collage, with its name underneath if it has one. */
export function OutfitCard({ outfit, onPress }: OutfitCardProps) {
  const contents = outfit.items.map(describeItem).join(', ') || 'no items left';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${outfit.name ?? 'Outfit'}: ${contents}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Collage items={outfit.items} />
      {outfit.name && (
        <ThemedText type="smallBold" numberOfLines={1} style={styles.name}>
          {outfit.name}
        </ThemedText>
      )}
    </Pressable>
  );
}

function Collage({ items }: { items: ClothingItem[] }) {
  const theme = useTheme();

  if (items.length === 0) {
    return (
      <View style={[styles.collage, styles.empty, { backgroundColor: theme.backgroundElement }]}>
        <ThemedText type="small" themeColor="textSecondary">
          No items left
        </ThemedText>
      </View>
    );
  }

  const photos = items.slice(0, MAX_PHOTOS);
  const hiddenCount = items.length - photos.length;

  // Deal the photos into two columns, like cards: left, right, left, right.
  // With three photos, the left column gets one tall photo instead.
  const left = photos.length === 3 ? photos.slice(0, 1) : photos.filter((_, i) => i % 2 === 0);
  const right = photos.filter((photo) => !left.includes(photo));

  return (
    <View style={styles.collage}>
      {[left, right].map(
        (column, index) =>
          column.length > 0 && (
            <View key={index} style={styles.column}>
              {column.map((item) => (
                <ClothingPhoto key={item.id} item={item} />
              ))}
            </View>
          ),
      )}

      {hiddenCount > 0 && (
        <View style={[styles.more, { backgroundColor: theme.text }]}>
          <ThemedText type="smallBold" themeColor="background">
            +{hiddenCount}
          </ThemedText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two,
    paddingBottom: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
  name: {
    paddingHorizontal: Spacing.one,
  },
  collage: {
    aspectRatio: 1,
    flexDirection: 'row',
    gap: Spacing.half,
    borderRadius: 14,
    overflow: 'hidden',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  column: {
    flex: 1,
    gap: Spacing.half,
  },
  more: {
    position: 'absolute',
    right: Spacing.two,
    bottom: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: 12,
  },
});
