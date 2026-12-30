import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { ClothingItem } from '@/lib/clothing';

/** An item's photo, filling the space it's given. */
export function ClothingPhoto({ item }: { item: ClothingItem }) {
  const theme = useTheme();

  return (
    <View style={[styles.frame, { backgroundColor: theme.backgroundElement }]}>
      {item.imageUrl ? (
        <Image
          // The link changes on every load, so cache the photo by its path instead.
          source={{ uri: item.imageUrl, cacheKey: item.imagePath }}
          style={styles.photo}
          contentFit="cover"
        />
      ) : (
        <ThemedText type="small" themeColor="textSecondary" style={styles.missing}>
          Photo missing
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  missing: {
    textAlign: 'center',
  },
});
